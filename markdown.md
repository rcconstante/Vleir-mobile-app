Veilr
Clean before you share.

A fully offline iPhone privacy-cleaning utility for photos, screenshots, IDs and PDFs.

The core experience is:

Import → Detect → Review → Redact → Remove metadata → Flatten → Share

The important architectural decision is that the core app does not require AI APIs, accounts, a backend, or uploading files anywhere. Apple already provides native frameworks for OCR, face detection, barcode detection, image metadata, PDF handling, local persistence, biometrics, sharing, purchases and system shortcuts. Vision can recognize text and return bounding boxes, detect faces and barcodes; Image I/O provides metadata access; PDFKit handles PDF viewing/editing; and SwiftData provides local persistence.

1. Main functionality

Veilr accepts:

Photos: HEIC, JPEG, PNG
Screenshots
Scanned documents
IDs
PDFs
Multiple images in Pro
Files imported from the Files app

Users should also be able to take a new photo or scan a physical document directly. VisionKit provides Apple's document-camera experience as well as live recognition of text and machine-readable codes.

The normal workflow is:

Select File
     ↓
Local Analysis
     ↓
Sensitive Data Detected
     ↓
User Reviews Findings
     ↓
Automatic + Manual Redaction
     ↓
Metadata Removed
     ↓
New Flattened File Generated
     ↓
Share / Save

Nothing needs to leave the device during this process.

2. Home Screen

This is essentially the UI we generated.

Main actions

Clean Photo

For normal camera photos.

Detect and remove:

GPS
camera/device metadata
EXIF metadata
selected date/time metadata
embedded thumbnails where applicable
optional recognized private information
faces
QR/barcodes
Clean Screenshot

Designed specifically for:

Messenger screenshots

Emails

Facebook posts

Receipts

Booking confirmations

Bank screenshots

Social media

Order information

The app performs OCR using Apple Vision. Vision provides both the recognized string and the text location/bounding box, which means Veilr can highlight the actual sensitive area in the image rather than just telling the user that text exists.

Protect ID

Special workflow for:

Driver's license

Passport page

Company ID

School ID

Government IDs

Membership cards

etc.

Clean Document

For:

PDFs

Contracts

Bank statements

Invoices

Rental agreements

Forms

Applications

Scanned documents

3. Import functionality

When the user taps a tool:

Choose Source
Photo Library

Use Apple's PhotosPicker.

This is particularly good for a privacy app because the system photo picker can let someone choose specific photos without giving the application broad Photo Library access.

Camera

Take a photograph.

Scan Document

Apple VisionKit document camera.

It should automatically:

detect page edges

crop

correct perspective

capture multiple pages

Files

Use SwiftUI fileImporter.

Allow:

PDF

JPG

JPEG

PNG

HEIC

Apple's file importer provides the system file-selection interface and supports multiple-file selection when configured for it.

4. Privacy Scan Engine

This is the heart of Veilr.

After importing an image:

Scanning...

Use a polished animation:

Checking text...

Checking faces...

Checking codes...

Checking metadata...

Then:

Privacy Check
8 items found
5. Sensitive Text Detection

The first stage is:

Vision OCR

Apple Vision:

IMAGE
   ↓
RecognizeTextRequest
   ↓
Recognized text
+
coordinates
+
confidence

Vision's text-recognition request is specifically designed to locate and recognize text in images.

Then Veilr analyzes the resulting strings.

6. Data Detector

Use Apple's system data detection plus your own local patterns.

Apple's NSDataDetector/DataDetection APIs can identify things such as:

Phone numbers
Addresses
URLs
Dates
Email addresses

on-device.

Veilr then adds its own detection layer.

Personal information

Name suggestions

Email

Phone

Address

Birthday

Username

Financial information

Credit card numbers

Bank account numbers

Routing numbers

IBAN-like patterns

Payment references

Identification

Passport numbers

License numbers

Government ID-like numbers

Student numbers

Membership IDs

Authentication

OTP codes

Recovery codes

Potential API keys

Long tokens

Passwords if clearly labeled

Travel

Booking references

Boarding pass numbers

QR/barcodes

Passenger information

Important behavior

Veilr should say:

Potential sensitive information

rather than:

We found all sensitive information.

Detection is not perfect.

Every finding should be reviewable.

7. Detection confidence

Each detected item gets:

HIGH

Almost certainly private.

Example:

+63 917 123 4567

MEDIUM

Likely private.

Example:

Richmond Constante

LOW

Possibly private.

Example:

August 10

The user decides whether each one should be hidden.

8. Face Detection

Use Apple's Vision face detector.

Vision has a dedicated face-rectangle request that returns the bounding area of faces.

Example:

Visual Elements

Face

1 detected

Hide ●

For multiple faces:

Faces

4 detected

Review

Then:

Face 1 ✓

Face 2 ✓

Face 3 ○

Face 4 ✓

This lets someone keep their own face while hiding everyone else.

9. QR and barcode protection

This feature is extremely important.

Users often don't realize a QR code can contain information.

Vision can detect multiple barcode symbologies natively.

Veilr detects:

QR

Code 128

EAN

PDF417

Aztec

etc., depending on Vision's supported symbologies.

Then:

QR Code detected

Hide QR Code ✓

Don't necessarily decode and store it.

Process transiently.

10. Metadata Scanner

This is the other major engine.

Use:

Image I/O

Apple's Image I/O framework supports reading/writing common image formats and accessing image metadata.

Display something like:

Hidden Metadata
Location

📍 Dasmariñas, Cavite

GPS

14.xxxxxx
120.xxxxxx

Device

iPhone

Camera

Main Camera

Capture Date

August 10, 2026

Software

iOS

Then:

Remove Metadata

✓ Location

✓ GPS

✓ Device

✓ Software

✓ Capture information

How I would implement cleaning

Do not simply edit individual metadata keys.

For maximum confidence:

Original Image
       ↓
Decode pixels
       ↓
Apply orientation
       ↓
Apply redactions
       ↓
Create NEW image
       ↓
Whitelist only allowed metadata
       ↓
Export

That produces a clean output rather than trusting the original container.

11. Privacy Check screen

Your generated design is already close to what I'd implement.

Top

8 items found

🔒 100% On-Device

Image Preview

Detected regions get subtle colored outlines.

Tap one → zoom to it.

Personal Info

Phone number

Email

Address

Name

Date of birth

Visual Elements

Faces

QR/barcodes

Metadata

GPS

Device model

Date

Camera info

Bottom:

Clean Selected Items

and secondary:

Review one by one

12. One-by-one Review

This would be an important UX improvement.

Swipe through findings.

Example:

1 of 8

Detected:

Phone Number

+63 917 123 4567

Preview highlights it.

Buttons:

Hide

Keep

Edit

Swipe →

2 of 8
Email Address

richmond@email.com

Hide / Keep.

This makes the app feel trustworthy instead of automatically destroying information.

13. Redaction Editor

Manual editing is necessary because automatic detection will never catch everything.

Tools
Blackout

Solid block.

Blur

Gaussian-style blur.

Pixelate

Pixelated area.

Cover

Custom opaque color.

Crop

Remove part of image.

Undo
Redo
Drawing modes
Brush

Finger paints over content.

Rectangle

Drag rectangle.

Smart Select

Tap recognized text.

Veilr selects its bounding box automatically.

14. Secure Redaction Mode

I would make this an important Veilr feature.

Secure Redaction

When enabled:

The export should create new pixels, not simply place a removable overlay on top.

For images:

Original
↓
Draw redactions
↓
Flatten
↓
Create new bitmap
↓
Create new image

The original is untouched unless the user explicitly chooses:

Replace Original

For privacy, the default should always be:

Save Clean Copy
15. Protect ID

This is probably one of Veilr's best selling features.

User imports an ID.

Veilr detects likely:

ID number

birth date

address

signature

QR/barcode

document number

expiry

photo

The interface could show:

Smart Protection

✓ Hide ID Number

✓ Hide Birth Date

✓ Hide Address

✓ Hide QR

✓ Hide Signature

○ Hide Photo

○ Hide Expiry

16. ID purpose watermark

This is excellent for preventing reuse.

User types:

FOR CONDO RENTAL VERIFICATION ONLY

Or select templates:

Account Verification Only

Employment Verification Only

Rental Verification Only

Bank Verification Only

School Requirement Only

Delivery Verification Only

Custom

Then optionally:

Add current date

FOR RENTAL VERIFICATION ONLY
AUG 10 2026

17. Watermark styles

Allow:

Center

One large watermark.

Diagonal

Repeated translucent watermark.

Footer

Bottom text.

Repeated

Across entire ID.

Controls:

Opacity

Font size

Position

Rotation

Text

Date

18. Clean Document / PDF

PDF workflow:

Import PDF
     ↓
Analyze pages locally
     ↓
OCR / existing text analysis
     ↓
Find sensitive areas
     ↓
Review
     ↓
Apply secure redaction
     ↓
Generate NEW PDF

PDFKit provides PDF viewing, navigation, selection, editing/saving functionality and supports creating PDFs from images.

19. PDF page browser

Show:

Page 1 ✓  7 findings
Page 2 ✓  3 findings
Page 3 ✓  2 findings

Tap thumbnail.

Navigate findings.

20. PDF sensitive categories

Example:

12 Findings

Names — 2

Account Numbers — 2

Addresses — 1

Signatures — 1

Comments — 2

Metadata — 4

Tap:

Account Numbers

and Veilr jumps between them.

21. Secure PDF export

This deserves special attention.

For V1, I would use a very conservative strategy for secure redactions:

Original PDF page
       ↓
Render page
       ↓
Apply redactions
       ↓
Flatten
       ↓
Build clean PDF page

Then generate an entirely new PDF.

The tradeoff is that rasterized pages may lose normal selectable-text behavior, but privacy is more important in Secure Export.

Later you can build a more advanced document-preserving export.

22. Ready to Share

Once processing finishes:

✓ Ready to Share

Your file is clean and protected.

Show:

Protection summary

5 sensitive items removed

GPS removed

Device information removed

2 faces hidden

1 QR hidden

23. File compression

Give:

Original

14.8 MB

↓

Cleaned

2.1 MB

Quality controls:

Original

High

Balanced

Small

With estimated output size.

24. Export options

Before exporting:

Remove metadata

ON

File quality

High

Watermark

Off

Save clean copy

ON

Replace original

OFF

Then:

Share Clean Copy
25. Native iOS sharing

Use Apple's system share sheet through UIActivityViewController, which supports sharing copies of app-generated data through the standard iOS share interface.

So the user gets:

Messages

Mail

AirDrop

WhatsApp

Telegram

Messenger

Save to Files

Print

etc., depending on installed apps/services.

26. Share Sheet Extension

This is one of the most important features for Veilr.

The user shouldn't need to open Veilr first.

Imagine:

Photos

Select image

↓

Share

↓

Veilr

↓

Privacy scan

↓

Clean

↓

Continue Sharing

iOS supports Share Extensions as separate app-extension targets that participate in system sharing workflows.

This changes Veilr from:

another photo utility

into:

part of how I share things on my iPhone.

27. Quick Clean

Inside the Share Extension:

Instead of showing the entire app:

Veilr

⚠️ 4 privacy risks

✓ GPS

✓ Phone

✓ Face

✓ QR

Clean & Continue

Maybe only 2–3 taps.

28. Recent Files

Use local SwiftData.

SwiftData was introduced for Apple-platform persistence and can manage local models without an external backend.

Store only:

CleanJob
- id
- createdAt
- fileType
- fileName
- originalSize
- cleanSize
- findingsCount
- protectionsApplied
- localThumbnailPath

You don't even need to retain the actual original file.

29. Privacy setting

I'd have:

Automatically delete originals from Veilr cache

Immediately

After 1 hour

After 24 hours

Never

Default:

Immediately
30. App Lock

Allow:

Lock Veilr with Face ID

Apple's LocalAuthentication framework lets applications request authentication using biometrics or the device passcode. Apple also requires an NSFaceIDUsageDescription entry when an app requests Face ID.

Options:

Face ID

Require immediately

Require after 1 minute

Require after 5 minutes

31. Tools Screen

Your Tools tab could contain:

Privacy Cleaner

Clean Image

Metadata Inspector

View metadata without modifying anything.

Metadata Remover

Remove metadata immediately.

ID Protector

Protect IDs.

PDF Cleaner

Redact PDFs.

Face Blur

Automatically detect faces.

QR Protector

Find barcodes and QR codes.

Image Compressor

Reduce file size.

Batch Cleaner 🔒 PRO

Process multiple photos.

Watermark Tool 🔒 PRO

Custom watermarks.

32. Metadata Inspector

This could be a surprisingly useful standalone feature.

Select photo.

Then:

Photo Information

File

IMG_8172.HEIC

Resolution

4032 × 3024

Size

8.4 MB

Location

Latitude

Longitude

Altitude

Capture

Date

Camera

Lens

ISO

Exposure

At bottom:

Remove Metadata
33. Batch Clean — Pro

Select:

20 photos.

Veilr scans everything locally.

Result:

20 Photos

18 contain metadata

6 contain faces

4 contain text

2 contain QR codes

Clean All

Then export everything.

PhotosPicker supports multiple-item selection, making this flow practical with native APIs.

34. Presets

Pro feature.

User creates:

Social Media

Remove GPS ✓

Remove device ✓

Keep faces ✓

Keep date ✓

Compress → High

Send to Stranger

Remove everything ✓

Hide faces ✓

Hide QR ✓

Detect personal info ✓

ID Verification

Hide ID number ✓

Hide address ✓

Watermark ✓

Keep photo ✓

Then:

One Tap Clean
35. Siri / Shortcuts

Veilr should eventually expose actions such as:

Clean Photo

Remove Metadata

Protect ID

Clean Latest Screenshot

Inspect Photo

Apple's App Intents framework integrates app actions with system experiences including Shortcuts, Siri, Spotlight and supported hardware/system surfaces.

Example:

Hey Siri, clean my latest screenshot with Veilr.

Or Shortcuts automation:

Select Photos
↓
Clean with Veilr
↓
Save to Photos
36. Optional Apple Intelligence

I would not make this required.

Core Veilr should work with:

Vision

DataDetection

Regex

Image I/O

PDFKit

Core Graphics

No LLM.

However, where Apple's Foundation Models framework is available, you could optionally use it to better understand ambiguous OCR text, for example:

Is this likely an ID number?

Which values in this document appear privacy-sensitive?

Apple's Foundation Models framework provides native Swift access to on-device Apple Intelligence models.

But the architecture should be:

Foundation Model available?
        │
   ┌────┴────┐
   │         │
  YES        NO
   │         │
Enhanced    Standard
analysis    Vision Engine
   │         │
   └────┬────┘
        ↓
     Veilr

Meaning Veilr remains functional without it.

37. Settings
Privacy

Auto-remove metadata

Delete temporary files

Face ID lock

Allow recent history

Cleaning

Default redaction style

Default image quality

Default metadata policy

Ask before replacing files

Detection

Phone numbers

Email

Addresses

Names

Financial data

Faces

QR codes

Dates

Export

Default format

JPEG

HEIC

PNG

Keep resolution

Compression level

38. Veilr Pro

I agree with your original lifetime-purchase direction.

Use a non-consumable StoreKit purchase.

Apple's StoreKit APIs provide Swift-native product, transaction and entitlement handling for In-App Purchases.

Free

Clean Photo

Metadata removal

Manual redaction

5 smart scans/week

Basic screenshot cleaning

Standard export

Veilr Pro — Lifetime

Unlimited smart scans

Protect ID

PDF cleaning

Batch cleaning

Custom watermarks

Saved presets

Automatic PII suggestions

Multiple face selection

Premium export

Batch export

Advanced compression

Shortcuts

No subscription.

39. Recommended native iOS stack
Requirement	Apple Technology
UI	SwiftUI
Local database	SwiftData
Photo import	PhotosUI / PhotosPicker
Files	SwiftUI fileImporter
OCR	Vision
Face detection	Vision
QR/barcode detection	Vision
Semantic text detection	DataDetection / Foundation
Metadata	Image I/O
Image processing	Core Graphics / Core Image
Document camera	VisionKit
PDFs	PDFKit
Sharing	UIActivityViewController
Share integration	Share Extension
Authentication	LocalAuthentication
Purchases	StoreKit 2
Siri/Shortcuts	App Intents
Optional intelligence	Foundation Models

All of those are Apple-native technologies; the core product does not require Firebase, Supabase, Convex or your own API.

40. Recommended deployment target

I'd make:

Core app

iOS 17+

That gives you SwiftData while maintaining a broader compatible-device base. Apple introduced SwiftData with iOS 17.

Then use availability checks for newer APIs where needed.

The fundamental cleaning engine should never depend on Apple Intelligence.

41. Project architecture

I would structure the actual Xcode project approximately like:

Veilr/
│
├── App/
│   ├── VeilrApp.swift
│   ├── AppRouter.swift
│   └── AppState.swift
│
├── Features/
│   │
│   ├── Home/
│   ├── Onboarding/
│   ├── PhotoCleaner/
│   ├── ScreenshotCleaner/
│   ├── IDProtector/
│   ├── DocumentCleaner/
│   ├── ManualEditor/
│   ├── PrivacyCheck/
│   ├── Export/
│   ├── Recents/
│   ├── Tools/
│   ├── Settings/
│   └── Pro/
│
├── PrivacyEngine/
│   ├── OCRService.swift
│   ├── SensitiveTextDetector.swift
│   ├── FaceDetector.swift
│   ├── BarcodeDetector.swift
│   ├── MetadataScanner.swift
│   ├── MetadataSanitizer.swift
│   └── PrivacyAnalyzer.swift
│
├── Processing/
│   ├── ImageRenderer.swift
│   ├── RedactionRenderer.swift
│   ├── ImageCompressor.swift
│   ├── PDFRenderer.swift
│   └── SecureExporter.swift
│
├── Persistence/
│   ├── CleanJob.swift
│   ├── CleaningPreset.swift
│   └── LocalStore.swift
│
├── Purchases/
│   └── StoreKitManager.swift
│
├── Security/
│   ├── AppLockManager.swift
│   └── TempFileManager.swift
│
└── ShareExtension/
    └── VeilrShareExtension
42. Most important privacy rule

There should be one shared privacy engine:

              PRIVACY ENGINE
                    │
        ┌───────────┼───────────┐
        │           │           │
       OCR         Face      Metadata
        │           │           │
        ├──────── Barcode ───────┤
        │                       │
        └──── Sensitive Data ───┘
                    │
                Findings
                    │
               User Review
                    │
              Redaction Plan
                    │
               NEW OUTPUT

The Home app, ID tool, PDF cleaner and Share Extension should all use this same engine.

Do not duplicate processing logic per screen.

43. Important security requirements

For a privacy app, I would make these non-negotiable:

Original files never modified by default.

Temporary files deleted after processing.

No analytics SDK that receives file names/content.

No crash reports containing OCR text.

Never log detected personal information.

Redactions flattened into exported pixels.

Metadata cleaned on the final export, not just the preview.

No background upload.

No user account.

No cloud dependency for cleaning.

And the UI should continually reinforce:

🔒 Processed entirely on this iPhone.

44. V1 scope

I would not attempt everything immediately.

Veilr 1.0

Onboarding

Home

PhotosPicker

Clean Photo

Clean Screenshot

Vision OCR

Phone/email/address detection

Face detection

QR/barcode detection

Metadata inspection

Metadata removal

Manual blur

Manual pixelate

Secure blackout

Crop

Clean export

Share sheet

Recents

Face ID app lock

Veilr Pro lifetime purchase

Veilr 1.1

Protect ID

Watermarks

Saved presets

Veilr 1.2

PDF/document cleaner

Document camera

Multi-page processing

Veilr 1.3

Batch cleaning

Share Extension

Shortcuts

Veilr 2.0

Video privacy cleaner

Automatic license-plate detection

Advanced local document understanding

Optional Foundation Models integration

iPad layout

macOS version

45. The feature that can make Veilr stand out

I would focus heavily on this experience:

Share → Veilr → Clean & Continue

For example, the user is inside Photos.

They screenshot something.

Tap Share.

Choose:

🛡 Veilr

Then:

3 privacy risks detected

📍 GPS Metadata

☎ Phone Number

▣ QR Code

Clean & Continue

Then the normal iOS share sheet returns.

That means Veilr doesn't become an app people have to remember to use.

It becomes a tool embedded into something they already do:

sharing.

That would be my main product direction for the app.

make it full markdown

Absolutely. Below is the full product requirements/specification in Markdown format so you can copy it directly into your project documentation, README.md, PRD, or give it to Codex/Claude for development.

# Veilr

> **Clean before you share.**

Veilr is a privacy-first iOS application that helps users remove hidden metadata, redact sensitive information, protect IDs, clean screenshots, sanitize documents, and safely share files.

The core application is designed to work **entirely on-device**.

No account is required.

No backend is required for the core functionality.

No image, screenshot, document, ID, or detected personal information should be uploaded to external servers.

---

# 1. Product Overview

## Product Name

**Veilr**

## Tagline

> **Clean before you share.**

## Alternative Taglines

- Share without oversharing.
- Privacy before sharing.
- Your files. Your privacy.
- Protect what you don't mean to share.
- Clean. Protect. Share.
- Privacy, built into sharing.

---

# 2. Product Vision

Veilr should become a privacy layer between a user's private content and the outside world.

Instead of:

```text
Photo
↓
Share

Veilr creates:

Photo
↓
Veilr
↓
Privacy Scan
↓
Clean
↓
Share

The long-term goal is for users to think:

"Before I send this, I'll run it through Veilr."

3. Core Value Proposition

Veilr protects users from accidentally sharing:

GPS location
Exact coordinates
Camera information
Device information
EXIF metadata
Phone numbers
Email addresses
Home addresses
Names
Birth dates
Account numbers
Credit card numbers
ID numbers
Signatures
Faces
QR codes
Barcodes
OTP codes
Booking references
Private comments
Sensitive document information

All processing should happen locally whenever technically possible.

4. Core Principles
4.1 Privacy First

Veilr must never require users to upload their sensitive files to a backend for the core functionality.

4.2 Offline First

Core features must work without internet access.

4.3 No Account Required

Users should be able to install Veilr and immediately use it.

4.4 User Controlled

Veilr should suggest what to remove.

The user makes the final decision.

4.5 Non-Destructive

Original files must never be modified by default.

Veilr should generate a new sanitized copy.

4.6 Native iOS Experience

Veilr should feel like a native Apple application.

Use native:

SwiftUI
Vision
VisionKit
PhotosUI
PDFKit
ImageIO
Core Image
Core Graphics
SwiftData
LocalAuthentication
StoreKit
App Intents
Share Extensions
5. Supported Platforms
Initial Release
iPhone
iOS 17+
Future
iPad
macOS
Vision Pro where applicable
6. Supported File Types
Images
HEIC
HEIF
JPEG
JPG
PNG
Documents
PDF
Future
TIFF
WebP
Video
Scanned document bundles
7. Main Navigation

Veilr should use four primary tabs.

Home
Recents
Tools
Settings

Bottom navigation:

🏠 Home

🕘 Recents

✨ Tools

⚙ Settings
8. Home Screen

The Home screen is the main entry point.

Header

Display:

Veilr

🔒 100% On-Device

Greeting:

Good morning, Alex.

You're in control of what you share.
9. Home Quick Actions

Four primary actions should be displayed prominently.

Clean Photo

Purpose:

Remove metadata and private information from photos.

Features:

Metadata scan
GPS removal
Device information removal
OCR
Sensitive text detection
Face detection
Barcode detection
Manual redaction
Compression
Clean Screenshot

Purpose:

Detect private information inside screenshots.

Designed for:

Messenger
Facebook
Instagram
Emails
Banking apps
Booking confirmations
Receipts
Social media
Conversations
Order information

Detect:

Phone numbers
Emails
Addresses
Names
Account numbers
QR codes
OTP codes
Faces
Usernames
URLs
Protect ID

Designed specifically for identification documents.

Examples:

Driver's license
Passport
Government IDs
Company IDs
Student IDs
Membership cards
Insurance cards

Features:

ID number detection
Address detection
Birth date detection
Signature detection
QR/barcode detection
Smart watermark
Manual redaction
Clean Document

Designed for:

PDFs
Contracts
Bank statements
Forms
Rental agreements
Invoices
Application forms
Scanned documents

Features:

Multi-page scanning
OCR
Sensitive text detection
Signature detection
PDF metadata removal
Flattened secure export
10. Import Sources

When opening a cleaning tool, users should be able to choose:

Photo Library

Use Apple's native Photos Picker.

Camera

Capture a new image.

Scan Document

Use native document scanning.

Files

Import from Files app.

Clipboard

Future feature.

Allow users to process an image copied to clipboard.

11. Privacy Scan Engine

The Privacy Scan Engine is the core Veilr engine.

Input File
    ↓
File Analysis
    ↓
OCR
    ↓
Sensitive Data Detection
    ↓
Face Detection
    ↓
Barcode Detection
    ↓
Metadata Analysis
    ↓
Privacy Findings

All features should feed into one standardized findings system.

12. Privacy Finding Model

Each finding should contain something similar to:

PrivacyFinding {
    id
    type
    category
    confidence
    detectedValue
    boundingBox
    pageNumber
    selectedForRemoval
}
13. Finding Categories
Personal Information
Full name
Email
Phone
Address
Birthday
Username
Identification
Driver's license number
Passport number
Government ID
Student number
Membership ID
Financial
Credit card number
Bank account number
Routing information
Payment references
Authentication
OTP
Recovery codes
API-like tokens
Password-like strings
Travel
Booking reference
Passenger information
Boarding pass code
Visual
Face
QR code
Barcode
Metadata
GPS
Device
Camera
Date
Software
Location
Orientation
Embedded metadata
14. OCR Engine

Use Apple Vision.

Workflow:

Image
↓
Vision OCR
↓
Recognized Text
↓
Text Bounding Boxes
↓
Sensitive Data Detector

The application needs both:

recognized text
location of recognized text

This allows Veilr to automatically highlight detected information.

15. Sensitive Text Detection

After OCR, analyze recognized text locally.

Examples:

Phone
+63 917 123 4567
Email
example@email.com
Address
123 Main Street
Dasmariñas, Cavite
Date of Birth
March 15, 2002
Account Number
1234 5678 9012

Detection should use:

NSDataDetector where appropriate
Regular expressions
Contextual heuristics
Optional Apple Foundation Models in newer iOS versions
16. Detection Confidence

Every detection receives a confidence level.

High

Very likely sensitive.

Phone Number
+63 917 123 4567
Medium

Likely sensitive.

Richmond Constante
Low

Possibly sensitive.

August 10

UI colors may represent:

High    → Red
Medium  → Orange
Low     → Green / Yellow

The exact visual implementation should remain accessible.

17. Privacy Check Screen

After analysis:

Privacy Check

8 items found

🔒 100% On-Device

Display the selected image/document preview.

Detected regions should have visible overlays.

18. Privacy Check Categories

Example:

Personal Info                3

Phone Number                 High
+63 917 123 4567             ON

Email Address                Medium
alex@email.com               ON

Home Address                 Medium
123 Main Street              ON
Visual Elements              2

Face                         High
1 face detected              ON

QR Code                      Low
Contains scannable data      ON
Metadata                     3

GPS Location                 Medium
Dasmariñas, Cavite           ON

Device Model                 Low
iPhone                       ON

Capture Time                 Low
August 10, 2026              ON
19. Main Privacy Action

Primary CTA:

Clean Selected Items

Supporting text:

8 items will be removed or redacted.

Secondary CTA:

Review One by One
20. Review One by One

Users should be able to review every finding individually.

Example:

Finding 1 of 8

PHONE NUMBER

+63 917 123 4567

Image automatically zooms to the relevant area.

Actions:

Hide
Keep
Edit

Swipe to next finding.

21. Face Detection

Use Apple Vision face detection.

The system must support multiple faces.

Example:

4 Faces Found

Allow:

Face 1    Hide ✓

Face 2    Hide ✓

Face 3    Keep

Face 4    Hide ✓

Users must be able to selectively redact individual faces.

22. Face Redaction Styles

Support:

Blur
Pixelate
Blackout

Future:

Emoji cover
Custom sticker
23. QR and Barcode Detection

Detect machine-readable codes.

Examples:

QR
Code 128
PDF417
Aztec
EAN
UPC

Display:

QR Code Detected

Contains scannable information.

Actions:

Hide QR
Keep QR

Do not permanently store decoded barcode values.

24. Metadata Inspector

Users should be able to inspect metadata before removing it.

Example:

Photo Information
File
Filename
IMG_8172.HEIC

Resolution
4032 × 3024

Size
8.4 MB
Location
Latitude
14.xxxxxx

Longitude
120.xxxxxx

Altitude
24 meters
Capture Information
Captured
August 10, 2026

Device
iPhone

Camera
Main Camera

ISO
100

Exposure
1/120

Primary action:

Remove Metadata
25. Metadata Removal

Veilr should sanitize the exported file.

Remove where applicable:

EXIF
GPS
TIFF metadata
Camera make
Camera model
Software
Lens
Capture date
Location
Embedded thumbnails
Other unnecessary metadata
26. Secure Image Export

For maximum privacy, Veilr should generate an entirely new image.

Recommended pipeline:

Original Image
      ↓
Decode Pixels
      ↓
Normalize Orientation
      ↓
Apply Redactions
      ↓
Flatten Everything
      ↓
Create New Bitmap
      ↓
Whitelist Safe Metadata
      ↓
Encode New File

This is safer than simply modifying metadata keys.

27. Manual Editor

Users need manual editing tools because automatic detection will never be perfect.

Screen:

Manual Edit

Message:

Brush over anything you want to redact.
28. Manual Redaction Tools
Blur

Blur selected area.

Pixelate

Pixelate selected area.

Blackout

Replace selected area with solid pixels.

Crop

Remove unwanted areas.

Undo

Undo last modification.

Redo

Redo last undone modification.

29. Selection Modes
Brush

Paint over information manually.

Rectangle

Draw a rectangular redaction.

Smart Select

Tap detected OCR text and automatically select its bounding region.

30. Brush Controls

Provide:

Brush Size
40 px

Slider:

Small ←────────●────────→ Large
31. Secure Redaction

Secure Redaction should flatten modifications permanently into the exported pixels.

Do not create removable overlays.

Pipeline:

Original Pixels
↓
Apply Redaction
↓
Render New Bitmap
↓
Flatten
↓
Export New Image
32. Protect ID

Protect ID should have a specialized interface.

After importing an ID:

Protect ID

Control what stays visible before you share.

The system should attempt to detect:

ID number
Date of birth
Home address
QR
Barcode
Signature
Expiration date
Photo
Name
33. Smart ID Protection

Example UI:

Smart Protection

✓ Hide ID Number

✓ Hide Birth Date

✓ Hide Address

✓ Hide QR / Barcode

✓ Hide Signature

○ Hide Photo

○ Hide Expiry Date
34. ID Watermark

Users should be able to add a purpose-specific watermark.

Example:

FOR ACCOUNT VERIFICATION ONLY

Templates:

Account Verification Only
Employment Verification Only
Rental Verification Only
Bank Verification Only
School Requirement Only
Delivery Verification Only
Custom
35. Watermark Date

Option:

Include Current Date ✓

Output:

FOR RENTAL VERIFICATION ONLY
AUGUST 10, 2026
36. Watermark Styles

Support:

Center

Large central watermark.

Diagonal

Diagonal watermark.

Repeated

Repeated across entire document.

Footer

Small footer watermark.

37. Watermark Customization

Controls:

Text
Opacity
Font size
Position
Rotation
Repetition
Date
Color
38. Clean Document

Supports PDF sanitization.

Workflow:

Import PDF
     ↓
Read Pages
     ↓
Analyze Text
     ↓
OCR Scanned Pages
     ↓
Detect Sensitive Information
     ↓
Review Findings
     ↓
Apply Secure Redactions
     ↓
Remove Metadata
     ↓
Generate New PDF
39. PDF Page Browser

Display page thumbnails.

Example:

Page 1
7 findings

Page 2
3 findings

Page 3
2 findings

Selecting a thumbnail should navigate directly to that page.

40. PDF Findings

Example:

12 Findings Across 3 Pages

Categories:

Names                  2

Account Numbers        2

Signatures             1

Addresses              2

Comments               1

Hidden Metadata        4
41. PDF Secure Mode

For V1, provide a secure rasterized export option.

Pipeline:

Original PDF Page
      ↓
Render Page
      ↓
Apply Redactions
      ↓
Flatten Page
      ↓
Create New PDF Page

This prevents hidden original text underneath a visual overlay.

Label:

Secure Export

Explain:

Creates a flattened copy designed to prevent redacted content from being recovered.

42. Ready to Share

After sanitization:

Ready to Share

Your file is clean and protected.

Display status:

✓ Protected
43. Protection Summary

Example:

Protection Summary

5 sensitive items hidden

1 face blurred

1 QR code removed

GPS metadata removed

Device information removed
44. Export Options

Allow users to configure:

Remove Metadata
ON
File Quality
Best
High
Balanced
Small
Watermark
Off
Save Copy
ON
Replace Original
OFF

Replacing original must never be the default behavior.

45. Compression

Display estimated size.

Example:

Original
14.8 MB

↓

Cleaned
2.1 MB
46. Image Quality Options
Original

Maximum quality.

High

Minimal visible quality loss.

Balanced

Optimized balance between quality and size.

Small

Maximum compression.

47. Native Sharing

After processing, allow sharing using the native iOS share sheet.

Possible destinations include:

AirDrop
Messages
Mail
WhatsApp
Telegram
Messenger
Save to Files
Print
Other installed apps

CTA:

Share Clean Copy
48. Share Extension

Veilr should eventually provide an iOS Share Extension.

This is one of the most important product features.

Workflow:

Photos
↓
Select Photo
↓
Share
↓
Veilr
↓
Privacy Scan
↓
Clean
↓
Continue Sharing
49. Quick Clean Share Extension

Instead of opening the full application:

Veilr

3 privacy risks detected

Example:

✓ GPS Location

✓ Phone Number

✓ QR Code

CTA:

Clean & Continue
50. Recent Files

Recents should display local processing history.

Example:

Recent Items

IMG_3176.JPG
Clean Photo
Just now

Screenshot 2026-08-10
Clean Screenshot
3 minutes ago

Driver License
Protect ID
12 minutes ago
51. Recent Job Model

Store:

id

createdAt

fileName

fileType

cleaningType

originalSize

cleanedSize

findingsCount

protectionsApplied

thumbnail

Do not store detected private text in the database unless absolutely required.

Prefer not storing it at all.

52. Local Persistence

Use:

SwiftData

Local storage may contain:

Settings
Cleaning history
Presets
Pro entitlement state
Non-sensitive processing summaries
53. Temporary Files

Temporary imported files should be automatically deleted.

Settings:

Delete temporary files:

Immediately

After 1 Hour

After 24 Hours

Never

Recommended default:

Immediately
54. Tools Screen

Tools should contain standalone utilities.

Privacy Cleaner

Full privacy scan.

Metadata Inspector

View hidden metadata.

Metadata Remover

Remove metadata immediately.

Face Blur

Automatically find faces.

QR Protector

Find and hide machine-readable codes.

ID Protector

Specialized ID privacy mode.

PDF Cleaner

Document privacy tool.

Image Compressor

Reduce file size.

Watermark

Add privacy watermark.

Batch Cleaner

Pro feature.

55. Batch Cleaner

Pro users can select multiple files.

Example:

20 Photos Selected

Analysis:

18 contain metadata

6 contain faces

4 contain sensitive text

2 contain QR codes

CTA:

Clean All
56. Batch Export

After processing:

20 files successfully cleaned.

Options:

Save All

Share All

Export to Files
57. Cleaning Presets

Users should be able to save reusable cleaning configurations.

58. Social Media Preset

Example:

Social Media

Remove GPS               ✓

Remove Device Info       ✓

Hide Faces               ○

Hide Phone Numbers       ✓

Remove QR Codes          ○

Image Quality            High
59. Stranger Preset
Send to Stranger

Remove All Metadata      ✓

Hide Phone Numbers       ✓

Hide Email               ✓

Hide Address             ✓

Hide Faces               ✓

Hide QR Codes            ✓
60. ID Verification Preset
ID Verification

Hide ID Number           ✓

Hide Address             ✓

Hide Birth Date          ✓

Hide Signature           ✓

Keep Photo               ✓

Add Purpose Watermark    ✓
61. Privacy Score

Potential future feature.

After analysis:

Privacy Score

42 / 100

After cleaning:

Privacy Score

96 / 100

Do not imply absolute security.

Use wording such as:

Privacy Risk Reduced

instead of:

100% Safe
62. App Lock

Users should be able to protect Veilr with Face ID.

Settings:

Face ID Lock                ON

Options:

Immediately

After 1 Minute

After 5 Minutes

After 15 Minutes
63. Privacy Screen Protection

When Veilr enters the app switcher, optionally obscure sensitive previews.

Instead of showing the document currently being edited:

Veilr
🔒 Privacy Protected

This prevents sensitive documents from appearing inside iOS multitasking previews.

64. Screenshot Protection

For extremely sensitive screens, optionally display a warning:

This screen contains private information.

Do not rely on screenshot blocking because iOS does not generally allow apps to universally prevent screenshots.

65. Settings

Main settings sections:

Privacy

Cleaning

Detection

Export

Security

Veilr Pro

About
66. Privacy Settings

Options:

Automatically Remove Metadata

Delete Temporary Files

Keep Recent History

Store Thumbnails

Show Privacy Warnings
67. Cleaning Settings

Options:

Default Redaction Style

Blur

Pixelate

Blackout

Also:

Default Brush Size

Default Image Quality

Ask Before Cleaning

Automatically Select High Risk Items
68. Detection Settings

Users can enable/disable detectors.

Phone Numbers            ON

Emails                   ON

Addresses                ON

Names                    ON

Dates                    ON

Faces                    ON

QR Codes                 ON

Barcodes                 ON

Financial Information    ON

ID Numbers               ON
69. Export Settings

Configure:

Default Format

JPEG

HEIC

PNG

Also:

Keep Resolution

Default Compression

Save Clean Copy

Replace Original

Strip All Metadata
70. Siri and Shortcuts

Future App Intents:

Clean Photo with Veilr

Remove Metadata

Protect ID

Clean Latest Screenshot

Inspect Photo Metadata

Example Siri request:

Hey Siri, clean my latest screenshot with Veilr.
71. Shortcut Automation

Example:

Select Photos
↓
Clean with Veilr
↓
Save Clean Copies
72. Optional Foundation Models

Apple's on-device intelligence may optionally improve detection in supported OS versions.

It should never be required.

Architecture:

Apple Foundation Model Available?
            │
      ┌─────┴─────┐
      │           │
     YES          NO
      │           │
Enhanced      Standard
Detection     Local Engine
      │           │
      └─────┬─────┘
            ↓
        Findings

Possible use cases:

Classify ambiguous sensitive information
Recognize document context
Suggest what should be hidden
Understand ID fields
Explain privacy findings
73. No External AI Dependency

Core functionality should not require:

OpenAI
Anthropic
Gemini
Firebase AI
Remote OCR APIs

This prevents:

API costs
Internet dependency
Privacy concerns
Server maintenance
Upload latency
74. Apple Native Technology Stack
Requirement	Technology
UI	SwiftUI
Local Database	SwiftData
Image Import	PhotosUI
File Import	SwiftUI FileImporter
OCR	Vision
Face Detection	Vision
QR Detection	Vision
Barcode Detection	Vision
Document Scanner	VisionKit
Metadata	ImageIO
Image Processing	Core Image
Rendering	Core Graphics
PDF	PDFKit
Sharing	UIActivityViewController
Share Integration	Share Extension
Authentication	LocalAuthentication
Purchases	StoreKit 2
Shortcuts	App Intents
Optional Local AI	Foundation Models
75. Application Architecture

Recommended:

MVVM
+
Feature-based architecture
+
Service layer
76. Project Folder Structure
Veilr/
│
├── App/
│   ├── VeilrApp.swift
│   ├── AppRouter.swift
│   ├── AppState.swift
│   └── AppEnvironment.swift
│
├── Core/
│   ├── Models/
│   ├── Extensions/
│   ├── Components/
│   ├── Utilities/
│   └── Constants/
│
├── Features/
│   │
│   ├── Onboarding/
│   │
│   ├── Home/
│   │
│   ├── PrivacyCheck/
│   │
│   ├── PhotoCleaner/
│   │
│   ├── ScreenshotCleaner/
│   │
│   ├── IDProtector/
│   │
│   ├── DocumentCleaner/
│   │
│   ├── ManualEditor/
│   │
│   ├── MetadataInspector/
│   │
│   ├── BatchCleaner/
│   │
│   ├── Export/
│   │
│   ├── Recents/
│   │
│   ├── Tools/
│   │
│   ├── Settings/
│   │
│   └── Pro/
│
├── PrivacyEngine/
│   │
│   ├── PrivacyAnalyzer.swift
│   ├── PrivacyFinding.swift
│   ├── PrivacyFindingType.swift
│   │
│   ├── OCR/
│   │   └── OCRService.swift
│   │
│   ├── Detection/
│   │   ├── SensitiveTextDetector.swift
│   │   ├── PhoneDetector.swift
│   │   ├── EmailDetector.swift
│   │   ├── AddressDetector.swift
│   │   ├── FinancialDetector.swift
│   │   └── IDDetector.swift
│   │
│   ├── Vision/
│   │   ├── FaceDetector.swift
│   │   └── BarcodeDetector.swift
│   │
│   └── Metadata/
│       ├── MetadataScanner.swift
│       └── MetadataSanitizer.swift
│
├── Processing/
│   ├── ImageRenderer.swift
│   ├── RedactionRenderer.swift
│   ├── ImageCompressor.swift
│   ├── PDFRenderer.swift
│   ├── SecureImageExporter.swift
│   └── SecurePDFExporter.swift
│
├── Persistence/
│   ├── Models/
│   │   ├── CleanJob.swift
│   │   └── CleaningPreset.swift
│   │
│   └── LocalStore.swift
│
├── Security/
│   ├── AppLockManager.swift
│   ├── TempFileManager.swift
│   ├── SecureCacheManager.swift
│   └── PrivacyLogger.swift
│
├── Purchases/
│   ├── StoreKitManager.swift
│   └── EntitlementManager.swift
│
├── AppIntents/
│   └── VeilrIntents.swift
│
└── ShareExtension/
    ├── ShareViewController.swift
    └── ShareExtensionView.swift
77. Shared Privacy Engine

All tools must use the same privacy engine.

                PRIVACY ENGINE

                     │
       ┌─────────────┼─────────────┐
       │             │             │
      OCR          Faces       Metadata
       │             │             │
       ├───────── Barcode ──────────┤
       │                            │
       └──── Sensitive Detector ────┘
                     │
                  Findings
                     │
                 User Review
                     │
                Redaction Plan
                     │
                Secure Export

Do not duplicate privacy detection logic across features.

78. Privacy Analyzer

PrivacyAnalyzer acts as the coordinator.

Example responsibility:

func analyze(_ input: PrivacyInput) async throws -> PrivacyAnalysis

It should execute:

OCR

Face Detection

Barcode Detection

Metadata Inspection

Sensitive Text Analysis

and merge findings into one result.

79. Processing States

Every scan should support:

Idle

Loading

Importing

Analyzing

Reviewing

Cleaning

Exporting

Completed

Failed

The UI should never freeze.

80. Error Handling

Examples:

Unable to Read File

This file could not be processed.
Unsupported Format

Veilr currently supports JPG, PNG, HEIC and PDF files.
Unable to Export

Your original file has not been modified.
81. Offline Behavior

The app must continue working when:

Airplane Mode = ON
Wi-Fi = OFF
Cellular = OFF

Supported offline:

OCR
Face detection
QR detection
Metadata scanning
Redaction
Compression
PDF processing
Sharing to available destinations
Recents
Presets
ID protection
82. Network Usage

The core app should not need network connectivity.

Internet may only be used for optional functionality such as:

StoreKit transactions
App Store purchase verification
Optional support links
Optional future update/news content

Never upload user documents automatically.

83. Privacy Logging Requirements

Never log:

OCR results
Phone numbers
Email addresses
Addresses
Names
ID numbers
GPS coordinates
QR contents
Account numbers
Image contents
Document contents

Logs should contain only technical information.

Example:

OCR request completed successfully.

Not:

Detected phone +63...
84. Analytics Requirements

Avoid invasive analytics SDKs.

If analytics are introduced:

Track only anonymous product events.

Allowed:

clean_photo_started

clean_photo_completed

metadata_removed

protect_id_used

pro_purchase_started

Never include file content.

85. Crash Reporting

Crash reports must not contain:

OCR output
Document text
User metadata
filenames containing sensitive information
image previews
86. Data Storage Requirements

Do not store the original imported file unless necessary.

Temporary copies should be:

Created
↓
Processed
↓
Exported
↓
Deleted
87. Security Requirements

Non-negotiable:

No automatic uploads
No hidden cloud storage
No logging PII
Temporary files deleted
Original never changed by default
Secure flattening
Metadata removed from final export
Face ID support
Privacy-aware app switcher
On-device processing
88. Onboarding Screen 1
Veilr

Clean before you share.

Description:

Remove metadata and hide sensitive details before sharing your files.
89. Onboarding Screen 2
Everything stays on your iPhone.

Visual:

Photo
↓
Veilr
↓
Protected File

Message:

No uploads.

No account.

No cloud processing.
90. Onboarding Screen 3
You decide what stays visible.

Explain:

Veilr detects potential private information.

You choose what gets hidden.

CTA:

Get Started
91. Empty States
Recents
Nothing here yet.

Files you clean with Veilr can appear here.

CTA:

Clean Your First File
Presets
No presets yet.

Create reusable privacy settings for faster cleaning.
92. Loading Experience

Avoid generic spinners where possible.

Example:

Checking your file...

Progress:

✓ Reading image

✓ Checking text

✓ Checking faces

● Checking metadata
93. Completion Experience

After successful cleaning:

✓ Protected

Your clean copy is ready.

Provide subtle haptic feedback.

94. Haptic Feedback

Use haptics for:

Selection
Detection completed
Toggle changes
Successful clean
Successful export
Error
Pro purchase success

Allow disabling haptics in Settings.

95. Accessibility

Must support:

VoiceOver
Dynamic Type
Sufficient contrast
Reduce Motion
Larger text
Accessible buttons
Clear labels
Non-color-only status indicators

Every privacy finding should have an accessibility label.

96. Dark Mode

Veilr should support:

System

Light

Dark

Dark mode should preserve the same premium purple identity.

97. Design System

Primary identity:

White

Soft Lavender

Purple

Blue

Deep Navy

Visual characteristics:

Glassy surfaces
Large rounded corners
Soft gradients
Minimal shadows
Spacious composition
Large typography
Native iOS controls
Soft glow accents
Privacy/security iconography

Avoid overusing glass effects where readability is reduced.

98. Main Brand Gradient

Example direction:

Purple
↓
Violet
↓
Soft Blue

Used for:

Main CTA
Logo
Pro branding
Detection status
Highlight accents
99. Logo Concept

Veilr logo combines:

Shield
+
V
+
Digital disappearing / masking effect

Meaning:

Shield
=
Protection

V
=
Veilr

Digital fade
=
Removing private information
100. Free Plan

Veilr Free should remain genuinely useful.

Include:

Clean photos
Metadata removal
Metadata inspector
Manual blur
Manual pixelate
Manual blackout
Crop
Basic screenshot scanning
Standard export
Limited smart detections

Example limit:

5 Smart Privacy Scans / Week

Manual tools remain usable.

101. Veilr Pro

Use a lifetime purchase.

Veilr Pro

∞ Lifetime Access

Tagline:

One purchase.

Yours forever.
102. Veilr Pro Features

Include:

Unlimited smart scans
Batch cleaner
Protect ID
Smart ID templates
PDF cleaning
Multiple-page documents
Advanced sensitive information detection
Premium watermarks
Custom watermark templates
Saved presets
Batch export
Premium compression controls
Multiple face management
Siri shortcuts
Advanced privacy workflows
103. StoreKit

Use:

StoreKit 2

Product type:

Non-Consumable

Example product identifier:

com.veilr.pro.lifetime
104. Restore Purchases

Settings must contain:

Restore Purchases

The app should automatically recognize existing StoreKit entitlements where possible.

105. No Subscription Initially

Veilr's positioning should specifically emphasize:

No Subscription

No Account

No Ads

This can become a significant marketing advantage.

106. App Store Positioning

Primary category:

Utilities

Potential secondary category:

Photo & Video
107. App Store Subtitle Ideas
Privacy Cleaner & Redactor

or:

Clean Photos Before Sharing

or:

Remove Metadata & Private Info
108. App Store Promotional Message
Share without oversharing.

Remove metadata, hide private information, protect IDs and clean documents directly on your iPhone.
109. App Store Keywords

Potential keywords:

privacy

metadata

exif

redact

blur

photo privacy

remove gps

id watermark

screenshot privacy

document cleaner

face blur

metadata remover

privacy cleaner
110. Version 1.0 Scope

Veilr 1.0 should focus on the strongest core workflow.

Include:

Foundation
SwiftUI project
Navigation
Design system
SwiftData
Settings
StoreKit
Import
Photos Picker
Camera
Files
Image Privacy
OCR
Phone detection
Email detection
Address detection
Face detection
QR/barcode detection
Metadata scan
Editing
Blur
Pixelate
Blackout
Crop
Undo
Export
Metadata sanitization
Flattened image
Compression
Save copy
Share
Security
Face ID
Temporary file cleanup
Monetization
Veilr Free
Veilr Pro Lifetime
111. Version 1.1

Add:

Protect ID
Smart ID fields
Watermarks
ID templates
Saved cleaning presets
Better recognition patterns
112. Version 1.2

Add:

PDF cleaning
Document scanner
Multi-page support
PDF findings
Secure PDF export
113. Version 1.3

Add:

Batch cleaning
Batch export
Share Extension
Siri
App Intents
Shortcuts
114. Version 2.0

Potential features:

Video privacy cleaning
Video face blur
Video metadata removal
License plate detection
Advanced document understanding
Apple Foundation Models integration
iPad support
macOS version
115. Future Video Cleaner

Workflow:

Video
↓
Scan
↓
Detect Faces
↓
Detect Metadata
↓
Optional Audio Removal
↓
Blur Sensitive Areas
↓
Compress
↓
Export
116. Future License Plate Protection

Automatically detect:

ABC 1234

Allow:

Blur Plate

Useful for:

Marketplace listings
Car photos
Social media
Accident documentation
Classified ads
117. Future ScreenCheck Integration

Potential future privacy utility:

Screenshot
↓
Analyze
↓
Detect:
- Scam indicators
- Suspicious link
- Sensitive information

This should remain separate from the core privacy workflow unless there is a strong product reason to merge it.

118. Performance Requirements

Typical photo privacy scan should feel fast.

Target:

Normal Image

Initial Analysis
≈ under several seconds on supported devices

Do not block the main thread.

Use:

async/await

Task

background processing

where appropriate.

119. Memory Requirements

Large images must be processed efficiently.

Avoid unnecessarily keeping:

Original image

Decoded image

Edited image

Export image

all simultaneously at full resolution.

Use downsampled previews while editing.

Render full resolution only during final export.

120. Preview Architecture

Use:

Downsampled Preview

for UI.

Final pipeline:

User finishes editing
↓
Load full-resolution image
↓
Apply normalized redaction coordinates
↓
Flatten
↓
Export

This dramatically reduces memory usage.

121. Redaction Coordinate System

Redaction regions must not depend on screen pixels.

Store normalized coordinates.

Example:

x: 0.21

y: 0.34

width: 0.28

height: 0.07

This allows redactions to correctly apply to:

previews
different devices
full-resolution export
zoomed views
122. Testing Requirements

Unit test:

Phone detection
Email detection
GPS metadata removal
Metadata sanitization
Coordinate transforms
Redaction rendering
Export
StoreKit entitlements
123. Privacy Tests

Create test files containing known:

GPS metadata
Camera information
Names
Email
Phone number
QR code
Faces

Run through Veilr.

After export:

Verify:

GPS = Removed

EXIF sensitive values = Removed

Original sensitive pixels = Flattened

QR = No longer readable when selected

Private text = Not recoverable visually
124. PDF Security Tests

For flattened secure PDF export:

Verify:

Original text cannot be selected underneath the redaction
Search does not reveal hidden text
Copy/paste cannot retrieve redacted values
Metadata does not contain sensitive values
125. App Review Requirements

The app must clearly explain why permissions are required.

Example Photos permission:

Veilr uses selected photos only to clean and protect them before sharing.

Camera:

Veilr uses the camera to capture photos and documents you choose to protect.

Face ID:

Use Face ID to protect access to private files inside Veilr.
126. Permission Strategy

Request permissions only when required.

Do not request:

Photos access
Camera access
Face ID

immediately during onboarding.

Request permissions contextually.

Example:

User taps:

Camera

Then request camera permission.

127. Privacy Manifest

Maintain an accurate Apple privacy manifest.

Avoid unnecessary tracking APIs.

Veilr should ideally be able to advertise:

Data Not Collected

for the core experience, assuming implementation stays consistent with that claim.

128. Core User Journey
Install Veilr
      ↓
Onboarding
      ↓
Home
      ↓
Clean Screenshot
      ↓
Select Screenshot
      ↓
Privacy Analysis
      ↓
5 Risks Found
      ↓
Review
      ↓
Clean Selected
      ↓
Flatten
      ↓
Remove Metadata
      ↓
Ready to Share
      ↓
Share Clean Copy
129. ID User Journey
Home
↓
Protect ID
↓
Choose ID
↓
Scan ID
↓
Detect Sensitive Fields
↓
Choose Fields to Hide
↓
Add Purpose Watermark
↓
Apply Protection
↓
Preview
↓
Share Clean Copy
130. PDF User Journey
Home
↓
Clean Document
↓
Import PDF
↓
Analyze Pages
↓
Display Findings
↓
Review Findings
↓
Secure Redaction
↓
Flatten
↓
Remove Metadata
↓
Generate New PDF
↓
Share
131. Share Extension Journey
User is in Photos
↓
Select Photo
↓
Share
↓
Veilr
↓
Quick Privacy Scan
↓
3 Risks
↓
Clean & Continue
↓
Veilr Generates Safe Copy
↓
Native Share Sheet
↓
User Chooses Destination
132. Competitive Differentiator

Veilr should not be marketed as only:

Metadata Remover

or:

Photo Blur App

or:

ID Watermark App

Instead:

Veilr prepares private files for safe sharing.

One product combines:

Metadata Removal
+
PII Detection
+
Face Protection
+
QR Protection
+
ID Protection
+
Document Cleaning
+
Secure Redaction
+
Compression
+
Sharing
133. Primary Marketing Message
Before you share it,
Veilr it.

Alternative:

Clean before you share.
134. Marketing Examples
Social Media
POV: You sent a photo and didn't realize it contained your exact GPS location.

Veilr removes it before you share.
Screenshot
This screenshot contains:

1 phone number
1 email
1 face
1 QR code

Veilr found them in seconds.
ID
Never send a clean copy of your ID again.

Hide what they don't need.

Add exactly why you're sharing it.
135. Long-Term Product Position

Veilr should become:

The privacy layer for sharing files on Apple devices.

The application should eventually protect:

Photos

Screenshots

IDs

PDFs

Documents

Videos

Scans

without requiring users to trust an external server with the content they are trying to protect.

136. Final Product Philosophy

Veilr should follow this principle:

Your private information should never have to leave your device just to protect it.

The ideal Veilr experience is:

Select
↓
Detect
↓
Review
↓
Clean
↓
Share

Simple enough for anyone to use.

Powerful enough to protect genuinely sensitive information.

Private by architecture rather than merely by policy.

Veilr

Clean before you share.

Offline first.

Privacy focused.

No account.

No subscription.

Processed on your iPhone.