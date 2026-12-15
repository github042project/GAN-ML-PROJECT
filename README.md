<div align="center">

<img src="assets/banner.svg" width="100%" alt="Two Networks, One Game: an explorable guide to Generative Adversarial Networks"/>

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)
![ONNX](https://img.shields.io/badge/ONNX_Runtime_Web-005CED?style=for-the-badge&logo=onnx&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-DB2777?style=for-the-badge&logo=framer&logoColor=white)

![No backend](https://img.shields.io/badge/Backend-None%20needed-22C55E?style=flat-square)
![Runs in browser](https://img.shields.io/badge/AI-Runs%20in%20your%20browser-7C3AED?style=flat-square)
![Accessible](https://img.shields.io/badge/Accessibility-axe--core%20tested-F97316?style=flat-square)
![Seminar project](https://img.shields.io/badge/Machine%20Learning-Seminar%20Project-DB2777?style=flat-square)

</div>

---

## 🎭 The idea in one sentence

> **Imagine an art forger 🎨 and a detective 🕵️ learning side by side — one makes convincing fakes, the other gets better at spotting them. Their back-and-forth is the engine behind GANs.**

**Two Networks, One Game** is an interactive field guide to **Generative Adversarial Networks**. Instead of just reading about GANs, you can **watch one train live in your browser**, then **roll random noise into brand-new handwritten digits** — no server, no installs, no GPU.

<div align="center">

|                📖 Learn                 |                 🎮 Play                 |                 🧪 Build                 |          🔭 Look ahead          |
| :-------------------------------------: | :-------------------------------------: | :--------------------------------------: | :-----------------------------: |
| A five-chapter story from hook to maths | Train a Tiny GAN & generate digits live | See the real DCGAN, its losses & samples | Open problems & responsible use |

</div>

---

## ⚔️ How the game works

```mermaid
flowchart LR
    Z([🎲 Noise z]):::noise --> G[🎨 Generator]:::gen
    G --> F([🖼️ Fake sample]):::fake
    R([📷 Real sample]):::real --> D[🕵️ Discriminator]:::disc
    F --> D
    D --> S{{📊 Real / fake score}}:::score
    S -. feedback: fool me better .-> G
    S -. feedback: spot fakes better .-> D

    classDef noise fill:#F1F5F9,stroke:#64748B,stroke-width:2px,color:#0F172A
    classDef gen fill:#EDE9FE,stroke:#7C3AED,stroke-width:3px,color:#4C1D95
    classDef fake fill:#FCE7F3,stroke:#DB2777,stroke-width:2px,color:#831843
    classDef real fill:#DCFCE7,stroke:#22C55E,stroke-width:2px,color:#14532D
    classDef disc fill:#FFEDD5,stroke:#F97316,stroke-width:3px,color:#7C2D12
    classDef score fill:#FEF9C3,stroke:#CA8A04,stroke-width:2px,color:#713F12
```

### 🧮 The maths, kindly

$$
\min_G \max_D V(D,G) = \mathbb{E}_{x \sim p_{\mathrm{data}}}[\log D(x)] + \mathbb{E}_{z \sim p_z}[\log(1 - D(G(z)))]
$$

<table>
<tr>
<td width="50%" valign="top">

**🕵️ The Discriminator** tries to **maximise** this — getting better at telling real samples from generated ones.

</td>
<td width="50%" valign="top">

**🎨 The Generator** tries to **minimise** it — making its fakes harder and harder to spot.

</td>
</tr>
</table>

<sub>📚 Goodfellow et al. · <i>Generative Adversarial Nets</i> · 2014</sub>

---

## 🗺️ Explore the site

<div align="center">

| Route         |     | What you'll find                                                                 |
| :------------ | :-: | :------------------------------------------------------------------------------- |
| `/`           | 🏠  | **Home** — five chapters: the hook, the question, the game, the maths, your turn |
| `/learn`      | 📖  | **Learn** — objectives, real-world impact and a research timeline                |
| `/playground` | 🎮  | **Playground** — the Tiny GAN trainer and the Digit Maker                        |
| `/build`      | 🧪  | **Build** — DCGAN architecture, loss curves and epoch sample sheets              |
| `/next`       | 🔭  | **Next** — future work and responsible synthetic-media use                       |
| `/team`       | 👩‍🎓  | **Team** — seminar context and the student authors                               |

</div>

---

## 🎮 The two live demos

<table>
<tr>
<td width="50%" valign="top">

### 🧬 Tiny GAN

- A **from-scratch GAN in TypeScript** — no ML library
- Trains inside a **Web Worker**, so the page stays smooth
- Learns a 1-D **Gaussian** or **two-peak mixture** distribution
- Turn the learning dial and watch the Generator chase the real data
- Gradients are unit-tested against numerical checks ✅

</td>
<td width="50%" valign="top">

### ✍️ Digit Maker

- A real **DCGAN trained on MNIST** (60,000 digits)
- Exported to **ONNX** and run with **ONNX Runtime Web**
- Roll fresh noise → get a brand-new **28 × 28** handwritten digit
- The runtime **lazy-loads** only when you open the tab
- 100 % client-side — nothing leaves your browser

</td>
</tr>
</table>

---

## 🧠 Inside the DCGAN

```mermaid
flowchart LR
    subgraph GEN["🎨 Generator"]
        direction LR
        n([z · 100]) --> g1[ConvT → 128 × 7 × 7<br/>BatchNorm · ReLU]
        g1 --> g2[ConvT → 64 × 14 × 14<br/>BatchNorm · ReLU]
        g2 --> g3[ConvT → 1 × 28 × 28<br/>Tanh]
    end
    subgraph DIS["🕵️ Discriminator"]
        direction LR
        d1[Conv → 64 × 14 × 14<br/>LeakyReLU 0.2] --> d2[Conv → 128 × 7 × 7<br/>BatchNorm · LeakyReLU]
        d2 --> d3[Linear → 1<br/>real / fake]
    end
    g3 ==>|🖼️ 28 × 28 digit| d1

    style GEN fill:#EDE9FE,stroke:#7C3AED,stroke-width:2px
    style DIS fill:#FFEDD5,stroke:#F97316,stroke-width:2px
```

<div align="center">

| ⚙️ Setting        | Value                                        |
| :---------------- | :------------------------------------------- |
| 📦 Dataset        | MNIST · 60,000 training images               |
| 🎲 Noise size     | 100                                          |
| 🧺 Batch size     | 128                                          |
| 🏃 Optimiser      | Adam · lr 2e-4 · β = (0.5, 0.999)            |
| 🔁 Default epochs | 10 (≈ 20–90 min on a laptop CPU)             |
| 📤 Export         | PyTorch → ONNX, verified to `1e-5` tolerance |

</div>

---

## 🚀 Run it locally

> Requires **Node.js 20.19+ or 22.12+** and npm.

**1️⃣ Install**

```powershell
npm install
```

**2️⃣ Start the dev server**

```powershell
npm run dev
```

**3️⃣ Build & preview the production site** (output goes to `dist/`)

```powershell
npm run build
npm run preview
```

---

## 🏋️ Train the digit model yourself

The Digit Maker needs `public/models/g.onnx`, which is generated locally and not checked in. Here's the full path from zero to digits:

```mermaid
flowchart LR
    A[🐍 Set up venv<br/>+ requirements]:::a --> B[🏋️ Train DCGAN<br/>on MNIST]:::b
    B --> C[📈 losses.json<br/>🖼️ epoch samples<br/>💾 g.pth]:::c
    C --> D[📤 Export to ONNX<br/>+ verify]:::d
    D --> E[✍️ Digit Maker<br/>works in browser]:::e

    classDef a fill:#F1F5F9,stroke:#64748B,stroke-width:2px,color:#0F172A
    classDef b fill:#EDE9FE,stroke:#7C3AED,stroke-width:2px,color:#4C1D95
    classDef c fill:#FCE7F3,stroke:#DB2777,stroke-width:2px,color:#831843
    classDef d fill:#FFEDD5,stroke:#F97316,stroke-width:2px,color:#7C2D12
    classDef e fill:#DCFCE7,stroke:#22C55E,stroke-width:2px,color:#14532D
```

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r ml\requirements.txt
python ml\dcgan_mnist.py --device cpu --epochs 10
python ml\export_onnx.py
```

> [!TIP]
> Open `/build` after training — the page automatically switches from the illustrative starter losses to your **real measured** loss curves and epoch sample sheets. Full details in [`ml/README.md`](./ml/README.md).

---

## ✅ Quality checks

| Command                | What it checks                                                                 |
| :--------------------- | :----------------------------------------------------------------------------- |
| `npm test`             | 🧮 Tiny GAN maths (Vitest)                                                     |
| `npm run lint`         | 🧹 ESLint                                                                      |
| `npm run format:check` | 💅 Prettier formatting                                                         |
| `npm run test:e2e`     | 🌐 Playwright visits all six routes + ♿ axe-core accessibility scan at 360 px |

> [!NOTE]
> On a fresh machine, install Playwright's browser once with `npx playwright install chromium`.
> For Lighthouse: `npm run preview -- --host 127.0.0.1 --port 4173`, then `npx lighthouse http://127.0.0.1:4173 --only-categories=performance,accessibility,best-practices`.

---

## ☁️ Deploy anywhere

It's a fully static site — no backend, no secrets.

<table>
<tr>
<td align="center" width="33%">

### ▲ Vercel

Build: `npm run build`<br/>
Output: `dist`<br/>
<sub>`vercel.json` handles SPA routes</sub>

</td>
<td align="center" width="33%">

### 🟢 Netlify

Build: `npm run build`<br/>
Publish: `dist`<br/>
<sub>`public/_redirects` handles SPA routes</sub>

</td>
<td align="center" width="33%">

### 🐙 GitHub Pages

Set `VITE_BASE_PATH`<br/>
then copy `index.html` → `404.html`<br/>
<sub>see below</sub>

</td>
</tr>
</table>

```powershell
$env:VITE_BASE_PATH = "/your-repository-name/"
npm run build
Copy-Item dist\index.html dist\404.html
```

---

## 📂 Project structure

```text
📦 GAN-ML-PROJECT
├── 🐍 ml/                   DCGAN training + ONNX export (PyTorch)
├── 🌍 public/
│   ├── data/               losses.json (training history)
│   ├── samples/            epoch sample sheets
│   └── fonts/              DM Sans · DM Mono · Fraunces
├── ⚛️ src/
│   ├── pages/              Home · Learn · Playground · Build · Next · Team
│   ├── components/         DigitMaker
│   ├── gan/                tinyGan.ts — GAN from scratch (+ tests)
│   ├── workers/            Web Worker that trains the Tiny GAN
│   └── content/            all site copy in one place
├── 🧪 e2e/                  Playwright route + accessibility tests
└── ⚙️ vite.config.ts
```

---

<div align="center">

## 👩‍🎓 Team

_Built as a **Machine Learning Seminar** project on Generative Adversarial Networks._

<img src="https://img.shields.io/badge/Garvita%20Varshney-7C3AED?style=for-the-badge&logo=github&logoColor=white" alt="Garvita Varshney"/>
<img src="https://img.shields.io/badge/Mohammed%20Mishalc-DB2777?style=for-the-badge" alt="Mohammed Mishalc"/>
<img src="https://img.shields.io/badge/Durga%20Prasad%20Patra-F97316?style=for-the-badge" alt="Durga Prasad Patra"/>

> _“Two networks arguing with each other can create things neither could make alone.”_

If this guide helped GANs click for you, leave a ⭐!

</div>

<img src="assets/footer.svg" width="100%" alt=""/>
