// Grava a tela real (Xvfb + Chromium + ffmpeg x11grab) enquanto o Playwright usa o app de verdade.
// Uso: node record.js <cena> <display> <largura> <altura> <escala> <saida.mp4>
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const [scene, disp, W, H, DPR, out] = process.argv.slice(2);
const demo = JSON.parse(fs.readFileSync(__dirname + '/demo.json', 'utf8'));
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Cursor desenhado na página (o Playwright não move o ponteiro do sistema).
const CURSOR = () => {
  const add = () => {
    if (document.getElementById('__cur')) return;
    const c = document.createElement('div'); c.id = '__cur';
    c.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l16 10-7 1.5L9.5 21z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    Object.assign(c.style, { position: 'fixed', left: '-50px', top: '-50px', zIndex: 2147483647, pointerEvents: 'none', transition: 'none' });
    document.documentElement.appendChild(c);
    const r = document.createElement('div'); r.id = '__rip';
    Object.assign(r.style, { position: 'fixed', width: '34px', height: '34px', margin: '-17px 0 0 -17px', borderRadius: '50%', border: '3px solid #9580FF', zIndex: 2147483646, pointerEvents: 'none', opacity: 0, transition: 'transform .45s ease-out, opacity .45s ease-out' });
    document.documentElement.appendChild(r);
    addEventListener('mousemove', e => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', e => {
      Object.assign(r.style, { transition: 'none', left: e.clientX + 'px', top: e.clientY + 'px', opacity: 1, transform: 'scale(.4)' });
      requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(r.style, { transition: 'transform .45s ease-out, opacity .45s ease-out', opacity: 0, transform: 'scale(1.6)' })));
    }, true);
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', add); else add();
};

async function moveTo(p, sel, opt = {}) {
  const b = await p.locator(sel).first().boundingBox();
  const x = b.x + b.width * (opt.fx ?? .5), y = b.y + b.height * (opt.fy ?? .5);
  await p.mouse.move(x, y, { steps: opt.steps ?? 25 });
  await sleep(opt.pause ?? 250);
  return { x, y };
}
async function click(p, sel, opt) { await moveTo(p, sel, opt); await p.mouse.down(); await sleep(70); await p.mouse.up(); await sleep(opt?.after ?? 400); }
async function type(p, sel, text, delay = 70) { await click(p, sel, { after: 150 }); await p.keyboard.type(text, { delay }); }
async function smoothScroll(p, sel, to, ms) {
  await p.evaluate(([sel, to, ms]) => new Promise(res => {
    const el = sel ? document.querySelector(sel) : document.scrollingElement; const from = el.scrollTop;
    const target = to === 'end' ? el.scrollHeight - el.clientHeight : to; const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / ms); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      el.scrollTop = from + (target - from) * e; el.dispatchEvent(new Event('scroll')); k < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  }), [sel, to, ms]);
}

const SCENES = {
  async install(p) {
    await p.goto('http://localhost:8090/instalador.html'); await sleep(1200);
    await p.mouse.move(+W / DPR * .8, +H / DPR * .8);
    await type(p, '#key', demo.license_key, 45); await sleep(500);
    await click(p, '#next', { after: 900 });
    await smoothScroll(p, '#terms', 'end', 2600); await sleep(400);
    await type(p, '#nome', 'Roberto Silva', 55);
    await type(p, '#cpf', '52998224725', 60);
    await type(p, '#cargo', 'Diretor', 60); await sleep(300);
    await click(p, '#aceito', { after: 500 });
    await click(p, '#next', { after: 300 });
    await p.waitForSelector('#p3:not([hidden])', { timeout: 20000 }); await sleep(600);
    await moveTo(p, '#kv button >> nth=1', { steps: 30, pause: 2600 });
  },
  async pc(p) {
    await p.goto('file://' + __dirname + '/work.html'); await sleep(900);
    await p.mouse.move(900, 500);
    for (const [r, c] of [[2, 4], [4, 5], [5, 1], [7, 5], [9, 4], [11, 2]]) await click(p, `tr:nth-child(${r}) td:nth-child(${c})`, { steps: 22, after: 650 });
  },
  async dash(p, mobile) {
    await p.goto('http://localhost:8080/painel'); await sleep(900);
    await p.mouse.move(+W / DPR * .7, +H / DPR * .5);
    await type(p, '#token', demo.token, 12); await sleep(200);
    await click(p, '#login button', { after: 1800 });
    if (mobile) {
      await smoothScroll(p, null, 300, 1600); await sleep(1000);
      await moveTo(p, 'button.primary >> visible=true', { steps: 25, pause: 1100 });
      await smoothScroll(p, null, 820, 2000); await sleep(1400);
      await smoothScroll(p, null, 1500, 2200); await sleep(1800);
      await smoothScroll(p, null, 330, 1600); await sleep(300);
    } else {
      await sleep(800);
      await moveTo(p, 'button.primary >> visible=true', { steps: 30, pause: 1300 });
      await smoothScroll(p, null, 360, 1800); await sleep(1400);
      await type(p, '#fBusca', 'Excel', 110); await sleep(1600);
      await p.fill('#fBusca', ''); await p.dispatchEvent('#fBusca', 'input'); await sleep(300);
      await smoothScroll(p, null, 0, 1400); await sleep(300);
    }
    await click(p, 'button.danger:not(.solid) >> visible=true', { after: 700 });
    await type(p, '#confirmTxt', 'CANCELAR', 110); await sleep(300);
    await moveTo(p, '#btnConfirm', { steps: 20, pause: 1600 });
    await click(p, '#dlgCancel button >> text=Voltar', { after: 900 });  // não cancela de verdade
  },
};

(async () => {
  const prof = `${__dirname}/prof-${scene}`; fs.rmSync(prof, { recursive: true, force: true }); fs.mkdirSync(prof + '/Default', { recursive: true });
  fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ credentials_enable_service: false, profile: { password_manager_enabled: false }, translate: { enabled: false }, intl: { accept_languages: 'pt-BR,pt' } }));
  const ctx = await chromium.launchPersistentContext(prof, {
    headless: false, viewport: null, env: { ...process.env, DISPLAY: disp }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo',
    args: ['--kiosk', '--lang=pt-BR', '--disable-features=Translate,TranslateUI,PasswordManagerOnboarding', '--password-store=basic', `--window-size=${Math.round(W/DPR)},${Math.round(H/DPR)}`, '--window-position=0,0', `--force-device-scale-factor=${DPR}`, '--hide-scrollbars',
      '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync'] });
  await ctx.addInitScript(CURSOR);
  const p = ctx.pages()[0] || await ctx.newPage();
  await p.goto('about:blank'); await sleep(800);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'x11grab', '-draw_mouse', '0', '-framerate', '30', '-video_size', `${W}x${H}`, '-i', disp, ...(process.env.FFVF ? ['-vf', process.env.FFVF] : []),
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  await sleep(300);
  await (scene === 'install' ? SCENES.install(p) : scene === 'pc' ? SCENES.pc(p) : SCENES.dash(p, scene === 'dash-mobile'));
  ff.stdin.write('q'); await new Promise(r => ff.on('close', r));
  await ctx.close();
  console.log('ok', out);
})().catch(e => { console.error(e); process.exit(1); });
