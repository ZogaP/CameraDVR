// Grava um HTML que tem window.renderAt(t) como MP4 (30fps, sem áudio).
// Uso: node gravar.js pagina.html?f=v saida.mp4 duracao largura altura
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

const [src, out, dur, w, h, ini = '0'] = process.argv.slice(2);  // ini: segundo inicial (opcional)
const FPS = 30;
(async () => {
  const [file, query] = src.split('?');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: +w, height: +h } });
  await pg.goto('file://' + path.resolve(file) + (query ? '?' + query : ''));
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(500);
  const n = Math.round(FPS * +dur);
  for (let i = 0; i < n; i++) {
    await pg.evaluate(t => window.renderAt(t), +ini + i / FPS);
    const img = await pg.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
  }
  await b.close();
  ff.stdin.end();
  ff.on('close', code => { console.log(code === 0 ? 'ok ' + out : 'ffmpeg falhou'); process.exit(code); });
})();
