// Renders README.md through GitHub's own Markdown API (same sanitizer as the profile page), then writes
// preview/dark.html and preview/light.html that mimic the profile column in each theme.
//   GITHUB_TOKEN=… node scripts/preview.ts
import { chmod, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import config, { profileAssets } from '../profile.config.ts';

const ROOT = join(import.meta.dirname, '..');
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!token) throw new Error('Set GITHUB_TOKEN (or GH_TOKEN) to render through the GitHub Markdown API.');

const text = await readFile(join(ROOT, 'README.md'), 'utf8');
const res = await fetch('https://api.github.com/markdown', {
  method: 'POST',
  headers: { authorization: `bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'profile-generator' },
  body: JSON.stringify({ text, mode: 'gfm', context: `${config.login}/${config.login}` }),
});
if (!res.ok) throw new Error(`Markdown API → HTTP ${res.status}`);
const html = await res.text();
// GitHub resolves these fragment links on the live page. Match its sanitized IDs in the static preview.
const linkedHtml = html.replace(/ href="#([^"]+)"/g, (href, id) =>
  html.includes(` id="user-content-${id}"`) ? ` href="#user-content-${id}"` : href);

const THEMES = {
  dark: { bg: '#0d1117', fg: '#f0f6fc', border: '#3d444d', link: '#58a6ff' },
  light: { bg: '#ffffff', fg: '#1f2328', border: '#d1d9e0', link: '#0969da' },
};

const preview = join(ROOT, 'preview');
await mkdir(preview, { recursive: true, mode: 0o700 });
await chmod(preview, 0o700);
for (const [mode, t] of Object.entries(THEMES)) {
  // Force the preview theme without losing the narrow-screen sources.
  const body = linkedHtml
    .replace(/<themed-picture[^>]*>|<\/themed-picture>/g, '')
    .replace(/<source media="([^"]*)"[^>]*>/g, (tag, media) => {
      if (!media.includes(`prefers-color-scheme: ${mode}`)) return '';
      return tag.replace(media, media.replace(/( and )?\(prefers-color-scheme: \w+\)/, '') || 'all');
    })
    .replaceAll(`"${profileAssets}/`, '"../assets/profile/');
  const page = `<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>profile preview · ${mode}</title>
<style>
html{color-scheme:${mode}}
body{margin:0;background:${t.bg};color:${t.fg};font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.box{max-width:842px;margin:24px auto;border:1px solid ${t.border};border-radius:6px;padding:24px}
.markdown-body{overflow-wrap:anywhere}
.markdown-body img{max-width:100%;box-sizing:content-box;vertical-align:middle}
.markdown-body p,.markdown-body ul,.markdown-body details{margin:0 0 16px}
.markdown-body summary{cursor:pointer}
.markdown-body a{color:${t.link}}
.markdown-body h2,.markdown-body h3{margin:24px 0 16px;line-height:1.25;font-weight:600}
.markdown-body h2{font-size:1.5em;padding-bottom:.3em;border-bottom:1px solid ${t.border}}
.markdown-body h2:first-child{margin-top:0}
.markdown-body h3{font-size:1.25em}
.markdown-body ul{padding-left:2em}
.markdown-body li+li{margin-top:.25em}
.markdown-body hr{border:none;border-top:1px solid ${t.border};margin:24px 0}
@media(max-width:680px){.box{padding:15px;margin:0}}
</style></head><body><div class="box"><article class="markdown-body">${body}</article></div></body></html>`;
  await writeFile(join(preview, `${mode}.html`), page, { mode: 0o600 });
}
const pictures = (html.match(/<picture>/g) ?? []).length;
const linked = (html.match(/<li><a href="https:\/\/github\.com\//g) ?? []).length;
const locked = (html.match(/<li><strong>[^<]+<\/strong> 🔒/g) ?? []).length;
console.log(`preview/dark.html + preview/light.html · ${pictures} pictures · ${linked} public links · ${locked} locked projects`);
