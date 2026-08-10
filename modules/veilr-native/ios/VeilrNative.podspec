Pod::Spec.new do |s|
  s.name           = 'VeilrNative'
  s.version        = '1.0.0'
  s.summary        = 'Veilr on-device privacy analysis and secure export engine'
  s.description    = 'Apple Vision, VisionKit, ImageIO, PDFKit, Core Image, and StoreKit integration for Veilr.'
  s.author         = 'Veilr'
  s.homepage       = 'https://veilr.app'
  s.platforms      = {
    :ios => '17.0'
  }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'Vision', 'VisionKit', 'PDFKit', 'ImageIO', 'CoreImage', 'StoreKit'

  # Swift/Objective-C compatibility
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "*.{h,m,mm,swift,hpp,cpp}"

  s.test_spec 'Tests' do |test_spec|
    test_spec.source_files = 'Tests/**/*.swift'
  end
end
