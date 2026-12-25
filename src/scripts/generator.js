// The generator page: reads the form, draws the code as you type, and handles downloads and copying.
// Nothing here makes a network request; the logo is read from the device with FileReader.
import { payload, phoneNumber, encode, toSvg, geometry, logoBox, describe, fileBase, colourWarning } from '../lib/qr.js';

const root = document.querySelector('[data-gen]');
if (root) init(root);

function init(root) {
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const tabs = $$('[role="tab"]');
  const img = $('[data-qr]');
  const empty = $('[data-empty]');
  const preview = $('[data-preview]');
  const inside = $('[data-inside]');
  const stats = $('[data-stats]');
  const status = $('[data-status]');
  const warn = $('[data-colour-warn]');
  const eccSel = $('#opt-ecc');
  const eccNote = $('[data-ecc-note]');
  const ECC_HINT = eccNote.textContent;

  let type = root.dataset.type || 'url';
  let logo = null;            // { href, width, height, img, name }
  let levelBeforeLogo = null; // restored when the logo is removed
  let current = null;         // last good render: { text, code, opts, svg }
  let frame = 0;

  // ---------- reading the form ----------
  function fields() {
    const panel = $(`[data-panel="${type}"]`);
    const out = {};
    for (const el of panel.querySelectorAll('[name]')) {
      if (el.type === 'radio') { if (el.checked) out[el.name] = el.value; }
      else if (el.type === 'checkbox') out[el.name] = el.checked;
      else out[el.name] = el.value;
    }
    return out;
  }
  function opts() {
    const margin = Math.max(0, Math.min(10, parseInt($('#opt-margin').value, 10)));
    return {
      level: eccSel.value,
      margin: Number.isFinite(margin) ? margin : 4,
      style: $('[data-opt="style"]:checked')?.value || 'square',
      fg: $('#opt-fg').value,
      bg: $('#opt-bg').value,
      png: parseInt($('#opt-size').value, 10) || 1024,
    };
  }

  // ---------- drawing ----------
  function render() {
    frame = 0;
    const f = fields();
    const o = opts();
    const text = payload(type, f);
    inside.textContent = text || '(empty)';

    const w = colourWarning(o.fg, o.bg);
    warn.hidden = !w;
    warn.textContent = w || '';

    const phoneNote = $(`[data-panel="${type}"] [data-phone-note]`);
    if (phoneNote) {
      const { note } = phoneNumber(f[phoneNote.dataset.phoneNote]);
      phoneNote.hidden = !note;
      phoneNote.textContent = note;
    }

    eccNote.textContent = logo
      ? (o.level === 'H' ? 'Set to H (high) because the logo covers part of the code.' : 'A logo covers part of the code: H (high) is recommended so it still scans.')
      : ECC_HINT;

    if (!text) {
      // A faded sample instead of an empty box: shows what the tool makes before anything is typed.
      current = null;
      const sample = toSvg(encode('https://example.com', o.level), { ...o, logo });
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sample)}`;
      img.alt = '';
      img.hidden = false;
      preview.classList.add('is-sample');
      empty.hidden = false;
      empty.textContent = 'Sample. Type above to make yours.';
      stats.textContent = '';
      return;
    }
    preview.classList.remove('is-sample');
    let code;
    try { code = encode(text, o.level); } catch (e) {
      current = null;
      img.hidden = true;
      preview.classList.remove('is-sample');
      empty.hidden = false;
      empty.textContent = `${e.message} Shorten it, or choose a lower error correction level.`;
      stats.textContent = `${new TextEncoder().encode(text).length} bytes.`;
      return;
    }
    const svg = toSvg(code, { ...o, logo });
    current = { text, code, opts: o, svg, fields: f, type };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    img.alt = describe(type, f);
    img.hidden = false;
    empty.hidden = true;
    const bytes = new TextEncoder().encode(text).length;
    stats.textContent = `${bytes} ${bytes === 1 ? 'byte' : 'bytes'}. Version ${code.version}, ${code.size} × ${code.size} modules, error correction ${o.level}.`;
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };

  // ---------- tabs (WAI-ARIA tabs, selection follows focus) ----------
  function select(id, focus) {
    type = id;
    root.dataset.type = id;
    for (const t of tabs) {
      const on = t.dataset.tab === id;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      if (on) {
        if (focus) t.focus();
        t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
    for (const p of $$('[data-panel]')) p.hidden = p.dataset.panel !== id;
    render();
  }
  for (const t of tabs) t.addEventListener('click', () => select(t.dataset.tab, false));
  $('[role="tablist"]').addEventListener('keydown', (e) => {
    const i = tabs.findIndex((t) => t.dataset.tab === type);
    let next = null;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    select(tabs[next].dataset.tab, true);
  });

  // ---------- live updates ----------
  root.addEventListener('input', schedule);
  root.addEventListener('change', schedule);

  $('[data-show-password]').addEventListener('change', (e) => { $('#wifi-password').type = e.target.checked ? 'text' : 'password'; });
  const smsOnly = $('[data-sms-only]');
  for (const r of $$('input[name="mode"]')) r.addEventListener('change', () => { smsOnly.hidden = !$('input[name="mode"][value="sms"]').checked; });
  $('#wifi-security').addEventListener('change', (e) => { $('#wifi-password').disabled = e.target.value === 'nopass'; });

  $('[data-act="reset-colours"]').addEventListener('click', () => {
    $('#opt-fg').value = '#000000';
    $('#opt-bg').value = '#ffffff';
    render();
    say('Colours reset to black on white.');
  });

  // ---------- logo ----------
  const logoInput = $('#opt-logo');
  const removeLogo = $('[data-act="remove-logo"]');
  const logoName = $('[data-logo-name]');
  logoInput.addEventListener('change', () => {
    const file = logoInput.files && logoInput.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) { say('That file is not an image.'); return; }
    if (file.size > 5 * 1024 * 1024) { say('That image is over 5 MB. Choose a smaller logo.'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const im = new Image();
      im.onload = () => {
        logo = { href: reader.result, width: im.naturalWidth || 1, height: im.naturalHeight || 1, img: im, name: file.name };
        if (levelBeforeLogo === null) levelBeforeLogo = eccSel.value;
        eccSel.value = 'H';
        removeLogo.hidden = false;
        logoName.textContent = file.name;
        render();
        say('Logo added. Error correction switched to H (high) so the code still scans.');
      };
      im.onerror = () => say('That image could not be read.');
      im.src = reader.result;
    };
    reader.onerror = () => say('That image could not be read.');
    reader.readAsDataURL(file);
    logoInput.value = '';
  });
  removeLogo.addEventListener('click', () => {
    logo = null;
    if (levelBeforeLogo) eccSel.value = levelBeforeLogo;
    levelBeforeLogo = null;
    removeLogo.hidden = true;
    logoName.textContent = '';
    logoInput.focus();
    render();
    say(`Logo removed. Error correction back to ${eccSel.value}.`);
  });

  // ---------- output ----------
  let sayTimer = 0;
  function say(msg) {
    clearTimeout(sayTimer);
    status.textContent = '';
    requestAnimationFrame(() => { status.textContent = msg; });
    sayTimer = setTimeout(() => { status.textContent = ''; }, 6000);
  }

  function pngBlob(c) {
    const px = c.opts.png;
    const g = geometry(c.code, { margin: c.opts.margin, style: c.opts.style, logo: !!logo });
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = px;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = c.opts.bg;
    ctx.fillRect(0, 0, px, px);
    ctx.save();
    ctx.scale(px / g.dim, px / g.dim);
    ctx.fillStyle = c.opts.fg;
    ctx.fill(new Path2D(g.d), 'evenodd');
    ctx.restore();
    if (logo) {
      const b = logoBox(c.code.size, g.margin);
      const unit = px / g.dim;
      const ratio = logo.width / logo.height;
      const w = (ratio >= 1 ? b.side : b.side * ratio) * unit;
      const h = (ratio >= 1 ? b.side / ratio : b.side) * unit;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(logo.img, b.x * unit + (b.side * unit - w) / 2, b.y * unit + (b.side * unit - h) / 2, w, h);
    }
    return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG failed'))), 'image/png'));
  }

  function save(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  function ready() {
    if (frame) { cancelAnimationFrame(frame); render(); }
    if (!current) { say('Fill in the details first, then download.'); return null; }
    return current;
  }

  $('[data-act="png"]').addEventListener('click', async () => {
    const c = ready(); if (!c) return;
    try {
      const name = `${fileBase(c.type, c.fields)}.png`;
      save(await pngBlob(c), name);
      say(`Downloaded ${name} (${c.opts.png} × ${c.opts.png} px).`);
    } catch { say('Could not make the PNG. Try the SVG download instead.'); }
  });
  $('[data-act="svg"]').addEventListener('click', () => {
    const c = ready(); if (!c) return;
    const name = `${fileBase(c.type, c.fields)}.svg`;
    save(new Blob([c.svg], { type: 'image/svg+xml' }), name);
    say(`Downloaded ${name}.`);
  });
  $('[data-act="copy"]').addEventListener('click', async () => {
    const c = ready(); if (!c) return;
    if (!window.ClipboardItem || !navigator.clipboard?.write) { say('This browser cannot copy images. Use Download PNG instead.'); return; }
    try {
      // Pass the PNG as a promise so Safari still treats the copy as part of this click.
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob(c) })]);
      say('Copied the QR code as a PNG image. Paste it where you need it.');
    } catch { say('Copy failed. Your browser may have blocked it; use Download PNG instead.'); }
  });

  // First draw (and pick up values the browser restored, such as after going back).
  smsOnly.hidden = !$('input[name="mode"][value="sms"]').checked;
  render();
}
