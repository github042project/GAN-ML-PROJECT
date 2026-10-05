# Two Networks, One Game

An explorable guide to Generative Adversarial Networks, made by three students
for a machine learning seminar. Learn how a Generator and Discriminator
compete, train a tiny GAN in a Web Worker, and generate handwritten digits in
the browser with ONNX Runtime Web.

The web app is a static Vite + React + TypeScript site. It has no backend and
does not need environment secrets.

## Run locally

Requires Node.js 20.19+ or 22.12+ and npm.

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. Build and preview the production site with:

```powershell
npm run build
npm run preview
```

The production files are written to `dist/`.

## Checks

```powershell
npm test
npm run lint
npm run format:check
npm run test:e2e
```

The Playwright smoke suite visits all six routes. On a fresh machine, install
its Chromium browser once with `npx playwright install chromium`.
The route checks also scan accessibility with axe-core at a 360px viewport.
For Lighthouse, start `npm run preview -- --host 127.0.0.1 --port 4173`, then
run `npx lighthouse http://127.0.0.1:4173 --only-categories=performance,accessibility,best-practices`.

## Routes

- `/` — Five-chapter introduction to the GAN game
- `/learn` — Objectives, impact and research timeline
- `/playground` — Tiny GAN and Digit Maker
- `/build` — DCGAN architecture and training artifacts
- `/next` — Future work and responsible synthetic-media use
- `/team` — Seminar context and student authors

## Deploy

### Vercel

Import the repository, use `npm run build` as the build command, and `dist` as
the output directory. `vercel.json` rewrites route requests to the SPA entry.

### Netlify

Use `npm run build` as the build command and `dist` as the publish directory.
The included `public/_redirects` file provides the SPA route fallback.

### GitHub Pages

Build with the repository name as the base path, then copy the app shell for
GitHub Pages' 404 fallback. In PowerShell, replace `your-repository-name`:

```powershell
$env:VITE_BASE_PATH = "/your-repository-name/"
npm run build
Copy-Item dist\index.html dist\404.html
```

Publish the contents of `dist/` to GitHub Pages. The router, static data,
service worker, model URL and bundled assets all use the configured base path.

## Browser demos and generated artifacts

The Tiny GAN is implemented in TypeScript and trains in a Web Worker. Digit
Maker lazy-loads ONNX Runtime Web and requests `public/models/g.onnx` only when
its tab is opened. The model is generated locally and is not included in this
repository by default; the page explains how to create it when it is missing.

Follow [`ml/README.md`](./ml/README.md) to train the MNIST DCGAN and export its
Generator. Training also writes measured loss history and epoch sample grids
under `public/data/` and `public/samples/`. The checked-in starter loss data is
explicitly labelled illustrative, and the sample index is empty until training
has produced samples.
