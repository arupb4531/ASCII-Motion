# ASCII Motion — Real-Time Video to ASCII Art Studio

[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?logo=vercel)](https://ascii-motion-six.vercel.app)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> Transform videos into full-color, animated ASCII art using a professional, browser-based video editing studio.

## 🌐 Live Site

**[Open ASCII Motion Live: https://ascii-motion-six.vercel.app](https://ascii-motion-six.vercel.app)**

Import a clip, edit every visual detail in real time, and export the result. No account, backend, or API key required.

---

## ✨ Features at a Glance

| Category | Capabilities |
| --- | --- |
| Input | Import local browser-compatible video, or explore the bundled Flux demo |
| Typography | JetBrains Mono, Fira Code, IBM Plex Mono, font size, letter/line spacing, glyph weight, density and custom character ramps |
| Color | Original RGB, enhanced, monochrome, Matrix, neon, sepia, negative, custom ink; exposure, gamma, contrast, saturation and RGB balance |
| Effects | Glow, vignette, edge detection, scanlines, film grain, glitch, wave, digital rain, character flicker and mirroring |
| Preview | Original, ASCII and interactive split view; zoom, fullscreen, play/pause, speed and audio volume |
| Timeline | Video thumbnails, audio waveform, frame stepping and draggable start/end trim handles |
| Presets | Built-in looks, locally saved custom presets, undo/redo and reset |
| Export | WebM, MP4 (when supported), animated GIF, PNG, JPG, plain text and ZIP frame sequence; resolution, frame rate, quality and audio options |

## 🎬 Creative Workflow

1. Import a clip or use the built-in demo.
2. Adjust the ASCII character density, typography, color and effects in the right-hand panels.
3. Compare the original and transformed preview; scrub or trim the timeline.
4. Choose **Export**, select a format and quality, and download the result.

## 🏗️ Architecture & Rendering Pipeline

```mermaid
flowchart LR
    A[Local video] --> B[Decode frame]
    B --> C[Canvas pixel grid]
    C --> D[Luminance and RGB mapping]
    D --> E[Glyph atlas and effects]
    E --> F[Live ASCII preview]
    E --> G[Export encoder]
    G --> H[Download]
```

Each source frame is sampled into a grid. Pixel luminance determines the glyph density, RGB values tint the glyph mask, and the Canvas 2D compositor applies the chosen visual effects. Mediabunny processes media exports using browser-supported codecs; GIF and ZIP exports use dedicated client-side libraries.

## 🛠️ Tech Stack

| Technology | Purpose |
| --- | --- |
| HTML5, CSS3, JavaScript | Responsive editor and application logic |
| Canvas 2D | Pixel sampling, glyph rendering and effects |
| Mediabunny / WebCodecs | Video decoding and encoding |
| gifenc | GIF encoding |
| fflate | ZIP creation |
| Lucide | Editor icons |
| esbuild | JavaScript bundling |
| Vercel | Static production hosting |

## 📂 Project Structure

```text
ASCII-Motion/
├── app.js                 # Editor, rendering, playback and export logic
├── dist/
│   ├── index.html         # Editor layout
│   ├── style.css          # Responsive dark studio styling
│   ├── app.js             # Generated browser bundle
│   ├── Flux.webm          # Built-in demo clip
│   ├── *.woff2            # Bundled monospace fonts
│   └── *-LICENSE.txt     # Original font license notices
├── package.json
├── package-lock.json
├── vercel.json
├── LICENSE
└── THIRD_PARTY_NOTICES.md
```

## 🚀 Getting Started

Install Node.js 22 or newer, then run:

```bash
git clone https://github.com/arupb4531/ASCII-Motion.git
cd ASCII-Motion
npm ci
npm run dev
```

Open **http://127.0.0.1:5173** in Chrome or Edge.

To serve the prebuilt site without installing JavaScript dependencies:

```bash
python -m http.server 5173 --bind 127.0.0.1 --directory dist
```

Build the editor with `npm run build`. The generated bundle is written to `dist/app.js`; other static assets remain in `dist/`.

## ☁️ Deployment

Import the GitHub repository into Vercel. The included `vercel.json` specifies the install command, build command and output directory. No environment variables or backend are required.

## 🔒 Privacy & Browser Compatibility

Media processing takes place locally in the browser. MP4 export requires available H.264 and AAC encoders; WebM uses VP9/Opus. Supported video formats and encoding speeds depend on the browser and device. Long clips, higher frame rates and high-resolution exports may require substantial memory. Use a short trim for large GIFs or frame sequences.

## 📜 License

Copyright (c) 2026 arupb4531. Original project code is licensed under the [MIT License](LICENSE). Bundled fonts and third-party libraries keep their respective licenses; see [Third-Party Notices](THIRD_PARTY_NOTICES.md). The demo media is not covered by the project's MIT license.
