// Chrome-only visual check: opens the preview pages in headless Chrome and saves full-page screenshots
// at a few moments so animations can be compared frame by frame.
//   node scripts/shots.ts [delaysMs=600,3500]
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const delays = (process.argv[2] ?? '600,3500').split(',').map(Number);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function shoot(page: string) {
  const port = 9300 + Math.floor(Math.random() * 500);
  const proc = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'shots-'))}`, '--window-size=900,1000', 'about:blank'], { stdio: 'ignore' });
  try {
    let targets: any[] = [];
    for (let i = 0; i < 60 && !targets.length; i++) {
      try {
        targets = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter((t: any) => t.type === 'page');
      } catch {}
      if (!targets.length) await sleep(150);
    }
    const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r, { once: true }));
    let id = 0;
    const pending = new Map<number, (m: any) => void>();
    ws.addEventListener('message', (ev) => {
      const m = JSON.parse(String(ev.data));
      pending.get(m.id)?.(m);
      pending.delete(m.id);
    });
    const send = (method: string, params = {}) => new Promise<any>((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    await send('Page.enable');
    const url = `file://${join(ROOT, 'preview', `${page}.html`)}`;
    // Images only animate once they are on screen, so size the viewport to the whole page and reload.
    await send('Page.navigate', { url });
    await sleep(800);
    const { result: m } = await send('Page.getLayoutMetrics');
    await send('Emulation.setDeviceMetricsOverride', { width: 900, height: Math.ceil(m.cssContentSize.height), deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url });
    const t0 = Date.now();
    for (const delay of delays) {
      await sleep(Math.max(0, delay - (Date.now() - t0)));
      const { result } = await send('Page.getLayoutMetrics');
      const h = Math.ceil(result.cssContentSize.height);
      const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 900, height: h, scale: 1 } });
      const file = join(ROOT, 'preview', `${page}-${delay}ms.png`);
      writeFileSync(file, Buffer.from(shot.result.data, 'base64'));
      console.log(`${file} (${h}px tall)`);
    }
    ws.close();
  } finally {
    proc.kill('SIGKILL');
  }
}

for (const page of ['dark', 'light']) await shoot(page);
