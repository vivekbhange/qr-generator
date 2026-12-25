// QR code core: builds the text a code holds for each content type, encodes it with qrcode-generator,
// and draws the modules as one SVG path. The same path data is used for the on-screen SVG, the SVG
// download and the PNG (canvas Path2D accepts SVG path data), so every output looks the same.
// No DOM here, so it runs in Node for the tests.
import qrcode from 'qrcode-generator';

// The library's default turns each character into one byte (Latin-1 only). Use UTF-8 so accents,
// non-Latin scripts and emoji survive; every modern scanner reads byte-mode data as UTF-8.
qrcode.stringToBytes = (s) => Array.from(new TextEncoder().encode(s));

export const TYPES = ['url', 'wifi', 'vcard', 'email', 'phone'];
export const LEVELS = ['L', 'M', 'Q', 'H'];

const clean = (v) => String(v ?? '').trim();

// ---------- what goes inside the code ----------

// A bare domain such as "example.com/menu" gets https:// so phones open it as a link.
const BARE_DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}(?::\d{1,5})?(?:[/?#]\S*)?$/i;
export function urlText({ text } = {}) {
  const t = String(text ?? '').trim();
  if (!t) return '';
  if (!/\s/.test(t) && !/^[a-z][a-z0-9+.-]*:/i.test(t) && BARE_DOMAIN.test(t)) return `https://${t}`;
  return t;
}

// Wi-Fi: WIFI:T:WPA;S:name;P:password;H:true;; Special characters \ ; , : " are escaped with a backslash.
export const escapeWifi = (s) => String(s ?? '').replace(/([\\;,:"])/g, '\\$1');
export function wifiText({ ssid, password, security = 'WPA', hidden = false } = {}) {
  const name = String(ssid ?? '');
  if (!name.trim()) return '';
  const T = security === 'WEP' ? 'WEP' : security === 'nopass' ? 'nopass' : 'WPA';
  let out = `WIFI:T:${T};S:${escapeWifi(name)};`;
  if (T !== 'nopass' && password) out += `P:${escapeWifi(password)};`;
  if (hidden) out += 'H:true;';
  return out + ';';
}

// A phone number as people write it → { text, note }. text is safe to put in a code, note says what was changed or
// is wrong. A printed code cannot be corrected, so a number that is not clear gives no code instead of a wrong one.
const EXTENSION = /^(.*\d\)?)[\s,;.]*(?:(?:ext(?:ensio)?n?|x)[\s.:=]*|[,;]\s*|\s#\s*)(\d{1,7})$/i;
export function phoneNumber(input) {
  let text = clean(input), note = '';
  const ext = text.match(EXTENSION);
  if (ext) {
    text = ext[1];
    note = `The extension ${ext[2]} is left out, because not every phone can dial one from a code.`;
  }
  // "+44 (0)20 …": the 0 is only for callers inside the country, so it goes when the country code is there.
  if (/^[^\d+]*(?:\+|00)/.test(text)) text = text.replace(/\s*\(\s*0\s*\)\s*/, ' ');
  const odd = text.match(/[\p{L}\p{N}]+/gu)?.find((w) => /[^0-9]/.test(w));
  if (odd) return { text: '', note: `Type the phone number with the digits 0 to 9 only. "${short(odd, 20)}" cannot be dialled.` };
  return { text: text.replace(/[^\d+*#()\s.-]/g, '').trim(), note };
}

// vCard 3.0 (RFC 2426). Text values escape \ , ; and new lines. Lines end with CRLF as the standard says.
export const escapeVcard = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r\n|\r|\n/g, '\\n');
export function vcardText({ first, last, phone, email, org, title, url } = {}) {
  const f = clean(first), l = clean(last);
  const fields = { phone: phoneNumber(phone).text, email: clean(email), org: clean(org), title: clean(title), url: clean(url) };
  if (!f && !l && !Object.values(fields).some(Boolean)) return '';
  const fn = [f, l].filter(Boolean).join(' ') || fields.org || fields.email || fields.phone || 'Contact';
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${escapeVcard(l)};${escapeVcard(f)};;;`, `FN:${escapeVcard(fn)}`];
  if (fields.org) lines.push(`ORG:${escapeVcard(fields.org)}`);
  if (fields.title) lines.push(`TITLE:${escapeVcard(fields.title)}`);
  if (fields.phone) lines.push(`TEL;TYPE=CELL:${fields.phone}`);
  if (fields.email) lines.push(`EMAIL;TYPE=INTERNET:${escapeVcard(fields.email)}`);
  if (fields.url) lines.push(`URL:${escapeVcard(urlText({ text: fields.url }))}`);
  lines.push('END:VCARD');
  return lines.join('\r\n');
}

// mailto: address in the path, subject and body as encoded query parameters (RFC 6068).
export function mailtoText({ to, subject, body } = {}) {
  const addr = clean(to), sub = String(subject ?? ''), bod = String(body ?? '');
  if (!addr && !sub.trim() && !bod.trim()) return '';
  const q = [];
  if (sub) q.push(`subject=${encodeURIComponent(sub)}`);
  if (bod) q.push(`body=${encodeURIComponent(bod.replace(/\r?\n/g, '\r\n'))}`);
  return `mailto:${addr.split(',').map((a) => encodeURIComponent(a.trim()).replace(/%40/g, '@')).filter(Boolean).join(',')}${q.length ? '?' + q.join('&') : ''}`;
}

// Phone: tel:+441234567890. SMS: SMSTO:number:message, which both iPhone and Android cameras understand.
export const dialable = (n) => phoneNumber(n).text.replace(/[^\d+*#]/g, '').replace(/(?!^)\+/g, '');
export function phoneText({ number, mode = 'call', message } = {}) {
  const n = dialable(number);
  if (!n) return '';
  if (mode === 'sms') return `SMSTO:${n}:${String(message ?? '')}`;
  return `tel:${n}`;
}

const BUILDERS = { url: urlText, wifi: wifiText, vcard: vcardText, email: mailtoText, phone: phoneText };
export function payload(type, fields) {
  const build = BUILDERS[type];
  if (!build) throw new Error(`Unknown type: ${type}`);
  return build(fields || {});
}

// ---------- describing it (alt text, file names) ----------

const short = (s, n = 60) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
export function describe(type, fields = {}) {
  switch (type) {
    case 'url': { const t = urlText(fields); return /^https?:\/\//i.test(t) ? `QR code that opens ${short(t)}` : `QR code containing the text "${short(t)}"`; }
    case 'wifi': return `QR code that joins the Wi-Fi network "${short(String(fields.ssid ?? ''))}"`;
    case 'vcard': return `QR code with a contact card for ${short([clean(fields.first), clean(fields.last)].filter(Boolean).join(' ') || clean(fields.org) || clean(fields.email) || 'a contact')}`;
    case 'email': return `QR code that starts an email${clean(fields.to) ? ` to ${short(clean(fields.to))}` : ''}`;
    case 'phone': return fields.mode === 'sms' ? `QR code that starts a text message to ${dialable(fields.number)}` : `QR code that calls ${dialable(fields.number)}`;
    default: return 'QR code';
  }
}

export const slugify = (s, max = 40) => String(s ?? '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max).replace(/-+$/g, '');

// qr-example-com, qr-wifi-home-network, qr-contact-ada-lovelace, …
export function fileBase(type, fields = {}) {
  let part = '';
  if (type === 'url') {
    const t = urlText(fields);
    const m = t.match(/^https?:\/\/(?:www\.)?([^?#]*)/i);
    part = m ? m[1].replace(/\/+$/, '') : t;
  } else if (type === 'wifi') part = `wifi-${fields.ssid ?? ''}`;
  else if (type === 'vcard') part = `contact-${[clean(fields.first), clean(fields.last)].filter(Boolean).join(' ') || clean(fields.org)}`;
  else if (type === 'email') part = `email-${clean(fields.to).split('@')[0]}`;
  else if (type === 'phone') part = `${fields.mode === 'sms' ? 'sms' : 'phone'}-${dialable(fields.number)}`;
  const slug = slugify(part);
  return slug ? `qr-${slug}` : 'qr-code';
}

// ---------- encoding ----------

// Returns { size, isDark(row, col) }. Throws a RangeError with a plain message when the text is too long.
export function encode(text, level = 'M') {
  if (!LEVELS.includes(level)) level = 'M';
  const qr = qrcode(0, level);
  qr.addData(String(text), 'Byte');
  try { qr.make(); } catch (e) {
    throw new RangeError('Too much content for one QR code at this error correction level.');
  }
  const size = qr.getModuleCount();
  return { size, isDark: (r, c) => qr.isDark(r, c), version: (size - 17) / 4 };
}

// ---------- drawing ----------

const n = (v) => +v.toFixed(3);
function rrect(x, y, w, h, r) {
  if (!r) return `M${x} ${y}h${w}v${h}h${-w}z`;
  return `M${n(x + r)} ${y}h${n(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n(-(w - 2 * r))}a${r} ${r} 0 0 1 ${-r} ${-r}v${n(-(h - 2 * r))}a${r} ${r} 0 0 1 ${r} ${-r}z`;
}

// A rectangle with its own radius at each corner (top-left, top-right, bottom-right, bottom-left).
function cornerRect(x, y, w, h, tl, tr, br, bl) {
  let p = `M${n(x + tl)} ${y}h${n(w - tl - tr)}`;
  if (tr) p += `a${tr} ${tr} 0 0 1 ${tr} ${tr}`;
  p += `v${n(h - tr - br)}`;
  if (br) p += `a${br} ${br} 0 0 1 ${-br} ${br}`;
  p += `h${n(-(w - br - bl))}`;
  if (bl) p += `a${bl} ${bl} 0 0 1 ${-bl} ${-bl}`;
  p += `v${n(-(h - bl - tl))}`;
  if (tl) p += `a${tl} ${tl} 0 0 1 ${tl} ${-tl}`;
  return p + 'z';
}

// The logo box, in modules, centred. About a fifth of the code's width, at most 9 modules either way
// plus a one-module pad, so with error correction H the code still has plenty to spare.
export function logoBox(size, margin) {
  const side = Math.max(5, Math.round(size * 0.2) | 1);
  const start = margin + (size - side) / 2;
  return { x: start, y: start, side };
}

// Builds the drawing. Coordinates are in modules; the code sits at (margin, margin).
// Returns { dim, d } where d is SVG path data for every dark module (fill-rule evenodd).
export function geometry(code, { margin = 4, style = 'square', logo = false } = {}) {
  const { size, isDark } = code;
  const m = Math.max(0, Math.min(20, Math.round(margin)));
  const dim = size + 2 * m;
  const rounded = style === 'rounded';
  const parts = [];
  const finder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
  let hole = null;
  if (logo) {
    const b = logoBox(size, m);
    hole = { x0: b.x - m - 1, y0: b.y - m - 1, x1: b.x - m + b.side + 1, y1: b.y - m + b.side + 1 };
  }
  const inHole = (r, c) => hole && c + 1 > hole.x0 && c < hole.x1 && r + 1 > hole.y0 && r < hole.y1;

  const on = (r, c) => r >= 0 && c >= 0 && r < size && c < size && isDark(r, c) && !inHole(r, c);
  for (let r = 0; r < size; r++) {
    // Join each horizontal run of dark modules into one rectangle: smaller files, no hairline gaps.
    let c = 0;
    while (c < size) {
      if (on(r, c) && !finder(r, c)) {
        let e = c;
        while (e + 1 < size && on(r, e + 1) && !finder(r, e + 1)) e++;
        const w = e - c + 1;
        if (rounded) {
          // Rounded style: the run keeps its full area and only rounds the outer corners that touch
          // nothing above or below, so scanners still see solid modules.
          const R = 0.45;
          parts.push(cornerRect(c + m, r + m, w, 1, on(r - 1, c) ? 0 : R, on(r - 1, e) ? 0 : R, on(r + 1, e) ? 0 : R, on(r + 1, c) ? 0 : R));
        } else parts.push(`M${c + m} ${r + m}h${w}v1h${-w}z`);
        c = e + 1;
      } else c++;
    }
  }
  // Finder patterns: a 7x7 ring and a 3x3 centre, drawn whole so they stay crisp in either style.
  for (const [r, c] of [[0, 0], [0, size - 7], [size - 7, 0]]) {
    const x = c + m, y = r + m;
    parts.push(rrect(x, y, 7, 7, rounded ? 2 : 0), rrect(x + 1, y + 1, 5, 5, rounded ? 1.4 : 0), rrect(x + 2, y + 2, 3, 3, rounded ? 0.9 : 0));
  }
  return { dim, d: parts.join(''), size, margin: m };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Complete SVG document. `logo` is { href (data: URL), width, height } or null.
export function toSvg(code, { margin = 4, style = 'square', fg = '#000000', bg = '#ffffff', logo = null, title = '' } = {}) {
  const g = geometry(code, { margin, style, logo: !!logo });
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g.dim} ${g.dim}" width="${g.dim * 10}" height="${g.dim * 10}" shape-rendering="${style === 'rounded' ? 'auto' : 'crispEdges'}" data-modules="${code.size}">`];
  if (title) out.push(`<title>${esc(title)}</title>`);
  out.push(`<rect width="${g.dim}" height="${g.dim}" fill="${esc(bg)}"/>`);
  out.push(`<path fill="${esc(fg)}" fill-rule="evenodd" d="${g.d}"/>`);
  if (logo) {
    const b = logoBox(code.size, g.margin);
    const ratio = logo.width && logo.height ? logo.width / logo.height : 1;
    const w = ratio >= 1 ? b.side : b.side * ratio, h = ratio >= 1 ? b.side / ratio : b.side;
    out.push(`<image href="${esc(logo.href)}" x="${n(b.x + (b.side - w) / 2)}" y="${n(b.y + (b.side - h) / 2)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="xMidYMid meet"/>`);
  }
  out.push('</svg>');
  return out.join('');
}

// ---------- colour checks ----------

function rgb(hex) {
  const h = String(hex).replace('#', '');
  const full = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
  const v = parseInt(full, 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
export function luminance(hex) {
  const [r, g, b] = rgb(hex).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
// Returns null when the colours are fine, or a short warning.
export function colourWarning(fg, bg) {
  const ratio = contrast(fg, bg);
  if (luminance(fg) > luminance(bg)) return `Light code on a dark background (inverted). Many scanners and older phones cannot read inverted codes. Use a dark code on a light background.`;
  if (ratio < 4) return `Low contrast (${ratio.toFixed(1)}:1). The code may not scan. Aim for at least 4:1, ideally a dark colour on white.`;
  return null;
}
