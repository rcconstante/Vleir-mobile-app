import CoreGraphics
import Foundation
import ImageIO
import PDFKit
import UIKit
import Vision

final class PrivacyAnalyzer {
  typealias Finding = [String: Any]

  func analyzeImage(at url: URL, detectors: DetectorOptionsRecord, pageIndex: Int? = nil) throws -> [String: Any] {
    guard let source = CGImageSourceCreateWithURL(url as CFURL, nil),
          let image = CGImageSourceCreateImageAtIndex(source, 0, nil) else {
      throw VeilrNativeError.unreadableFile
    }

    var findings: [Finding] = []
    var requests: [VNRequest] = []

    let textRequest = VNRecognizeTextRequest { request, _ in
      guard let observations = request.results as? [VNRecognizedTextObservation] else { return }
      for observation in observations {
        guard let candidate = observation.topCandidates(1).first else { continue }
        findings.append(contentsOf: self.detectSensitiveText(
          candidate.string,
          box: self.normalizedBox(observation.boundingBox),
          detectors: detectors,
          pageIndex: pageIndex
        ))
      }
    }
    textRequest.recognitionLevel = .accurate
    textRequest.usesLanguageCorrection = true
    requests.append(textRequest)

    if detectors.face {
      requests.append(VNDetectFaceRectanglesRequest { request, _ in
        guard let observations = request.results as? [VNFaceObservation] else { return }
        findings.append(contentsOf: observations.enumerated().map { index, observation in
          self.finding(
            type: "face", category: "visual", confidence: "high",
            label: "Face", displayValue: "Face \(index + 1) detected",
            box: self.normalizedBox(observation.boundingBox), pageIndex: pageIndex
          )
        })
      })
    }

    if detectors.qr || detectors.barcode {
      requests.append(VNDetectBarcodesRequest { request, _ in
        guard let observations = request.results as? [VNBarcodeObservation] else { return }
        for observation in observations {
          let isQR = observation.symbology == .QR
          if (isQR && !detectors.qr) || (!isQR && !detectors.barcode) { continue }
          findings.append(self.finding(
            type: isQR ? "qr-code" : "barcode", category: "visual", confidence: "high",
            label: isQR ? "QR Code" : "Barcode", displayValue: "Contains scannable data",
            box: self.normalizedBox(observation.boundingBox), pageIndex: pageIndex
          ))
        }
      })
    }

    let handler = VNImageRequestHandler(cgImage: image, orientation: .up)
    try handler.perform(requests)

    if pageIndex == nil || pageIndex == 0 {
      findings.append(contentsOf: metadataFindings(source: source, pageIndex: pageIndex))
    }

    return [
      "sourceUri": url.absoluteString,
      "mediaType": "image",
      "findings": deduplicated(findings),
      "previewUris": [url.absoluteString],
      "pageCount": 1,
      "originalBytes": fileSize(url)
    ]
  }

  func analyzePDF(at url: URL, detectors: DetectorOptionsRecord) throws -> [String: Any] {
    guard let document = PDFDocument(url: url), document.pageCount > 0 else {
      throw VeilrNativeError.unreadableFile
    }
    var findings: [Finding] = []
    var previews: [String] = []

    for pageIndex in 0..<document.pageCount {
      try autoreleasepool {
        guard let page = document.page(at: pageIndex) else { return }
        let bounds = page.bounds(for: .mediaBox)
        for annotation in page.annotations where annotation.type != PDFAnnotationSubtype.link.rawValue {
          let annotationBounds = annotation.bounds
          let box: [String: Double] = [
            "x": annotationBounds.minX / bounds.width,
            "y": 1 - (annotationBounds.maxY / bounds.height),
            "width": annotationBounds.width / bounds.width,
            "height": annotationBounds.height / bounds.height
          ]
          let isSignature = annotation.widgetFieldType == .signature
          findings.append(finding(
            type: isSignature ? "signature" : "annotation",
            category: isSignature ? "identification" : "visual",
            confidence: isSignature ? "high" : "medium",
            label: isSignature ? "Signature" : "PDF Annotation",
            displayValue: isSignature ? "Signature field detected" : "Flatten before sharing",
            box: box,
            pageIndex: pageIndex
          ))
        }
        let scale = min(2.0, 1600 / max(bounds.width, bounds.height))
        let size = CGSize(width: bounds.width * scale, height: bounds.height * scale)
        let renderer = UIGraphicsImageRenderer(size: size)
        let image = renderer.image { context in
          UIColor.white.setFill()
          context.fill(CGRect(origin: .zero, size: size))
          context.cgContext.saveGState()
          context.cgContext.translateBy(x: 0, y: size.height)
          context.cgContext.scaleBy(x: scale, y: -scale)
          page.draw(with: .mediaBox, to: context.cgContext)
          context.cgContext.restoreGState()
        }
        let previewURL = temporaryURL(extension: "png")
        guard let data = image.pngData() else { throw VeilrNativeError.renderFailed }
        try data.write(to: previewURL, options: .atomic)
        previews.append(previewURL.absoluteString)
        let pageAnalysis = try analyzeImage(at: previewURL, detectors: detectors, pageIndex: pageIndex)
        if let pageFindings = pageAnalysis["findings"] as? [Finding] {
          findings.append(contentsOf: pageFindings)
        }
      }
    }

    if let attributes = document.documentAttributes, !attributes.isEmpty {
      findings.append(finding(
        type: "annotation", category: "metadata", confidence: "medium",
        label: "Hidden PDF Metadata", displayValue: "Document properties embedded",
        box: nil, pageIndex: nil
      ))
    }

    return [
      "sourceUri": url.absoluteString,
      "mediaType": "pdf",
      "findings": deduplicated(findings),
      "previewUris": previews,
      "pageCount": document.pageCount,
      "originalBytes": fileSize(url)
    ]
  }

  private func detectSensitiveText(
    _ text: String,
    box: [String: Double],
    detectors: DetectorOptionsRecord,
    pageIndex: Int?
  ) -> [Finding] {
    let range = NSRange(text.startIndex..<text.endIndex, in: text)
    var results: [Finding] = []
    let types: NSTextCheckingResult.CheckingType = [.link, .phoneNumber, .address, .date]
    if let detector = try? NSDataDetector(types: types.rawValue) {
      detector.enumerateMatches(in: text, options: [], range: range) { match, _, _ in
        guard let match else { return }
        if match.resultType == .phoneNumber, detectors.phone {
          results.append(self.finding(type: "phone", category: "personal", confidence: "high", label: "Phone Number", displayValue: match.phoneNumber ?? "Detected", box: box, pageIndex: pageIndex))
        } else if match.resultType == .link, match.url?.scheme == "mailto", detectors.email {
          results.append(self.finding(type: "email", category: "personal", confidence: "high", label: "Email Address", displayValue: match.url?.resourceSpecifier ?? "Detected", box: box, pageIndex: pageIndex))
        } else if match.resultType == .address, detectors.address {
          results.append(self.finding(type: "address", category: "personal", confidence: "medium", label: "Address", displayValue: self.truncated(text), box: box, pageIndex: pageIndex))
        } else if match.resultType == .date, detectors.date {
          results.append(self.finding(type: "date", category: "personal", confidence: "low", label: "Date", displayValue: self.truncated(text), box: box, pageIndex: pageIndex))
        }
      }
    }

    let patterns: [(Bool, String, String, String, String)] = [
      (detectors.email, #"[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}"#, "email", "personal", "Email Address"),
      (detectors.phone, #"(?:\+?\d[\d\s().-]{7,}\d)"#, "phone", "personal", "Phone Number"),
      (detectors.financial, #"\b(?:\d[ -]*?){13,19}\b"#, "financial", "financial", "Financial Number"),
      (detectors.idNumber, #"\b[A-Z]{1,3}[- ]?\d{5,12}\b"#, "id-number", "identification", "ID Number")
    ]
    for (enabled, pattern, type, category, label) in patterns where enabled {
      guard let regex = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]),
            regex.firstMatch(in: text, range: range) != nil else { continue }
      results.append(finding(type: type, category: category, confidence: type == "financial" ? "high" : "medium", label: label, displayValue: truncated(text), box: box, pageIndex: pageIndex))
    }

    if detectors.name,
       text.split(separator: " ").count >= 2,
       text.range(of: #"^[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3}$"#, options: .regularExpression) != nil {
      results.append(finding(type: "name", category: "personal", confidence: "medium", label: "Name", displayValue: truncated(text), box: box, pageIndex: pageIndex))
    }
    if detectors.idNumber, text.localizedCaseInsensitiveContains("signature") {
      results.append(finding(type: "signature", category: "identification", confidence: "medium", label: "Signature", displayValue: "Signature area detected", box: box, pageIndex: pageIndex))
    }
    return results
  }

  private func metadataFindings(source: CGImageSource, pageIndex: Int?) -> [Finding] {
    guard let properties = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any] else { return [] }
    var results: [Finding] = []
    if let gps = properties[kCGImagePropertyGPSDictionary] as? [CFString: Any], !gps.isEmpty {
      results.append(finding(type: "gps", category: "metadata", confidence: "high", label: "GPS Location", displayValue: "Location coordinates embedded", box: nil, pageIndex: pageIndex))
    }
    if let tiff = properties[kCGImagePropertyTIFFDictionary] as? [CFString: Any],
       tiff[kCGImagePropertyTIFFModel] != nil || tiff[kCGImagePropertyTIFFMake] != nil {
      results.append(finding(type: "device", category: "metadata", confidence: "low", label: "Device Model", displayValue: "Camera information embedded", box: nil, pageIndex: pageIndex))
    }
    if let exif = properties[kCGImagePropertyExifDictionary] as? [CFString: Any],
       exif[kCGImagePropertyExifDateTimeOriginal] != nil {
      results.append(finding(type: "capture-time", category: "metadata", confidence: "low", label: "Capture Time", displayValue: "Original date embedded", box: nil, pageIndex: pageIndex))
    }
    return results
  }

  private func finding(type: String, category: String, confidence: String, label: String, displayValue: String, box: [String: Double]?, pageIndex: Int?) -> Finding {
    var result: Finding = [
      "id": UUID().uuidString,
      "type": type,
      "category": category,
      "confidence": confidence,
      "label": label,
      "displayValue": displayValue,
      "selected": true
    ]
    if let box { result["boundingBox"] = box }
    if let pageIndex { result["pageIndex"] = pageIndex }
    return result
  }

  private func normalizedBox(_ rect: CGRect) -> [String: Double] {
    ["x": rect.minX, "y": 1 - rect.maxY, "width": rect.width, "height": rect.height]
  }

  private func deduplicated(_ findings: [Finding]) -> [Finding] {
    var seen = Set<String>()
    return findings.filter { finding in
      let box = finding["boundingBox"] as? [String: Double]
      let key = "\(finding["type"] ?? "")|\(finding["displayValue"] ?? "")|\(Int((box?["x"] ?? 0) * 100))|\(finding["pageIndex"] ?? 0)"
      return seen.insert(key).inserted
    }
  }

  private func truncated(_ value: String) -> String {
    let clean = value.trimmingCharacters(in: .whitespacesAndNewlines)
    return clean.count > 80 ? String(clean.prefix(77)) + "…" : clean
  }

  private func fileSize(_ url: URL) -> Int {
    (try? url.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? 0
  }

  private func temporaryURL(extension pathExtension: String) -> URL {
    FileManager.default.temporaryDirectory
      .appendingPathComponent("veilr-\(UUID().uuidString)")
      .appendingPathExtension(pathExtension)
  }
}
