import ImageIO
import PDFKit
import XCTest
@testable import VeilrNative

final class VeilrNativeTests: XCTestCase {
  func testAnalyzerFindsKnownGPSFixture() throws {
    let fixture = try makeImageFixture(withGPS: true)
    let result = try PrivacyAnalyzer().analyzeImage(at: fixture, detectors: DetectorOptionsRecord())
    let findings = try XCTUnwrap(result["findings"] as? [[String: Any]])
    XCTAssertTrue(findings.contains { $0["type"] as? String == "gps" })
  }

  func testSecureImageExportWhitelistsMetadata() throws {
    let fixture = try makeImageFixture(withGPS: true)
    var request = ExportRequestRecord()
    request.uri = fixture
    request.options.removeMetadata = true
    let result = try PrivacyExporter().exportImage(request)
    let outputString = try XCTUnwrap(result["uri"] as? String)
    let outputURL = try XCTUnwrap(URL(string: outputString))
    let source = try XCTUnwrap(CGImageSourceCreateWithURL(outputURL as CFURL, nil))
    let properties = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any]
    XCTAssertNil(properties?[kCGImagePropertyGPSDictionary])
  }

  func testPDFExportIsRasterizedAndHasNoSelectableOriginalText() throws {
    let inputURL = FileManager.default.temporaryDirectory.appendingPathComponent("fixture.pdf")
    let pageImage = UIGraphicsImageRenderer(size: CGSize(width: 300, height: 400)).image { _ in
      NSString(string: "PRIVATE ACCOUNT 12345678").draw(at: CGPoint(x: 20, y: 40), withAttributes: [.font: UIFont.systemFont(ofSize: 16)])
    }
    let document = PDFDocument()
    document.insert(try XCTUnwrap(PDFPage(image: pageImage)), at: 0)
    XCTAssertTrue(document.write(to: inputURL))
    var request = ExportRequestRecord()
    request.uri = inputURL
    request.options.format = "pdf"
    let result = try PrivacyExporter().exportPDF(request)
    let outputURL = try XCTUnwrap(URL(string: try XCTUnwrap(result["uri"] as? String)))
    let output = try XCTUnwrap(PDFDocument(url: outputURL))
    XCTAssertFalse(output.string?.contains("12345678") ?? true)
  }

  private func makeImageFixture(withGPS: Bool) throws -> URL {
    let image = UIGraphicsImageRenderer(size: CGSize(width: 100, height: 100)).image { context in
      UIColor.white.setFill()
      context.fill(CGRect(x: 0, y: 0, width: 100, height: 100))
    }
    let url = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString).appendingPathExtension("jpg")
    let destination = try XCTUnwrap(CGImageDestinationCreateWithURL(url as CFURL, "public.jpeg" as CFString, 1, nil))
    let gps: [CFString: Any] = [kCGImagePropertyGPSLatitude: 14.3, kCGImagePropertyGPSLongitude: 120.9]
    let properties: [CFString: Any] = withGPS ? [kCGImagePropertyGPSDictionary: gps] : [:]
    CGImageDestinationAddImage(destination, try XCTUnwrap(image.cgImage), properties as CFDictionary)
    XCTAssertTrue(CGImageDestinationFinalize(destination))
    return url
  }
}

