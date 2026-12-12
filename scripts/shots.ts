// Chrome-only visual check: opens the preview pages in headless Chrome and saves full-page screenshots
// at a few moments so animations can be compared frame by frame.
//   node scripts/shots.ts [delaysMs=600,3500]
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { accessSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = join(import.meta.dirname, '..');
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const delays = (process.argv[2] ?? '600,3500').split(',').map(Number);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function shoot(page: string) {
  const profile = mkdtempSync(join(tmpdir(), 'shots-'));
  const proc = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--window-size=900,1000', 'about:blank'], { stdio: 'ignore' });
  const closed = new Promise<void>(resolve => proc.once('close', () => resolve()));
  let socket: WebSocket | undefined;
  try {
    await once(proc, 'spawn');
    const portFile = join(profile, 'DevToolsActivePort');
    for (let i = 0; !existsSync(portFile); i++) {
      if (proc.exitCode !== null || i === 60) throw new Error('Chrome did not open its debugging port.');
      await sleep(150);
    }
    const port = readFileSync(portFile, 'utf8').split('\n')[0];
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const target = targets.find((t: any) => t.type === 'page');
    if (!target) throw new Error('Chrome did not open a page.');
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    socket = ws;
    await once(ws, 'open');
    let id = 0;
    let loaded: (() => void) | undefined;
    const pending = new Map<number, (m: any) => void>();
    ws.addEventListener('message', (ev) => {
      const m = JSON.parse(String(ev.data));
      if (m.method === 'Page.loadEventFired') loaded?.();
      pending.get(m.id)?.(m);
      pending.delete(m.id);
    });
    async function send(method: string, params = {}) {
      const message = await new Promise<any>((resolve) => {
        const callId = ++id;
        pending.set(callId, resolve);
        ws.send(JSON.stringify({ id: callId, method, params }));
      });
      if (message.error) throw new Error(`${method}: ${message.error.message}`);
      return message.result;
    }
    await send('Page.enable');
    const url = pathToFileURL(join(ROOT, 'preview', `${page}.html`)).href;
    async function loadPreview() {
      const load = new Promise<void>(resolve => { loaded = resolve; });
      const navigation = await send('Page.navigate', { url });
      if (navigation.errorText) throw new Error(`${url}: ${navigation.errorText}`);
      await load;
      const { result } = await send('Runtime.evaluate', {
        expression: `Array.from(document.querySelectorAll('.markdown-body img'), img =>
          img.naturalWidth ? null : img.currentSrc || img.getAttribute('src') || '(missing src)')`,
        returnByValue: true,
      });
      const images: (string | null)[] = result.value;
      if (!images.length) throw new Error(`No profile images in ${page}.html`);
      const broken = images.filter(src => src !== null);
      if (broken.length) throw new Error(`Missing images in ${page}.html: ${broken.join(', ')}`);
    }
    // Images only animate once they are on screen, so size the viewport to the whole page and reload.
    await loadPreview();
    const m = await send('Page.getLayoutMetrics');
    await send('Emulation.setDeviceMetricsOverride', { width: 900, height: Math.ceil(m.cssContentSize.height), deviceScaleFactor: 1, mobile: false });
    await loadPreview();
    const t0 = Date.now();
    for (const delay of delays) {
      await sleep(Math.max(0, delay - (Date.now() - t0)));
      const { cssContentSize } = await send('Page.getLayoutMetrics');
      const h = Math.ceil(cssContentSize.height);
      const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 900, height: h, scale: 1 } });
      const file = join(ROOT, 'preview', `${page}-${delay}ms.png`);
      writeFileSync(file, Buffer.from(shot.data, 'base64'), { mode: 0o600 });
      console.log(`${file} (${h}px tall)`);
    }
  } finally {
    socket?.close();
    proc.kill('SIGKILL');
    await closed;
    rmSync(profile, { recursive: true, force: true });
  }
}

const pages = ['dark', 'light'];
for (const page of pages) accessSync(join(ROOT, 'preview', `${page}.html`));
for (const page of pages) await shoot(page);
