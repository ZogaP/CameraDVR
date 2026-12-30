# Vídeo de apresentação do CameraDVR

Animação no visual da Mirod, gerada a partir de um HTML (`cameradvr.html`), sem áudio (a música é escolhida no Instagram).

- `?f=v` → Reels 1080×1920
- `?f=h` → vídeo normal 1920×1080

```bash
cd marketing/video
npm i --no-save @fontsource-variable/geist @fontsource/geist-mono
node gravar.js "cameradvr.html?f=v" cameradvr-reels.mp4 18 1080 1920
node gravar.js "cameradvr.html?f=h" cameradvr-video.mp4 18 1920 1080
```

Precisa de Node com Playwright (Chromium) e ffmpeg.
