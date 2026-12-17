# Yuva — Front-End Performance Optimization Project

A responsive landing page for **Yuva** (*Youth Innovation & Skill Fellowship*), built to benchmark baseline web performance, diagnose bottlenecks with Lighthouse, apply evidence-based optimizations, and document measurable before-and-after results.

## Project Structure

```text
yuva-performance-project/
├── index.html                  # Direct-open entry point (double-click to preview)
├── audits/                     # Saved Lighthouse JSON reports & concise summaries
│   ├── baseline-mobile.json
│   ├── baseline-mobile.summary.json
│   ├── baseline-desktop.json
│   ├── baseline-desktop.summary.json
│   ├── optimized-mobile.json
│   ├── optimized-mobile.summary.json
│   ├── optimized-desktop.json
│   └── optimized-desktop.summary.json
├── public/                     # Production-ready static output served by server.js
│   ├── favicon.svg
│   ├── index.html              # Built HTML with inlined minified CSS & <picture> srcset
│   ├── images/                 # Responsive WebP variants + JPEG fallbacks (140 KiB total)
│   └── scripts/                # Content-hashed, deferred, minified JS
├── scripts/
│   ├── build.mjs               # Minifies CSS/JS, content-hashes JS, builds public/index.html
│   ├── generate_assets.py      # Generates high-res baseline PNG artwork (requires Pillow)
│   ├── optimize_images.py      # Resizes & converts baseline PNGs to WebP/JPEG variants
│   └── run-lighthouse.mjs      # Starts local server + runs headless Chrome Lighthouse audits
├── src/
│   ├── index.html              # Source HTML template
│   ├── scripts/app.js          # Interactive UI logic (nav, syllabus, filters, RSVP, form)
│   └── styles/
│       ├── critical.css        # Above-the-fold styles
│       └── sections.css        # Below-the-fold styles
├── server.js                   # Zero-dependency Node server with Brotli/Gzip, ETag & Cache-Control
├── package.json
├── PERFORMANCE_REPORT.md       # Detailed before-and-after performance analysis
└── README.md
```

## Prerequisites

- **Node.js** (v18+ recommended; tested on Node `v26.14.0`) to run the static server and build script.
- **Google Chrome** + **Lighthouse** (installed via `npm install`) only if you want to rerun Lighthouse audits.
- **Python 3 + Pillow** only if you want to regenerate or re-encode the raster images from scratch.

## Quick Start (Zero Dependencies Needed to Serve)

- **Quick preview:** Open `index.html` directly in your browser.
- **Full HTTP server (recommended for compression & caching):** The `public/` directory is pre-built and `server.js` uses only built-in Node.js modules (`node:http`, `node:fs`, `node:path`, `node:zlib`, `node:crypto`).

```bash
cd yuva-performance-project
node server.js
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173) in your browser.

To specify a custom port:

```bash
PORT=8080 node server.js
```

## Rebuilding Assets

If you edit files under `src/`:

```bash
node scripts/build.mjs
```

If you want to regenerate the baseline PNGs and re-encode responsive WebP/JPEG files:

```bash
python scripts/generate_assets.py
python scripts/optimize_images.py
```

## Reproducing Lighthouse Audits

Install the `lighthouse` devDependency first, then run mobile or desktop audits:

```bash
npm install
npm run audit:mobile
npm run audit:desktop
```

Audit outputs are saved to `audits/`. See [PERFORMANCE_REPORT.md](./PERFORMANCE_REPORT.md) for the complete baseline vs. post-optimization findings.
