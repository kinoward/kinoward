// Renders README.md through GitHub's own Markdown API (same sanitizer as the profile page), then writes
// preview/dark.html and preview/light.html that mimic the profile column in each theme.
//   GITHUB_TOKEN=… node scripts/preview.ts
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import config from '../profile.config.ts';

const ROOT = join(import.meta.dirname, '..');
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!token) throw new Error('Set GITHUB_TOKEN (or GH_TOKEN) to render through the GitHub Markdown API.');

const text = await readFile(join(ROOT, 'README.md'), 'utf8');
const res = await fetch('https://api.github.com/markdown', {
  method: 'POST',
  headers: { authorization: `bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'profile-generator' },
  body: JSON.stringify({ text, mode: 'gfm', context: `${config.login}/${config.login}` }),
});
if (!res.ok) throw new Error(`Markdown API → HTTP ${res.status}: ${await res.text()}`);
const html = await res.text();
// GitHub resolves these fragment links on the live page. Match its sanitized IDs in the static preview.
const linkedHtml = html.replace(/ href="#([^"]+)"/g, (href, id) =>
  html.includes(` id="user-content-${id}"`) ? ` href="#user-content-${id}"` : href);

const THEMES = {
  dark: { bg: '#0d1117', fg: '#e6edf3', border: '#30363d' },
  light: { bg: '#ffffff', fg: '#1f2328', border: '#d1d9e0' },
};

await mkdir(join(ROOT, 'preview'), { recursive: true });
for (const [mode, t] of Object.entries(THEMES)) {
  // <picture> picks by the OS preference; force the theme being previewed instead.
  const body = linkedHtml
    .replace(/<themed-picture[^>]*>|<\/themed-picture>/g, '')
    .replace(/<picture>[\s\S]*?<img ([^>]*?)src="([^"]+)-light\.svg"([^>]*)>\s*<\/picture>/g,
      (_m, a, src, b) => `<img ${a}src="${src}-${mode}.svg"${b}>`)
    .replace(/(<img\b[^>]*?\bsrc=")assets\/profile\//g, '$1../assets/profile/');
  const page = `<!doctype html><html><head><meta charset="utf-8"><title>profile preview · ${mode}</title>
<style>
html{color-scheme:${mode}}
body{margin:0;background:${t.bg};color:${t.fg};font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.box{max-width:838px;margin:24px auto;border:1px solid ${t.border};border-radius:6px;padding:24px}
.markdown-body img{max-width:100%;box-sizing:content-box;background-color:${t.bg}}
.markdown-body p,.markdown-body>div{margin:0 0 16px}
.markdown-body a{color:#4493f8}
</style></head><body><div class="box"><article class="markdown-body">${body}</article></div></body></html>`;
  await writeFile(join(ROOT, 'preview', `${mode}.html`), page);
}
const pictures = (html.match(/<picture>/g) ?? []).length;
const linked = (html.match(/<a [^>]*href="https:\/\/github\.com[^"]*"[^>]*><themed-picture/g) ?? []).length;
console.log(`preview/dark.html + preview/light.html · ${pictures} <picture> kept · ${linked} linked rows`);
