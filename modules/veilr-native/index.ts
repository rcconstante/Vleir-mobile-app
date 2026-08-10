// Re-export the native module. On web, it will be resolved to VeilrNativeModule.web.ts
// and on native platforms to VeilrNativeModule.ts
export { default, VeilrNative } from './src/VeilrNativeModule';
export * from './src/VeilrNative.types';
