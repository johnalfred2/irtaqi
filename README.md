# Irtaqi

<p align="center">
  <img src="public/icon-512.png" alt="Irtaqi" width="128" height="128">
</p>

<p align="center">
  <img src="public/screenshots/demo-phone.png" alt="Irtaqi screenshot" width="320">
</p>

A free, open-source, private Quran memorization app: pixel-exact Madani Mushaf pages, word-by-word active recall — and now your own voice drives the page.

## The Vision & Meaning

This project and its name are inspired by the beautiful narration of the Prophet Muhammad (ﷺ):
<div dir="rtl" align="right">«يُقَالُ لِصَاحِبِ الْقُرْآنِ: اقْرَأْ وَارْتَقِ وَرَتِّلْ كَمَا كُنْتَ تُرَتِّلُ فِي الدُّنْيَا، فَإِنَّ مَنْزِلَتَكَ عِنْدَ آخِرِ آيَةٍ تَقْرَؤُهَا»</div>

*"It will be said to the companion of the Qur'an: Read, and ascend (irtaqi), and recite melodiously as you used to recite in the world, for indeed your abode will be at the last verse you recite."*

## The Problem

Hiding words with a hand is impractical, and existing apps that do this are either subscription-based, closed-source, or both. This app exists to give the Ummah a forever-free, privacy-respecting alternative — and to listen while you recite, without your voice ever leaving your device.

## How it works

Each Quran page is rendered from the official Madani Mushaf SVG artwork (not a font). Every word on the page is a separate identifiable element. A single counter (`revealedUpto`) controls visibility — words at or below the counter are shown; anything above is hidden.

### Reveal mode (manual)

- Tap to reveal the next word
- Long-press to reveal a full ayah at once
- Toggle the eye button to show or hide everything instantly

### Recite mode (v0.3.0) — your voice drives the page

Irtaqi listens to your recitation entirely on-device (powered by the open-source [Tilawa](https://tilawa.dev) engine):

- **Tap the mic — follow anywhere:** recite any passage and the page reveals each word as you recite it. Finish a surah and keep going — the next page turns itself. Start reciting a different surah entirely — the app follows you there. (First use downloads the listening model once, ~25–68 MB depending on device; then it works fully offline.)
- **Hold the mic — test this page:** recite the current page from memory; wrong, missed and skipped words are marked in red as they're confirmed, and self-corrections clear their own mark.

Your progress is saved per-page and persists between sessions. Arabic text only — no translations, no distractions. Your audio is never uploaded; the engine's telemetry is disabled.

## Features

- **Manual active recall:** reveal or hide individual words, ayahs, or the entire page
- **Recite from memory (offline, on-device):** follow-anywhere tracking with automatic page turns, or page-scoped mistake checking
- **Pixel-perfect Mushaf:** rendered from the MushafDatabase ligature-based SVG files — the same artwork used in printed Madani Mushafs
- **Global toggles:** show/hide all words, dark/light theme
- **Settings menu:** download all pages for offline use, delete cached data, switch theme
- **Navigation overlay:** jump to any surah, juz, or page number
- **Keyboard shortcuts:** desktop and laptop users can navigate entirely by keyboard
- **PWA with install banner:** install as a standalone app on any device
- **Update notifications:** automatically notified when a new version is available
- **Fully offline:** SVGs and the recitation model are downloaded once, then everything works without internet
- **Minimalist design:** full-screen SVG, no scrolling, friction-free focus
- **Privacy-first:** no accounts, no analytics, no data collection; recitation audio never leaves the device

## Install

- **PWA (all devices):** Open [irtaqiapp.com](https://irtaqiapp.com) in your browser, tap "Install" to add it to your home screen
- **Android APK:** Download the latest APK from the [Releases page](https://github.com/johnalfred2/irtaqi/releases) and allow installation from unknown sources
- **Google Play:** Coming soon

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` / `←` | Next word |
| `Shift` + `Space` | Next ayah |
| `Backspace` / `→` | Previous word |
| `h` | Hide all words |
| `s` | Show all words |
| `t` | Toggle dark/light theme |
| `n` / `PgDn` | Next page |
| `p` / `PgUp` | Previous page |
| `Home` | First page |
| `End` | Last page |
| `?` | Show all shortcuts |

## Tech Stack

- **Frontend:** Svelte 5 + Vite
- **Recitation engine:** [@tilawa/core](https://github.com/yazinsai/tilawa) + onnxruntime-web (loaded on demand; the engine and model never enter the initial bundle)
- **Tests:** Vitest (`src/lib/*.test.js`); a headless engine smoke test lives in `scripts/smoke-tilawa.mjs`
- **Mobile:** Capacitor (wraps the web app as a native Android APK)
- **Storage:** Browser Cache API for offline SVGs and the recitation model, localStorage for progress
- **Deployment:** GitHub Actions → GitHub Pages (auto-deploy on push)
- **SVG source:** [MushafDatabase Ligature-Based SVG Project](https://github.com/mushafdatabase/MushafDatabase-Ligature-Based-SVG) (pinned to a commit SHA)

## Roadmap

These are future directions, not commitments — the core app is already usable as-is.

- **Shipped (v0.3.0):** word-by-word reveal, recite mode (follow-anywhere + page testing), automatic page turns, per-page progress, PWA support
- **Next:** interface redesign, session review (mistake marks that survive the session), revision scheduling
- **Further out:** pronunciation/tajweed feedback (the engine supports it — see tilawa's Pronunciation Mode), native microphone support in the Android build

## Developer Setup

```bash
git clone git@github.com:johnalfred2/irtaqi.git
cd irtaqi
npm install
npm run dev        # dev server at http://localhost:5173
npm run build      # production build to dist/
npm test           # vitest unit tests
```

The ayah→page map (`src/lib/pageMap.js`) is generated from the pinned mushaf SVGs; regenerate with `node scripts/generate-page-map.mjs`.

To build the Android APK:

```bash
npx cap copy android
cd android && ./gradlew assembleDebug
```

Requires Android SDK and JDK 21. See the [Capacitor docs](https://capacitorjs.com/docs/android) for setup.

## License & Credits

- **Application code:** GNU General Public License v3.0 — the software, its derivatives, and future modifications remain free and open-source
- **Quranic SVGs:** [MushafDatabase Ligature-Based SVG Project](https://github.com/mushafdatabase/MushafDatabase-Ligature-Based-SVG) — Sadaqa Jariya terms (free for non-profit and educational use, provided the text is never altered or misrepresented)
- **Recitation engine:** [Tilawa](https://tilawa.dev) by yazinsai — engine code MIT; the v3 model weights are CC BY 4.0 (credit "Tilawa (tilawa.dev)" required on redistribution). Quran reference text derived from [Tanzil](https://tanzil.net)
