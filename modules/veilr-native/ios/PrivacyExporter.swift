import CoreImage
import CoreImage.CIFilterBuiltins
import Foundation
import ImageIO
import PDFKit
import UIKit
import UniformTypeIdentifiers

final class PrivacyExporter {
  private let ciContext = CIContext(options: [.cacheIntermediates: false])

  func exportImage(_ request: ExportRequestRecord) throws -> [String: Any] {
    guard let image = UIImage(contentsOfFile: request.uri.path), image.cgImage != nil else {
      throw VeilrNativeError.unreadableFile
    }
    let rendered = try render(
      image: image,
      findings: request.findings,
      redactions: request.redactions,
      options: request.options,
      pageIndex: nil
    )
    let outputURL = destinationURL(extension: fileExtension(request.options.format), persistent: request.options.saveCopy)
    try write(rendered, to: outputURL, format: request.options.format, quality: request.options.quality)
    return result(
      outputURL: outputURL,
      inputURL: request.uri,
      mimeType: mimeType(request.options.format),
      protections: request.findings.count + request.redactions.count
    )
  }

  func exportPDF(_ request: ExportRequestRecord) throws -> [String: Any] {
    guard let input = PDFDocument(url: request.uri), input.pageCount > 0 else {
      throw VeilrNativeError.unreadableFile
    }
    let output = PDFDocument()
    for pageIndex in 0..<input.pageCount {
      try autoreleasepool {
        guard let page = input.page(at: pageIndex) else { return }
        let bounds = page.bounds(for: .mediaBox)
        let scale = min(2.0, 2200 / max(bounds.width, bounds.height))
        let size = CGSize(width: bounds.width * scale, height: bounds.height * scale)
        let pageImage = UIGraphicsImageRenderer(size: size).image { context in
          UIColor.white.setFill()
          context.fill(CGRect(origin: .zero, size: size))
          context.cgContext.saveGState()
          context.cgContext.translateBy(x: 0, y: size.height)
          context.cgContext.scaleBy(x: scale, y: -scale)
          page.draw(with: .mediaBox, to: context.cgContext)
          context.cgContext.restoreGState()
        }
        let rendered = try render(
          image: pageImage,
          findings: request.findings.filter { ($0.pageIndex ?? 0) == pageIndex },
          redactions: request.redactions.filter { ($0.pageIndex ?? 0) == pageIndex },
          options: request.options,
          pageIndex: pageIndex
        )
        guard let flattenedPage = PDFPage(image: rendered) else { throw VeilrNativeError.renderFailed }
        output.insert(flattenedPage, at: output.pageCount)
      }
    }
    let outputURL = destinationURL(extension: "pdf", persistent: request.options.saveCopy)
    guard output.write(to: outputURL) else { throw VeilrNativeError.exportFailed }
    return result(
      outputURL: outputURL,
      inputURL: request.uri,
      mimeType: "application/pdf",
      protections: request.findings.count + request.redactions.count
    )
  }

  private func render(
    image: UIImage,
    findings: [FindingInputRecord],
    redactions: [RedactionInputRecord],
    options: ExportOptionsRecord,
    pageIndex: Int?
  ) throws -> UIImage {
    guard let cgImage = image.cgImage else { throw VeilrNativeError.renderFailed }
    let sourceSize = CGSize(width: cgImage.width, height: cgImage.height)
    let crop = options.crop.map(rect) ?? CGRect(origin: .zero, size: sourceSize)
    let pixelCrop = CGRect(
      x: crop.minX * sourceSize.width,
      y: crop.minY * sourceSize.height,
      width: crop.width * sourceSize.width,
      height: crop.height * sourceSize.height
    ).intersection(CGRect(origin: .zero, size: sourceSize))
    let outputSize = pixelCrop.size
    let format = UIGraphicsImageRendererFormat()
    format.scale = 1
    format.opaque = true
    let renderer = UIGraphicsImageRenderer(size: outputSize, format: format)
    let baseCIImage = CIImage(cgImage: cgImage)

    return renderer.image { context in
      UIColor.white.setFill()
      context.fill(CGRect(origin: .zero, size: outputSize))
      image.draw(in: CGRect(x: -pixelCrop.minX, y: -pixelCrop.minY, width: sourceSize.width, height: sourceSize.height))

      let automatic = findings.compactMap { finding -> (CGRect, String)? in
        guard finding.selected, let box = finding.boundingBox else { return nil }
        return (self.pixelRect(box, sourceSize: sourceSize, crop: pixelCrop), "blur")
      }
      let manual = redactions.map { (pixelRect($0.boundingBox, sourceSize: sourceSize, crop: pixelCrop), $0.style) }
      for (region, style) in automatic + manual where !region.isNull && region.width > 0 && region.height > 0 {
        apply(style: style, region: region, sourceRegion: region.offsetBy(dx: pixelCrop.minX, dy: pixelCrop.minY), base: baseCIImage, sourceHeight: sourceSize.height, context: context.cgContext)
      }

      if let watermark = options.watermark, !watermark.text.isEmpty {
        drawWatermark(watermark, in: CGRect(origin: .zero, size: outputSize))
      }
    }
  }

  private func apply(style: String, region: CGRect, sourceRegion: CGRect, base: CIImage, sourceHeight: CGFloat, context: CGContext) {
    if style == "blackout" {
      context.setFillColor(UIColor.black.cgColor)
      context.fill(region)
      return
    }
    let ciRegion = CGRect(x: sourceRegion.minX, y: sourceHeight - sourceRegion.maxY, width: sourceRegion.width, height: sourceRegion.height)
    let expanded = ciRegion.insetBy(dx: -24, dy: -24).intersection(base.extent)
    let cropped = base.cropped(to: expanded)
    let filtered: CIImage
    if style == "pixelate" {
      let filter = CIFilter.pixellate()
      filter.inputImage = cropped
      filter.scale = max(12, min(region.width, region.height) / 8)
      filtered = filter.outputImage ?? cropped
    } else {
      let filter = CIFilter.gaussianBlur()
      filter.inputImage = cropped
      filter.radius = max(14, min(region.width, region.height) / 5)
      filtered = filter.outputImage ?? cropped
    }
    guard let output = ciContext.createCGImage(filtered.cropped(to: ciRegion), from: ciRegion) else {
      context.setFillColor(UIColor.black.cgColor)
      context.fill(region)
      return
    }
    context.draw(output, in: region)
  }

  private func drawWatermark(_ watermark: WatermarkRecord, in bounds: CGRect) {
    let fontSize = max(18, min(bounds.width, bounds.height) * 0.045)
    let attributes: [NSAttributedString.Key: Any] = [
      .font: UIFont.systemFont(ofSize: fontSize, weight: .bold),
      .foregroundColor: UIColor.systemPurple.withAlphaComponent(watermark.opacity),
      .paragraphStyle: {
        let style = NSMutableParagraphStyle()
        style.alignment = .center
        return style
      }()
    ]
    let text = NSString(string: watermark.text)
    let height = fontSize * 1.8
    var rect = CGRect(x: 16, y: bounds.midY - height / 2, width: bounds.width - 32, height: height)
    if watermark.placement == "footer" { rect.origin.y = bounds.maxY - height - 20 }
    if watermark.placement == "diagonal", let context = UIGraphicsGetCurrentContext() {
      context.saveGState()
      context.translateBy(x: bounds.midX, y: bounds.midY)
      context.rotate(by: -.pi / 6)
      context.translateBy(x: -bounds.midX, y: -bounds.midY)
      text.draw(in: rect, withAttributes: attributes)
      context.restoreGState()
    } else {
      text.draw(in: rect, withAttributes: attributes)
    }
  }

  private func pixelRect(_ box: BoundingBoxRecord, sourceSize: CGSize, crop: CGRect) -> CGRect {
    CGRect(
      x: box.x * sourceSize.width - crop.minX,
      y: box.y * sourceSize.height - crop.minY,
      width: box.width * sourceSize.width,
      height: box.height * sourceSize.height
    ).intersection(CGRect(origin: .zero, size: crop.size))
  }

  private func rect(_ box: BoundingBoxRecord) -> CGRect {
    CGRect(x: box.x, y: box.y, width: box.width, height: box.height)
  }

  private func write(_ image: UIImage, to url: URL, format: String, quality: String) throws {
    guard let cgImage = image.cgImage else { throw VeilrNativeError.exportFailed }
    let type: UTType = format == "png" ? .png : format == "heic" ? .heic : .jpeg
    guard let destination = CGImageDestinationCreateWithURL(url as CFURL, type.identifier as CFString, 1, nil) else {
      throw VeilrNativeError.exportFailed
    }
    let qualityValue: Double = ["best": 1.0, "high": 0.9, "balanced": 0.76, "small": 0.58][quality] ?? 0.9
    let safeProperties: [CFString: Any] = [
      kCGImageDestinationLossyCompressionQuality: qualityValue,
      kCGImagePropertyOrientation: 1
    ]
    CGImageDestinationAddImage(destination, cgImage, safeProperties as CFDictionary)
    guard CGImageDestinationFinalize(destination) else { throw VeilrNativeError.exportFailed }
  }

  private func result(outputURL: URL, inputURL: URL, mimeType: String, protections: Int) -> [String: Any] {
    [
      "uri": outputURL.absoluteString,
      "mimeType": mimeType,
      "originalBytes": fileSize(inputURL),
      "cleanedBytes": fileSize(outputURL),
      "protectionsApplied": protections
    ]
  }

  private func fileExtension(_ format: String) -> String { format == "heic" ? "heic" : format == "png" ? "png" : "jpg" }
  private func mimeType(_ format: String) -> String { format == "heic" ? "image/heic" : format == "png" ? "image/png" : "image/jpeg" }
  private func fileSize(_ url: URL) -> Int { (try? url.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? 0 }
  private func destinationURL(extension pathExtension: String, persistent: Bool) -> URL {
    guard persistent,
          let applicationSupport = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first else {
      return FileManager.default.temporaryDirectory.appendingPathComponent("veilr-clean-\(UUID().uuidString)").appendingPathExtension(pathExtension)
    }
    let directory = applicationSupport.appendingPathComponent("Veilr/Exports", isDirectory: true)
    try? FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
    var resourceValues = URLResourceValues()
    resourceValues.isExcludedFromBackup = true
    var mutableDirectory = directory
    try? mutableDirectory.setResourceValues(resourceValues)
    return directory.appendingPathComponent("Clean-\(UUID().uuidString)").appendingPathExtension(pathExtension)
  }
}
