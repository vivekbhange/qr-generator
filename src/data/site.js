// Site facts and the text for each page. The generator is the same on every tool page;
// `type` decides which kind of code it opens on.

export const SITE = {
  name: 'QR Code Generator',
  origin: 'https://qr.vivekbhange.tech',
  repo: 'https://github.com/vivekbhange/qr-generator',
  author: 'Vivek Bhange',
  authorUrl: 'https://vivekbhange.tech',
  hub: 'https://vivekbhange.tech/tools/',
  pdfTools: 'https://pdf.vivekbhange.tech',
  updated: '2026-12-09',
};

const EXPIRE = {
  q: 'Do these QR codes expire?',
  a: 'No. The code holds your link, network details or contact card directly, so it does not depend on this site or any server. It works for as long as the thing it points to exists. Many "free" generators put their own short link inside the code and switch it off later unless you pay; this one never does that.',
};
const PRIVATE = {
  q: 'Is anything uploaded or tracked?',
  a: 'No. The code is made by your browser, on your device. What you type, your Wi-Fi password and any logo you add are never sent anywhere, and there is no scan tracking because there is no redirect to count scans.',
};
const FREE = { q: 'Is it free? Can I use the codes commercially?', a: 'Yes to both. No sign-up, no ads, no limits and no watermark. Use the codes anywhere, including on products and printed material. The generator is open source under the MIT licence.' };
const PRINT = {
  q: 'Which format and size should I use for print?',
  a: 'SVG for print: it is a vector file, so it stays sharp at any size. For a PNG, choose 1024 or 2048 pixels. Keep the quiet zone (margin) at 4 modules, print the code at least 2 cm (about 0.8 inches) wide, and test it with a phone before printing many copies.',
};
const COLOURS = {
  q: 'Can I change the colours or add a logo?',
  a: 'Yes. Pick any code and background colours; you will see a warning if they may not scan. Phones read dark codes on light backgrounds best. A logo is placed in the middle and the error correction switches to H (high), so the code can still be read with part of it covered.',
};

export const TOOL_PAGES = [
  {
    slug: '', type: 'url',
    title: 'Free QR Code Generator, No Expiry, No Sign-up',
    description: 'Make QR codes for links, text, Wi-Fi, contact cards, email, phone and SMS. Codes never expire and have no tracking redirect. Download PNG or SVG. Free and private.',
    h1: 'QR code generator',
    sub: 'Make a QR code for a link, Wi-Fi network, contact card, email, phone number or text. It never expires.',
    lede: 'Choose what the code should do, fill in the details and download it as PNG or SVG. The code holds your content directly, so it keeps working without this site and nobody tracks who scans it. Everything happens in your browser.',
    steps: [
      'Choose a type: link or text, Wi-Fi, contact, email or phone and SMS.',
      'Fill in the details. The preview updates as you type; open "What\'s inside" to see the exact text in the code.',
      'Pick colours, a logo or rounded modules if you like, then download PNG or SVG, or copy the image.',
    ],
    faq: [EXPIRE, PRIVATE, FREE, PRINT, COLOURS],
  },
  {
    slug: 'wifi-qr-code', type: 'wifi', name: 'Wi-Fi QR code',
    title: 'Wi-Fi QR Code Generator: Free, Private',
    description: 'Make a QR code that joins your Wi-Fi network with one scan. WPA, WEP, open and hidden networks. Your password stays in your browser. Free, no sign-up.',
    h1: 'Wi-Fi QR code generator',
    sub: 'Guests scan the code and join your network. No typing the password.',
    lede: 'Enter your network name and password to make a code that joins the network when scanned with a phone camera. The password never leaves your browser. Print the code and put it on the fridge, the reception desk or the meeting room wall.',
    steps: [
      'Enter the network name (SSID) exactly as it appears, including capitals and spaces.',
      'Choose the security type (WPA/WPA2/WPA3 for almost every home and office network) and enter the password.',
      'Download the code or print it. Scan it with a phone camera to test before you put it up.',
    ],
    faq: [
      { q: 'Which phones can join Wi-Fi from a QR code?', a: 'iPhones (iOS 11 and later) and Android phones (Android 10 and later) can join from the built-in camera app. Older Android phones may need Google Lens or a QR scanner app.' },
      { q: 'Is my Wi-Fi password safe?', a: 'It is never sent anywhere: the code is made in your browser. But anyone who can see the code can join the network and read the password from it, so only put it where you would happily write the password down. For visitors, a separate guest network is a good idea.' },
      { q: 'Which security type should I choose?', a: 'WPA/WPA2/WPA3 for nearly all networks. Choose WEP only for very old routers that still use it, and "None" for open networks without a password. Tick "Hidden network" if your network does not broadcast its name.' },
      { q: 'My network name has a semicolon or colon in it. Will it work?', a: 'Yes. The special characters \\ ; , : and " are escaped the way the Wi-Fi QR format requires. Open "What\'s inside" to see the exact text.' },
      { q: 'If I change my Wi-Fi password, does the code update?', a: 'No. The password is inside the code itself, so make a new code after changing it. That is also why the code never expires or stops working on its own.' },
    ],
  },
  {
    slug: 'vcard-qr-code', type: 'vcard', name: 'vCard QR code',
    title: 'vCard QR Code Generator for Contact Cards, Free',
    description: 'Make a QR code that saves your name, phone, email, company and website to a phone\'s contacts. vCard 3.0, no expiry, no sign-up. Made in your browser.',
    h1: 'vCard QR code generator',
    sub: 'Put your contact details in a QR code. One scan saves them to a phone.',
    lede: 'Fill in your name, phone, email, company and website to make a contact card (vCard) QR code. When someone scans it, their phone offers to save you as a contact. Good for business cards, name badges, email signatures and stands.',
    steps: [
      'Enter your name and the details you want to share. Leave any field empty to skip it.',
      'Check the preview. More details make a denser code, so keep it to what people need.',
      'Download SVG for business cards and print, or PNG for screens and email signatures.',
    ],
    faq: [
      { q: 'What happens when someone scans it?', a: 'The phone camera shows the contact and offers to add it to Contacts. iPhones and Android phones both support vCard codes without an extra app.' },
      { q: 'Which vCard version is used?', a: 'vCard 3.0, which every current phone reads. Commas, semicolons and backslashes in your details are escaped as the standard requires. Open "What\'s inside" to see the card.' },
      { q: 'Can I update the details later?', a: 'No. The details are stored inside the code, so a new phone number needs a new code. In return the code works for ever, with no account or subscription behind it.' },
      PRINT, PRIVATE,
    ],
  },
  {
    slug: 'url-qr-code', type: 'url', name: 'URL QR code',
    title: 'URL QR Code Generator: Free, Never Expires',
    description: 'Turn any link into a QR code that opens it directly: no tracking redirect, no expiry, no sign-up. Download PNG or SVG with your colours and logo.',
    h1: 'URL QR code generator',
    sub: 'Turn a link into a QR code that opens it directly. No redirect, no expiry.',
    lede: 'Paste a web address to get a QR code that opens it when scanned. The code holds your link as it is, not a short link through someone else\'s server, so it keeps working and nobody counts the scans.',
    steps: [
      'Paste the web address. If you leave out https://, it is added for you.',
      'Choose a size and colours, and add your logo if you like.',
      'Download PNG or SVG and scan it with a phone to check it opens the right page.',
    ],
    faq: [
      EXPIRE,
      { q: 'Can I change where the code points after printing it?', a: 'No, and that is deliberate. Changing the link later needs a redirect service in the middle, which can track scans, show ads or stop working. If you need to change it later, point the code at a page on your own site and change that page instead.' },
      { q: 'Why does a long link make a denser code?', a: 'Every character has to fit in the code, so longer links need more modules (the small squares). Denser codes need to be printed larger. Shorter links, without tracking parameters, give cleaner codes.' },
      PRIVATE, COLOURS,
    ],
  },
];
