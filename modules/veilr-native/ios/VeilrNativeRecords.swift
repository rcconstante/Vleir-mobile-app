import ExpoModulesCore
import Foundation

struct DetectorOptionsRecord: Record {
  @Field var phone: Bool = true
  @Field var email: Bool = true
  @Field var address: Bool = true
  @Field var name: Bool = true
  @Field var date: Bool = true
  @Field var face: Bool = true
  @Field var qr: Bool = true
  @Field var barcode: Bool = true
  @Field var financial: Bool = true
  @Field var idNumber: Bool = true
}

struct AnalyzeRequestRecord: Record {
  @Field var uri: URL = URL(fileURLWithPath: "")
  @Field var detectors: DetectorOptionsRecord = DetectorOptionsRecord()
}

struct BoundingBoxRecord: Record {
  @Field var x: Double = 0
  @Field var y: Double = 0
  @Field var width: Double = 0
  @Field var height: Double = 0
}

struct FindingInputRecord: Record {
  @Field var id: String = ""
  @Field var type: String = ""
  @Field var category: String = ""
  @Field var confidence: String = "low"
  @Field var label: String = ""
  @Field var displayValue: String?
  @Field var boundingBox: BoundingBoxRecord?
  @Field var pageIndex: Int?
  @Field var selected: Bool = true
}

struct RedactionInputRecord: Record {
  @Field var id: String = ""
  @Field var style: String = "blur"
  @Field var boundingBox: BoundingBoxRecord = BoundingBoxRecord()
  @Field var pageIndex: Int?
}

struct WatermarkRecord: Record {
  @Field var text: String = ""
  @Field var placement: String = "center"
  @Field var opacity: Double = 0.28
}

struct ExportOptionsRecord: Record {
  @Field var format: String = "jpeg"
  @Field var quality: String = "high"
  @Field var removeMetadata: Bool = true
  @Field var keepResolution: Bool = true
  @Field var saveCopy: Bool = true
  @Field var replaceOriginal: Bool = false
  @Field var crop: BoundingBoxRecord?
  @Field var watermark: WatermarkRecord?
}

struct ExportRequestRecord: Record {
  @Field var uri: URL = URL(fileURLWithPath: "")
  @Field var findings: [FindingInputRecord] = []
  @Field var redactions: [RedactionInputRecord] = []
  @Field var options: ExportOptionsRecord = ExportOptionsRecord()
}

enum VeilrNativeError: Error, LocalizedError {
  case unreadableFile
  case unsupportedFormat
  case renderFailed
  case exportFailed
  case scannerUnavailable
  case scannerCancelled
  case productUnavailable
  case purchaseUnverified

  var errorDescription: String? {
    switch self {
    case .unreadableFile: return "This file could not be read. Your original was not modified."
    case .unsupportedFormat: return "Veilr supports HEIC, JPEG, PNG, and PDF files."
    case .renderFailed: return "The protected preview could not be rendered."
    case .exportFailed: return "The clean copy could not be created. Your original was not modified."
    case .scannerUnavailable: return "Document scanning is not available on this device."
    case .scannerCancelled: return "Document scanning was cancelled."
    case .productUnavailable: return "Veilr Pro is temporarily unavailable from the App Store."
    case .purchaseUnverified: return "The App Store transaction could not be verified."
    }
  }
}

