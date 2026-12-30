const { chromium } = require('playwright'); const path = require('path');
const L = {
  // [nome, formato, número, título, subtítulo, caixa x,y,w,h]
  h: [['i', '1 · Instalação', 'Instala e ativa <span class=shine>no computador</span>', 'Chave de licença, aceite dos termos e pronto: os dados para o DVR aparecem na tela.', [548, 196, 824, 760]],
      ['p', '2 · No DVR', 'A tela vira <span class=shine>uma câmera</span>', 'É essa a imagem que o computador transmite: nome do PC, data e hora, como câmera de CFTV.', [304, 196, 1312, 738]],
      ['d', '3 · Painel', 'Você acompanha <span class=shine>tudo pelo painel</span>', 'Cliques, programas, computadores e assinatura: renova ou para quando quiser.', [304, 196, 1312, 738]]],
  v: [['i', '1 · Instalação', 'Instala e ativa <span class=shine>no computador</span>', 'Chave de licença, aceite dos termos e pronto.', [70, 480, 940, 866]],
      ['p', '2 · No DVR', 'A tela vira <span class=shine>uma câmera</span>', 'Nome do PC, data e hora, como câmera de CFTV.', [40, 520, 1000, 818]],
      ['d', '3 · Painel', 'Você acompanha <span class=shine>tudo pelo painel</span>', 'Até pelo celular.', [80, 440, 920, 980]]],
};
(async () => { const b = await chromium.launch();
  for (const f of ['h', 'v']) { const p = await b.newPage({ viewport: f === 'v' ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 } });
    for (const [id, n, t, s, box] of L[f]) {
      const u = new URLSearchParams({ f, n, t, s, b: box.join(',') });
      await p.goto('file://' + path.resolve('bg.html') + '?' + u); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
      await p.screenshot({ path: `bg-${f}-${id}.png` }); console.log(f, id, box.join(' '));
    } } await b.close(); })();
