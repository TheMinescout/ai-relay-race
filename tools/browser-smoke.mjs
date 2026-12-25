// Automated browser smoke test (CDP, no dependencies): boots the game in
// headless Chrome, drives New Game -> intro -> prologue cutscene -> skip ->
// gameplay -> pause/resume, and fails on any JS exception.
// Chrome discovery: $CHROME_BIN, google-chrome/chromium on PATH, or a
// Playwright cache under ~/.cache/ms-playwright. Exits 0 (skipped) if none.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = 12131, DEBUG = 9223;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome() {
  if (process.env.CHROME_BIN && existsSync(process.env.CHROME_BIN)) return process.env.CHROME_BIN;
  const base = join(process.env.HOME || '', '.cache', 'ms-playwright');
  try {
    for (const d of readdirSync(base).filter((x) => x.startsWith('chromium-')).sort().reverse()) {
      const p = join(base, d, 'chrome-linux64', 'chrome');
      if (existsSync(p)) return p;
      const p2 = join(base, d, 'chrome-linux', 'chrome');
      if (existsSync(p2)) return p2;
    }
  } catch {}
  return null;
}

const chrome = findChrome();
if (!chrome) { console.log('smoke: no Chrome/Chromium found — skipped'); process.exit(0); }

const server = spawn(process.execPath, ['tools/serve.js'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
const browser = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${DEBUG}`, '--window-size=1280,760', 'about:blank'], { stdio: 'ignore' });

let ws, msgId = 0; const pending = new Map(); const errors = [];
const send = (method, params = {}) => new Promise((res) => { const id = ++msgId; pending.set(id, res); ws.send(JSON.stringify({ id, method, params })); });

try {
  let targets = null;
  for (let i = 0; i < 40 && !targets; i++) { try { targets = await (await fetch(`http://127.0.0.1:${DEBUG}/json`)).json(); } catch { await sleep(250); } }
  if (!targets) throw new Error('no CDP targets');
  const page = targets.find((t) => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.text || 'exception');
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console.error');
  });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: `http://localhost:${PORT}/` });
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true }); return r?.result?.value; };
  const state = () => ev('window.__rubric?.state');
  for (let i = 0; i < 40 && !(await state()); i++) await sleep(250);
  const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
  assert((await state()) === 'title', `boot state ${await state()}`);
  await ev("document.querySelector('[data-action=\"new\"]').click()"); await sleep(250);
  await ev("document.querySelector('[data-action=\"new\"]').click()"); await sleep(500);
  assert((await state()) === 'intro', `after new ${await state()}`);
  await ev("document.getElementById('btn-begin').click()"); await sleep(800);
  assert((await state()) === 'cutscene', `prologue cutscene, got ${await state()}`);
  assert((await ev("window.__rubric.cut.id")) === 'prologue', 'prologue id');
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  if (shot?.data) writeFileSync(join(tmpdir(), 'rubric-smoke.png'), Buffer.from(shot.data, 'base64'));
  await ev('window.__rubric.skipCutscenes()'); await sleep(500);
  assert((await state()) === 'play', `after skip ${await state()}`);
  await ev('window.__rubric.pause()'); await sleep(200);
  assert((await state()) === 'paused', `paused ${await state()}`);
  await ev('window.__rubric.resume()'); await sleep(200);
  assert((await state()) === 'play', `resumed ${await state()}`);
  assert(errors.length === 0, `JS errors: ${errors.join('; ')}`);
  console.log('smoke: PASS (boot -> intro -> prologue cutscene -> skip -> play -> pause/resume, no JS errors)');
} finally {
  try { ws?.close(); } catch {}
  browser.kill('SIGKILL'); server.kill('SIGKILL');
}
