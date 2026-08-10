import Foundation
import StoreKit

@available(iOS 15.0, *)
actor VeilrStoreKit {
  static let productID = "com.veilr.pro.lifetime"

  func entitlement() async -> [String: Any] {
    var active = false
    for await result in Transaction.currentEntitlements {
      guard case .verified(let transaction) = result else { continue }
      if transaction.productID == Self.productID, transaction.revocationDate == nil {
        active = true
      }
    }
    let products = try? await Product.products(for: [Self.productID])
    var value: [String: Any] = ["active": active, "productId": Self.productID]
    if let price = products?.first?.displayPrice { value["displayPrice"] = price }
    return value
  }

  func purchase() async throws -> [String: Any] {
    guard let product = try await Product.products(for: [Self.productID]).first else {
      throw VeilrNativeError.productUnavailable
    }
    let result = try await product.purchase()
    switch result {
    case .success(let verification):
      guard case .verified(let transaction) = verification else { throw VeilrNativeError.purchaseUnverified }
      await transaction.finish()
      return await entitlement()
    case .userCancelled, .pending:
      return await entitlement()
    @unknown default:
      return await entitlement()
    }
  }

  func restore() async throws -> [String: Any] {
    try await AppStore.sync()
    return await entitlement()
  }
}

