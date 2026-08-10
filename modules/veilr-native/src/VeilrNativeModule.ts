import { NativeModule, requireOptionalNativeModule } from 'expo';

import type { NativeModuleContract, VeilrNativeModuleEvents } from './VeilrNative.types';

export type VeilrNativeModuleType = NativeModule<VeilrNativeModuleEvents> & NativeModuleContract;

const nativeModule = requireOptionalNativeModule<VeilrNativeModuleType>('VeilrNative');

function requireDevelopmentBuild() {
  if (nativeModule == null) {
    throw new Error(
      'Veilr privacy processing requires the iOS development build. Start Metro with npm start and open it from the Veilr development client.',
    );
  }
  return nativeModule;
}

export const VeilrNative = {
  get available() {
    return nativeModule != null;
  },
  prepareSession: (...args: Parameters<NativeModuleContract['prepareSession']>) =>
    requireDevelopmentBuild().prepareSession(...args),
  analyzeImage: (...args: Parameters<NativeModuleContract['analyzeImage']>) =>
    requireDevelopmentBuild().analyzeImage(...args),
  analyzePdf: (...args: Parameters<NativeModuleContract['analyzePdf']>) =>
    requireDevelopmentBuild().analyzePdf(...args),
  scanDocument: () => requireDevelopmentBuild().scanDocument(),
  exportImage: (...args: Parameters<NativeModuleContract['exportImage']>) =>
    requireDevelopmentBuild().exportImage(...args),
  exportPdf: (...args: Parameters<NativeModuleContract['exportPdf']>) =>
    requireDevelopmentBuild().exportPdf(...args),
  getProEntitlement: () => requireDevelopmentBuild().getProEntitlement(),
  purchaseLifetime: () => requireDevelopmentBuild().purchaseLifetime(),
  restorePurchases: () => requireDevelopmentBuild().restorePurchases(),
  cleanupSession: (...args: Parameters<NativeModuleContract['cleanupSession']>) =>
    requireDevelopmentBuild().cleanupSession(...args),
  addProgressListener(listener: VeilrNativeModuleEvents['onAnalysisProgress']) {
    return (nativeModule as unknown as {
      addListener?: (event: 'onAnalysisProgress', callback: VeilrNativeModuleEvents['onAnalysisProgress']) => { remove(): void };
    } | null)?.addListener?.('onAnalysisProgress', listener);
  },
};

export default VeilrNative;
