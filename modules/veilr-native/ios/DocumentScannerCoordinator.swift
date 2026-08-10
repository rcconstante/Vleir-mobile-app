import ExpoModulesCore
import PDFKit
import UIKit
import VisionKit

final class DocumentScannerCoordinator: NSObject, VNDocumentCameraViewControllerDelegate {
  private let promise: Promise
  private let completion: () -> Void

  init(promise: Promise, completion: @escaping () -> Void) {
    self.promise = promise
    self.completion = completion
  }

  func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFinishWith scan: VNDocumentCameraScan) {
    defer { completion() }
    let document = PDFDocument()
    for index in 0..<scan.pageCount {
      if let page = PDFPage(image: scan.imageOfPage(at: index)) {
        document.insert(page, at: document.pageCount)
      }
    }
    let url = FileManager.default.temporaryDirectory
      .appendingPathComponent("veilr-scan-\(UUID().uuidString)")
      .appendingPathExtension("pdf")
    guard document.pageCount > 0, document.write(to: url) else {
      controller.dismiss(animated: true)
      promise.reject(VeilrNativeError.exportFailed)
      return
    }
    controller.dismiss(animated: true)
    let size = (try? url.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? 0
    promise.resolve([
      "uri": url.absoluteString,
      "fileName": "Scanned Document.pdf",
      "mimeType": "application/pdf",
      "fileSize": size
    ])
  }

  func documentCameraViewControllerDidCancel(_ controller: VNDocumentCameraViewController) {
    controller.dismiss(animated: true)
    completion()
    promise.reject(VeilrNativeError.scannerCancelled)
  }

  func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFailWithError error: Error) {
    controller.dismiss(animated: true)
    completion()
    promise.reject(error)
  }
}

