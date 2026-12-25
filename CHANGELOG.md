# Changelog

## Unreleased

- Fixed: phone numbers written as `+44 (0)20 …`, with an extension or with letters gave a code with a wrong number, in phone and SMS codes and on contact cards. The `(0)` is now dropped after a country code, an extension is left out with a note, and letters show a message instead of a code (#1).

## 0.1.0 (2026-12-09)

First release at https://qr.vivekbhange.tech.

- QR codes for links and text, Wi-Fi networks (WPA, WEP, open, hidden), contact cards (vCard 3.0), email (mailto with subject and message), phone calls and SMS.
- Codes hold the content directly: no tracking redirect, no expiry, no sign-up.
- Live preview as you type, and a "What's inside" box showing the exact text in the code.
- Options: error correction L, M, Q or H; margin (quiet zone); code and background colours with a warning for low-contrast or inverted colours; square or rounded modules; a centre logo from a local image, which switches error correction to H.
- Download PNG (256 to 2048 px) or SVG, or copy the code as an image. File names come from the content, for example `qr-example-com.png`.
- Pages: generator, Wi-Fi QR code, vCard QR code, URL QR code, and privacy.
- Fully static: no server code, no storage, and the page makes no network requests while you use it.
