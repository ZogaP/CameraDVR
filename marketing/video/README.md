# Vídeo de apresentação do CameraDVR

Animação no visual da Mirod, gerada a partir de um HTML (`cameradvr.html`), sem áudio (a música é escolhida no Instagram).

- `?f=v` → Reels 1080×1920
- `?f=h` → vídeo normal 1920×1080

```bash
cd marketing/video
npm i --no-save @fontsource-variable/geist @fontsource/geist-mono @fontsource/chakra-petch
node gravar.js "cameradvr.html?f=v" cameradvr-reels.mp4 18 1080 1920
node gravar.js "cameradvr.html?f=h" cameradvr-video.mp4 18 1920 1080
```

Precisa de Node com Playwright (Chromium) e ffmpeg.

## Vídeo com capturas reais (`gravacao-real/`)

Grava o app de verdade rodando: servidor de licenças real, instalador com o código real do agente
(`bridge.py` liga as telas do pywebview ao `InstallerApi`), imagem gerada com o mesmo filtro ffmpeg do agente
e o painel da empresa (desktop e celular). Tela virtual Xvfb + Chromium + `ffmpeg x11grab`.

1. Suba o servidor com banco novo e rode `python3 seed.py demo.json` (empresa de demonstração pela API).
2. `CAMERADVR_HOME=... python3 bridge.py license_public.pem` (porta 8090).
3. `node record.js install|pc|dash|dash-mobile :DISPLAY LARGURA ALTURA ESCALA saida.mp4` (para `pc`, passe `FFVF` com o filtro de `stream.ffmpeg_args`).
4. `node bgs.js` gera as molduras; as cenas são montadas com ffmpeg (overlay + xfade).

O nome do PC (FINANCEIRO-02) e o IP (192.168.0.25) são fixados para a demonstração; o resto é o app real.
