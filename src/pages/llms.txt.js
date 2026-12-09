// /llms.txt: a plain summary for AI search and answer engines.
import { SITE, TOOL_PAGES } from '../data/site.js';

export function GET() {
  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.name} (${SITE.origin}) is a free, open-source QR code generator that runs entirely in the browser. It makes codes for links and text, Wi-Fi networks (WPA, WEP, open, hidden), contact cards (vCard 3.0), email (mailto), phone calls and SMS. Codes hold the content directly, with no tracking redirect, so they never expire. Downloads as PNG (256 to 2048 px) or SVG, with custom colours, rounded modules and an optional centre logo. Nothing is uploaded.`,
    '',
    'Key facts:',
    `- Price: free, no sign-up, no watermark, commercial use allowed. Licence: MIT. Source: ${SITE.repo}`,
    '- Privacy: codes are made on the device; the page may only connect to its own origin and makes no requests while you use it. No cookies or analytics.',
    `- Made by ${SITE.author} (${SITE.authorUrl}).`,
    '',
    '## Pages',
    '',
    ...TOOL_PAGES.map((p) => `- [${p.h1}](${SITE.origin}/${p.slug ? p.slug + '/' : ''}): ${p.description}`),
    '',
    '## Related',
    '',
    `- [Private PDF tools](${SITE.pdfTools}/): free PDF tools that run in the browser, by the same author.`,
    `- [More free tools](${SITE.hub})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
