import ExpoModulesCore
import Foundation
import StoreKit
import VisionKit

public final class VeilrNativeModule: Module {
  private let analyzer = PrivacyAnalyzer()
  private let exporter = PrivacyExporter()
  @available(iOS 15.0, *) private lazy var storeKit = VeilrStoreKit()
  private var scannerCoordinator: DocumentScannerCoordinator?
  private let cleanupDefaultsKey = "VeilrScheduledCleanup"

  public func definition() -> ModuleDefinition {
    Name("VeilrNative")
    Events("onAnalysisProgress", "onEntitlementChange")

    OnCreate {
      self.performScheduledCleanup()
    }

    AsyncFunction("prepareSession") { (uri: URL) -> [String: Any] in
      let fileManager = FileManager.default
      let directory = fileManager.temporaryDirectory.appendingPathComponent("Veilr/Sessions", isDirectory: true)
      try fileManager.createDirectory(at: directory, withIntermediateDirectories: true)
      let pathExtension = uri.pathExtension.isEmpty ? "dat" : uri.pathExtension
      let destination = directory.appendingPathComponent(UUID().uuidString).appendingPathExtension(pathExtension)
      try fileManager.copyItem(at: uri, to: destination)
      if self.isOwnedFile(uri), uri.standardizedFileURL != destination.standardizedFileURL {
        try? fileManager.removeItem(at: uri)
      }
      let size = (try? destination.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? 0
      return ["uri": destination.absoluteString, "fileSize": size]
    }

    AsyncFunction("analyzeImage") { (request: AnalyzeRequestRecord) -> [String: Any] in
      self.progress(0.12, "Reading image…")
      self.progress(0.32, "Checking private text…")
      let result = try self.analyzer.analyzeImage(at: request.uri, detectors: request.detectors)
      self.progress(0.82, "Inspecting metadata…")
      self.progress(1, "Privacy check complete")
      return result
    }

    AsyncFunction("analyzePdf") { (request: AnalyzeRequestRecord) -> [String: Any] in
      self.progress(0.08, "Reading PDF pages…")
      self.progress(0.25, "Checking text and signatures…")
      let result = try self.analyzer.analyzePDF(at: request.uri, detectors: request.detectors)
      self.progress(0.88, "Preparing page findings…")
      self.progress(1, "Document check complete")
      return result
    }

    AsyncFunction("exportImage") { (request: ExportRequestRecord) -> [String: Any] in
      try self.exporter.exportImage(request)
    }

    AsyncFunction("exportPdf") { (request: ExportRequestRecord) -> [String: Any] in
      try self.exporter.exportPDF(request)
    }

    AsyncFunction("scanDocument") { (promise: Promise) in
      guard VNDocumentCameraViewController.isSupported,
            let controller = self.appContext?.utilities?.currentViewController() else {
        promise.reject(VeilrNativeError.scannerUnavailable)
        return
      }
      let scanner = VNDocumentCameraViewController()
      let coordinator = DocumentScannerCoordinator(promise: promise) { [weak self] in
        self?.scannerCoordinator = nil
      }
      self.scannerCoordinator = coordinator
      scanner.delegate = coordinator
      controller.present(scanner, animated: true)
    }.runOnQueue(.main)

    AsyncFunction("getProEntitlement") { () async -> [String: Any] in
      await self.storeKit.entitlement()
    }

    AsyncFunction("purchaseLifetime") { () async throws -> [String: Any] in
      let entitlement = try await self.storeKit.purchase()
      self.sendEvent("onEntitlementChange", entitlement)
      return entitlement
    }

    AsyncFunction("restorePurchases") { () async throws -> [String: Any] in
      let entitlement = try await self.storeKit.restore()
      self.sendEvent("onEntitlementChange", entitlement)
      return entitlement
    }

    AsyncFunction("cleanupSession") { (uris: [URL], delaySeconds: Double?) in
      self.scheduleCleanup(uris, delaySeconds: delaySeconds ?? 0)
    }
  }

  private func progress(_ value: Double, _ label: String) {
    sendEvent("onAnalysisProgress", ["progress": value, "label": label])
  }

  private func scheduleCleanup(_ uris: [URL], delaySeconds: Double) {
    guard delaySeconds >= 0 else { return }
    let deadline = Date().addingTimeInterval(delaySeconds).timeIntervalSince1970
    var scheduled = UserDefaults.standard.dictionary(forKey: cleanupDefaultsKey) as? [String: Double] ?? [:]
    for url in uris where isOwnedFile(url) { scheduled[url.path] = deadline }
    UserDefaults.standard.set(scheduled, forKey: cleanupDefaultsKey)
    if delaySeconds == 0 {
      performScheduledCleanup()
    } else {
      DispatchQueue.global(qos: .utility).asyncAfter(deadline: .now() + delaySeconds) { [weak self] in
        self?.performScheduledCleanup()
      }
    }
  }

  private func performScheduledCleanup() {
    var scheduled = UserDefaults.standard.dictionary(forKey: cleanupDefaultsKey) as? [String: Double] ?? [:]
    let now = Date().timeIntervalSince1970
    for (path, deadline) in scheduled where deadline <= now {
      let url = URL(fileURLWithPath: path)
      if isOwnedFile(url) { try? FileManager.default.removeItem(at: url) }
      scheduled.removeValue(forKey: path)
    }
    UserDefaults.standard.set(scheduled, forKey: cleanupDefaultsKey)
  }

  private func isOwnedFile(_ url: URL) -> Bool {
    let fileManager = FileManager.default
    let exportRoot = fileManager.urls(for: .applicationSupportDirectory, in: .userDomainMask).first?.appendingPathComponent("Veilr/Exports").path
    let roots = [fileManager.temporaryDirectory.path, fileManager.urls(for: .cachesDirectory, in: .userDomainMask).first?.path, exportRoot].compactMap { $0 }
    let path = url.standardizedFileURL.path
    return roots.contains { path.hasPrefix(URL(fileURLWithPath: $0).standardizedFileURL.path) }
  }
}
