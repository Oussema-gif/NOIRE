<h1 align="center">
  <img src="docs/readme/noire.svg" width="100%" alt="NOIRÉ">
</h1>

<p align="center">
  <strong>Turn one bottle through smoke, rain and crimson silk.</strong><br>
  An interactive fragrance campaign for a fictional house, built with TypeScript and WebGL 2.
</p>

<p align="center">
  <a href="https://github.com/Oussema-gif/NOIRE/releases/download/demos-2.1.0/NOIRE-Collection.zip"><strong>Download demo</strong></a>
  ·
  <a href="https://github.com/Oussema-gif/NOIRE/releases/download/demos-2.1.0/NOIRE-Comparison.zip">Compare</a>
  ·
  <a href="https://github.com/Oussema-gif/NOIRE/releases/download/demos-2.1.0/NOIRE-Reel.mp4">Reel</a>
  ·
  <a href="#run-locally">Setup</a>
</p>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/screenshots/1440-oud.jpg">
  <img width="100%" src="docs/readme/turn.webp" alt="The live bottle turns from amber Midnight Oud through green Emerald Veil to crimson Rouge Éternel.">
</picture>

<p align="center"><em>Browser recording. In the demo, drag slowly, hold the glass edge-on, then pull back.</em></p>

## Try it offline

Sign in to GitHub with access to this private repository. Download either ZIP, **extract the whole folder**, then open **`index.html`** in a desktop browser. Both demos work offline with no installation or local server.

| Private download | What to try |
| --- | --- |
| **[Interactive collection](https://github.com/Oussema-gif/NOIRE/releases/download/demos-2.1.0/NOIRE-Collection.zip)** · 16.4 MB | Hold a turn halfway. Release, scroll into the lettering, then open a scent note. Choose **Play film** for the 12-second campaign cut. |
| **[Before and after](https://github.com/Oussema-gif/NOIRE/releases/download/demos-2.1.0/NOIRE-Comparison.zip)** · 31.5 MB | Play two recorded tours on a shared timeline. Switch between **Desktop** and **Phone**. Seek to **17 s** to compare the closing shots. Requires WebM playback. |

For a quick look, download the [portrait interaction Reel · 24.68 s](https://github.com/Oussema-gif/NOIRE/releases/download/demos-2.1.0/NOIRE-Reel.mp4) or the [widescreen campaign film · 12 s](https://github.com/Oussema-gif/NOIRE/releases/download/demos-2.1.0/NOIRE-Film.mp4). The Reel records the working site. The film uses a choreographed camera move. Both are silent.

## Three fragrances, one silhouette

[![Phone views of Midnight Oud, Emerald Veil and Rouge Éternel](assets/generated/portrait.jpg)](docs/screenshots)

| Fragrance | Notes | In motion |
| --- | --- | --- |
| [Midnight Oud](docs/screenshots/1920-oud.jpg) | Oud · Amber · Smoked cedar | A cut of wood swings past the heel as the light warms. |
| [Emerald Veil](docs/screenshots/1920-veil.jpg) | Bergamot · Vetiver · Cedar | Leaves lift through green light. A drop hangs in front of the glass. |
| [Rouge Éternel](docs/screenshots/1920-rouge.jpg) | Black rose · Vanilla · Musk | Petals twist over silk as the bottle settles into its slowest turn. |

### A closer look

Scroll toward the inscription and the camera passes close enough to read the cut of the glass. Reverse the scroll to retrace the same path. In **Scent Notes**, opening **Black rose** or **Vanilla** moves the focus within a single still life.

<p align="center">
  <a href="docs/screenshots/1440-macro-0.5.jpg"><img src="docs/screenshots/1440-macro-0.5.jpg" width="49%" alt="Midnight Oud lettering in close-up across the amber glass"></a>
  <a href="docs/screenshots/1440-notes-rouge.jpg"><img src="docs/screenshots/1440-notes-rouge.jpg" width="49%" alt="Rouge Éternel material study with the Black rose note open"></a>
</p>

[Packaging study](docs/screenshots/1440-house.jpg) · [Emerald Veil notes](docs/screenshots/1440-notes-veil.jpg) · [All screenshots](docs/screenshots) · [Before-and-after stills](docs/refinement/REVIEW.md)

## Controls

| Action | Pointer or touch | Keyboard |
| --- | --- | --- |
| Turn the bottle | Drag, swipe, use the arrows or choose 01–03 | <kbd>←</kbd> <kbd>→</kbd> while the collection is in view |
| Move through the campaign | Scroll vertically or follow the section links | <kbd>Tab</kbd> to a link, then <kbd>Enter</kbd> |
| Read a note | Select its name | <kbd>Enter</kbd> or <kbd>Space</kbd> on the name |
| Listen | Toggle **Sound** for a chord specific to each scent | <kbd>Enter</kbd> or <kbd>Space</kbd> on Sound |
| Close the film or menu | Select the close control | <kbd>Esc</kbd> |

The first Tab stop skips to the notes. Reduced motion removes the extended camera travel and animated switches. A photograph takes over if WebGL is unavailable. With scripts disabled, visitors can still read all three compositions and follow the native links.

## How the turn works

The hardest frame is the one where the bottle is almost too narrow to read. Two magnified strips of scenery meet on the bevel. At that instant the label disappears, the next face takes its place and the accompanying notes change with it.

- [**One position**](src/collection.ts) controls the turn, including a held gesture, a reversal and the final settling motion. A late image response cannot override a newer selection.
- [**One glass mesh**](src/glass.ts) carries the photographic front. The [vertex shader](src/glass.vert) keeps the cap level at the cut and the [fragment shader](src/glass.frag) brings the edge toward warm crystal. The side view is inferred from the front.
- [**Native scroll**](src/story.ts) carries a fragment into the material study, moves light across the carton and draws the bottles apart in the final reflection.

[Creative case study](docs/PORTFOLIO_CASE_STUDY.md) · [Engineering decisions](docs/TECHNOLOGY_DECISIONS.md) · [Motion system](docs/MOTION_SYSTEM.md) · [Media pipeline](docs/MEDIA_PIPELINE.md)

**Verified on 22 December 2026** · [8 unit tests and 44 browser tests passed](docs/QA_REPORT.md). Both ZIPs were also checked offline at desktop and phone widths in Chromium, Firefox and WebKit.

## Run locally

Use Node.js 22.13+ in the 22 series or Node.js 24+. The artwork, fonts and film are included. No service keys or generation credits are needed.

```sh
git clone https://github.com/Oussema-gif/NOIRE.git
cd NOIRE
npm ci --ignore-scripts
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

With the server running, open [Midnight Oud](http://127.0.0.1:5173/?scent=oud), [Emerald Veil](http://127.0.0.1:5173/?scent=veil) or [Rouge Éternel at Scent Notes](http://127.0.0.1:5173/?scent=rouge#notes).

<details>
<summary><strong>Build the site or regenerate both offline downloads</strong></summary>

```sh
npm run build
npm run preview -- --host 127.0.0.1 --strictPort
```

[Preview the production build](http://127.0.0.1:4173/). Serve only `dist/` over HTTP at a domain root. Set `SITE_ORIGIN` to the final HTTPS origin when preparing share metadata. The [deployment guide](docs/DEPLOYMENT.md) covers headers and rollback.

To recreate the downloads, run `npm run demos` with the `zip` utility installed. The [packager](scripts/demos.mjs) writes both archives to `.work/demos/`. It embeds fonts, glass textures and reflection masks for local file access. The comparison uses the saved recordings. The ordinary production build stays separate.

</details>

<details>
<summary><strong>Run checks and reproduce the visual evidence</strong></summary>

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium firefox webkit
npm run e2e
```

The suite uses one worker and a production preview on port 4173. It covers interrupted gestures, delayed or missing artwork, keyboard focus, native touch scrolling, motion preferences, film playback, WebGL recovery and the static fallback.

On Fedora 45 with Playwright WebKit 2388, missing ICU 74 and JPEG 8 can be supplied by the optional [isolated launcher](scripts/fedora-webkit.sh) after installing the matching Playwright browser.

```sh
helper="$PWD/scripts/fedora-webkit.sh"
wk="$(mktemp -d)"
(cd "$wk" && bash "$helper") && WEBKIT_EXECUTABLE="$wk/browser" npm run e2e
```

For new evidence, leave the production preview running in a second terminal. Run these commands separately. Capture, recording, contrast and measurement commands replace their corresponding reports or media. Image and video tasks use ImageMagick and FFmpeg.

```sh
mkdir -p .work
npm run measure
node scripts/profile.mjs .work/profile.json
node scripts/tour.mjs .work/comparison
node scripts/contrast.mjs
npm run capture
npm run record
bash scripts/boards.sh
```

Use the [QA report](docs/QA_REPORT.md) for the test environment, timings, measurement limits and known risks. Phone checks use emulated viewports.

</details>

<details>
<summary><strong>Adapt the campaign and check asset rights</strong></summary>

Start with an approved front view and its exact inscription. Register the cap, shoulder and heel in [the mesh](src/glass.ts). Test one turn and a reverse close-up on both layouts before producing the other atmospheres.

| Change | Start here |
| --- | --- |
| Composition, typography, static copy | [index.html](index.html) · [style.css](src/style.css) |
| Names, materials, focus points and gesture thresholds | [scents.ts](src/scents.ts) |
| Pointer input, navigation and sound | [gesture.ts](src/gesture.ts) · [ui.ts](src/ui.ts) · [sound.ts](src/sound.ts) |
| Camera, light, texture loading and frame scheduling | [director.ts](src/director.ts) · [media.ts](src/media.ts) · [main.ts](src/main.ts) |
| Offline packaging, film, captures and tests | [Scripts](scripts) · [Browser tests](tests) · [Unit tests](src/collection.test.ts) |

Keep the accessible labels, notes, link parameters, fallback, sound and film timing together. Review the media pipeline before invoking `npm run media` or `npm run film` because those commands regenerate deliverables.

NOIRÉ is a fictional studio concept. The photographs were generated from an original art direction. The master, prompt records and portfolio material remain separate from the static site. The [font licenses](public/licenses) apply to the fonts. See the [asset manifest](docs/ASSET_MANIFEST.md) before reusing any artwork.

[Product brief](PRODUCT.md) · [Visual system](DESIGN.md) · [Reference analysis](docs/REFERENCE_ANALYSIS.md) · [Art direction](docs/CREATIVE_DIRECTION.md) · [Storyboard](docs/STORYBOARD.md)

[Production log](docs/GENERATION_LOG.md) · [Higgsfield checks](docs/HIGGSFIELD_INTEGRATION.md) · [Credit ledger](docs/CREDIT_BUDGET.md) · [Progress](docs/PROGRESS.md) · [Working agreements](AGENTS.md)

</details>

[![All three NOIRÉ fragrances reflected in polished stone beside the closing line, The art of being unforgettable.](docs/screenshots/1440-invitation.jpg)](docs/PORTFOLIO_CASE_STUDY.md)
