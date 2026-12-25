import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  wifiText, escapeWifi, vcardText, mailtoText, phoneText, phoneNumber, urlText, payload,
  encode, toSvg, geometry, fileBase, describe, colourWarning, contrast,
} from '../src/lib/qr.js';

test('Wi-Fi: escapes \\ ; , : and " in name and password', () => {
  assert.equal(escapeWifi('a\\b;c,d:e"f'), 'a\\\\b\\;c\\,d\\:e\\"f');
  assert.equal(
    wifiText({ ssid: 'My;Net', password: 'p:a,s"s\\', security: 'WPA' }),
    'WIFI:T:WPA;S:My\\;Net;P:p\\:a\\,s\\"s\\\\;;',
  );
});

test('Wi-Fi: WEP, open networks and hidden networks', () => {
  assert.equal(wifiText({ ssid: 'Cafe', password: 'x', security: 'WEP' }), 'WIFI:T:WEP;S:Cafe;P:x;;');
  assert.equal(wifiText({ ssid: 'Guest', password: 'ignored', security: 'nopass' }), 'WIFI:T:nopass;S:Guest;;');
  assert.equal(wifiText({ ssid: 'Lab', password: 'pw', hidden: true }), 'WIFI:T:WPA;S:Lab;P:pw;H:true;;');
  assert.equal(wifiText({ ssid: '  ' }), '');
});

test('vCard 3.0: fields, escaping and CRLF line endings', () => {
  const v = vcardText({ first: 'Ada', last: 'Lovelace', phone: '+44 20 7946 0000', email: 'ada@example.com', org: 'Engines, Ltd; R&D', url: 'example.com' });
  assert.equal(v, [
    'BEGIN:VCARD', 'VERSION:3.0', 'N:Lovelace;Ada;;;', 'FN:Ada Lovelace', 'ORG:Engines\\, Ltd\\; R&D',
    'TEL;TYPE=CELL:+44 20 7946 0000', 'EMAIL;TYPE=INTERNET:ada@example.com', 'URL:https://example.com', 'END:VCARD',
  ].join('\r\n'));
  assert.equal(vcardText({}), '');
  assert.match(vcardText({ org: 'Acme' }), /\r\nFN:Acme\r\n/);
});

test('mailto: address, encoded subject and body', () => {
  assert.equal(mailtoText({ to: 'hi@example.com', subject: 'Hello there & welcome', body: 'Line 1\nLine 2?' }),
    'mailto:hi@example.com?subject=Hello%20there%20%26%20welcome&body=Line%201%0D%0ALine%202%3F');
  assert.equal(mailtoText({ to: 'a@x.com' }), 'mailto:a@x.com');
  assert.equal(mailtoText({ to: '' }), '');
});

test('phone and SMS', () => {
  assert.equal(phoneText({ number: '+44 (20) 7946-0000' }), 'tel:+442079460000');
  assert.equal(phoneText({ number: '07700 900123', mode: 'sms', message: 'See you at 6' }), 'SMSTO:07700900123:See you at 6');
  assert.equal(phoneText({ number: 'abc' }), '');
});

test('phone numbers as people write them never give a wrong number', () => {
  const tel = (number) => phoneText({ number });
  for (const [typed, want] of [
    ['+44 (0)20 7946 0958', '+442079460958'], ['+44(0)2079460958', '+442079460958'], ['0044 (0) 20 7946 0958', '00442079460958'], ['(+44) (0)20 7946 0958', '+442079460958'],
    ['(020) 7946 0958', '02079460958'], ['(0)20 7946 0958', '02079460958'], ['+91 98765 43210', '+919876543210'], ['+1 (800) 555-0100', '+18005550100'],
    ['*123#', '*123#'], ['*#06#', '*#06#'], ['**21*02079460958#', '**21*02079460958#'], ['030/123456', '030123456'], ['12', '12'],
  ]) { assert.equal(tel(typed), `tel:${want}`, typed); assert.equal(phoneNumber(typed).note, '', typed); }
  for (const typed of ['020 7946 0958 ext. 12', '020 7946 0958 ext 12', '020 7946 0958 Extension: 12', '020 7946 0958 extn 12', '020 7946 0958 x12', '020 7946 0958x12', '020 7946 0958, 12', '020 7946 0958;ext=12', '020 7946 0958, ext. 12', '020 7946 0958 #12']) {
    assert.equal(tel(typed), 'tel:02079460958', typed);
    assert.match(phoneNumber(typed).note, /^The extension 12 is left out/, typed);
    assert.match(vcardText({ first: 'Ada', phone: typed }), /\r\nTEL;TYPE=CELL:020 7946 0958\r\n/, typed);
  }
  for (const typed of ['1800-FLOWERS', 'Tel: 020 7946 0958', '020 7946 0958 (Asha)', '९८७६५ ४३२१०', 'ext 12']) {
    assert.equal(tel(typed), '', typed);
    assert.equal(phoneText({ number: typed, mode: 'sms', message: 'Hi' }), '', typed);
    assert.match(phoneNumber(typed).note, /digits 0 to 9/, typed);
    assert.doesNotMatch(vcardText({ first: 'Ada', phone: typed }), /TEL/, typed);
  }
  assert.match(vcardText({ first: 'Ada', phone: '+44 (0)20 7946 0958' }), /\r\nTEL;TYPE=CELL:\+44 20 7946 0958\r\n/);
  assert.deepEqual(phoneNumber(''), { text: '', note: '' });
});

test('URL: bare domains get https://, text is left alone', () => {
  assert.equal(urlText({ text: 'example.com/menu' }), 'https://example.com/menu');
  assert.equal(urlText({ text: 'http://example.com' }), 'http://example.com');
  assert.equal(urlText({ text: 'Hello world.com' }), 'Hello world.com');
  assert.equal(payload('url', { text: '  ' }), '');
});

test('SVG: a valid square with the expected module count for a known input', () => {
  // "https://example.com" is 19 bytes: version 2 at level M, so 25 x 25 modules.
  const code = encode('https://example.com', 'M');
  assert.equal(code.size, 25);
  const svg = toSvg(code, { margin: 4 });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 33 33" width="330" height="330"/);
  assert.match(svg, /data-modules="25"/);
  assert.ok(svg.endsWith('</svg>'));
  // Count dark modules drawn (square style joins runs: sum the run widths) and compare with the matrix.
  let expected = 0;
  for (let r = 0; r < 25; r++) for (let c = 0; c < 25; c++) if (code.isDark(r, c)) expected++;
  const { d } = geometry(code, { margin: 4 });
  let drawn = 0;
  for (const [, w] of d.matchAll(/M\d+ \d+h(\d+)v1h-\d+z/g)) drawn += +w;
  drawn += 3 * (7 * 7 - 5 * 5 + 3 * 3); // three finder patterns: ring plus centre
  assert.equal(drawn, expected);
});

test('SVG: margin 0, rounded style and a logo still give a square document', () => {
  const code = encode('Hello', 'H');
  const svg = toSvg(code, { margin: 0, style: 'rounded', logo: { href: 'data:image/png;base64,AAAA', width: 2, height: 1 }, fg: '#112233', bg: '#ffffff' });
  assert.match(svg, new RegExp(`viewBox="0 0 ${code.size} ${code.size}"`));
  assert.match(svg, /<image href="data:image\/png;base64,AAAA"/);
  assert.match(svg, /fill="#112233"/);
});

test('UTF-8 text encodes and too much text gives a plain error', () => {
  assert.ok(encode('Grüße, 東京 👋', 'M').size >= 21);
  assert.throws(() => encode('x'.repeat(3000), 'H'), RangeError);
});

test('file names and alt text come from the content', () => {
  assert.equal(fileBase('url', { text: 'https://www.example.com/' }), 'qr-example-com');
  assert.equal(fileBase('url', { text: 'example.com/a/b?x=1' }), 'qr-example-com-a-b');
  assert.equal(fileBase('wifi', { ssid: 'Home Network' }), 'qr-wifi-home-network');
  assert.equal(fileBase('vcard', { first: 'Zoë', last: 'Smith' }), 'qr-contact-zoe-smith');
  assert.equal(fileBase('url', { text: '東京' }), 'qr-code');
  assert.equal(describe('wifi', { ssid: 'Home' }), 'QR code that joins the Wi-Fi network "Home"');
  assert.equal(describe('url', { text: 'example.com' }), 'QR code that opens https://example.com');
});

test('colour warnings: low contrast and inverted codes', () => {
  assert.equal(colourWarning('#000000', '#ffffff'), null);
  assert.match(colourWarning('#ffffff', '#000000'), /inverted/);
  assert.match(colourWarning('#999999', '#bbbbbb'), /Low contrast/);
  assert.ok(contrast('#000', '#fff') > 20);
});
