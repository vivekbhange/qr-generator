# QR Code Generator

**A free QR code generator that runs entirely in your browser.**
Links, text, Wi-Fi, contact cards, email, phone and SMS. The code holds your content directly, so it never expires and nobody tracks who scans it. No sign-up, and nothing is uploaded.

**Live:** https://qr.vivekbhange.tech

## What it does

- **Content types:** link or text, Wi-Fi (WPA/WPA2/WPA3, WEP, open, hidden networks), contact card (vCard 3.0: name, phone, email, organisation, job title, website), email (`mailto:` with subject and message), phone call (`tel:`) and text message (`SMSTO:`).
- **Live preview** as you type, with a **What's inside** box that shows the exact text stored in the code.
- **No redirect, no expiry.** Many free generators put their own short link in the code so they can count scans and switch it off later. This one encodes your link, network or card directly.
- **Options:** error correction (L, M, Q, H; default M), margin (quiet zone), code and background colours with a warning when they may not scan (low contrast, or a light code on a dark background), square or rounded modules, and a logo in the middle. Adding a logo switches error correction to H, and says so.
- **Downloads:** PNG at 256, 512, 1024 or 2048 px, SVG for print, or copy the code to the clipboard as an image. File names come from the content, for example `qr-example-com.png` or `qr-wifi-home-network.svg`.
- **Accessible:** labelled fields, keyboard-usable tabs (arrow keys, Home, End), status messages announced to screen readers, and alt text on the code that says what it does.

Pages: [generator](https://qr.vivekbhange.tech/), [Wi-Fi QR code](https://qr.vivekbhange.tech/wifi-qr-code/), [vCard QR code](https://qr.vivekbhange.tech/vcard-qr-code/) and [URL QR code](https://qr.vivekbhange.tech/url-qr-code/).

## Privacy

- Codes are made in the browser. What you type, Wi-Fi passwords and logos never leave the device.
- The site is fully static: no server code, no database, no cookies, no analytics.
- `public/_headers` sends a **Content-Security-Policy** that allows scripts, styles, fonts and images only from this site (plus `data:` and `blob:` images for the preview and your logo) and connections only to this site. Nothing is fetched while you use the generator.

## Run it locally

Requires Node 22.23.4 or newer (see `.nvmrc`).

```sh
npm install
npm run dev      # http://localhost:4390
npm test         # encoded text for each type, SVG output, file names, colour checks
npm run build    # static site in dist/
npm run og       # redraws public/og.png (uses sharp, a dev dependency)
```

## Project layout

| File | Job |
|---|---|
| `src/lib/qr.js` | The core, with no DOM: builds the text for each type (Wi-Fi and vCard escaping, mailto encoding), encodes it with qrcode-generator (as UTF-8), and draws the modules as SVG path data. The same path is used for the SVG and, through `Path2D`, for the PNG. Also alt text, file names and the contrast check. |
| `src/scripts/generator.js` | The page: tabs, live preview, logo loading, PNG and SVG downloads, copy as image, and status messages. |
| `src/components/Generator.astro` | The generator's markup: one form per type, the look options and the preview. |
| `src/components/ToolPage.astro` | A tool page: generator first, then heading, steps and questions, with FAQPage JSON-LD. |
| `src/data/site.js` | Site facts and the text for each page. |
| `scripts/make-og.mjs` | Draws the social sharing image. |
| `tests/qr.test.js` | Node tests for the encoded text and the SVG output. |

## Deploy

Static site, deployed as a Cloudflare Worker with static assets (`wrangler.jsonc`, no Worker script): build command `npm run build`, then `npx wrangler deploy`. Set `NODE_VERSION=22.23.4`.

## Roadmap

- More types: calendar event, location, plain vCard notes
- Batch codes from a CSV file
- A scanner page that reads codes with the camera, on the device

## Author

Built by [Vivek Bhange](https://vivekbhange.tech), Full-Stack AI Engineer.
See this project on my portfolio: https://vivekbhange.tech/projects/qr-generator/
More open-source skill packs: https://vivekbhange.tech/projects/

## License

MIT. Built on qrcode-generator by Kazuhiko Arase (MIT) and Astro (MIT). The display font is Bricolage Grotesque (SIL Open Font License 1.1).
