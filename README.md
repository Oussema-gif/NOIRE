# NOIRÉ V2

[Portfolio case study](docs/PORTFOLIO_CASE_STUDY.md) · [Interaction Reel](docs/film/noire-reel.mp4) · [Campaign film](public/media/film.mp4) · [Browser captures](docs/screenshots) · [QA report](docs/QA_REPORT.md)

![Midnight Oud opening at 1440 by 900](docs/screenshots/1440-oud.jpg)

An interactive campaign for a fictional fragrance house. Someone arriving from a short campaign video can compare three scents, follow the cut of the glass and open individual notes. Midnight Oud, Emerald Veil and Rouge Éternel share one bottle. Each has its own light, materials and movement.

## Run locally

Use Node 22.13 or later in the 22 series, or Node 24 or newer. The verified environment used Node 22.23.2 and npm 10.9.8. From the project root run

```sh
npm ci --ignore-scripts
npm run dev
```

Open the address Vite prints. For a [production preview](http://127.0.0.1:4173/), use

```sh
npm run build
npm run preview -- --host 127.0.0.1 --strictPort
```

Serve only `dist/` over HTTP at a domain root. The accepted artwork and film are already in `public/`. No account, environment file, keys, media generation or server application are required. See [deployment and rollback](docs/DEPLOYMENT.md).

## Explore

- Move the pointer over the glass. Scroll into the bevel and back out, or choose **Scroll to explore** for the second pose.
- Swipe, drag, press Left or Right, use the arrow buttons or select 01, 02 or 03. Link directly with `?scent=oud`, `?scent=veil` or `?scent=rouge`. Append `#notes` or `#house` to land at that section.
- Use Tab to reach the skip link. Enter or Space opens a note. Escape closes the mobile menu or film. Sound starts only by request. The film and Reel are silent.
- Reduced motion removes the long camera move and uses direct changes. Without WebGL, the isolated photograph follows the composition. With scripts disabled the opening and a written list of all three compositions remain.

## Check a build

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run e2e
```

Browser checks use a single worker and the three Playwright engines. On a supported host without the matching browsers, use `npx playwright install chromium firefox webkit` after installing the pinned dependencies. The tests start preview or reuse an existing server on port 4173. Stop an unrelated server on that port before testing. A development server serves different assets.

For evidence capture, leave production preview running in another terminal. The following commands replace the corresponding local reports and recordings. Run them separately. The default URL can be overridden with `BASE_URL`.

```sh
npm run measure
node scripts/contrast.mjs
npm run capture
npm run record
bash scripts/boards.sh
```

For a new product master, see [the media pipeline](docs/MEDIA_PIPELINE.md) before using `npm run media` or `npm run film`. Those tasks use ImageMagick and FFmpeg. Normal builds never overwrite the source art or invoke generation services.

### Troubleshooting

- A flat bottle usually means the browser lacks WebGL 2 or the graphics context failed. Check the front image, arrow keys and note selection first. The renderer can recover from context loss.
- A missing film calls for checking the host's media MIME types, range support and both encodes in `dist/media`. Use HTTP rather than opening a file directly.
- On Fedora 45, Playwright WebKit build 2388 needed ICU 74 and JPEG 8. The optional [launcher builder](scripts/fedora-webkit.sh) verifies two pinned packages, extracts libraries in a private directory and changes no system packages. Only for that combination, with the matching Playwright cache already present, run

```sh
helper="$PWD/scripts/fedora-webkit.sh"
wk="$(mktemp -d)"
(cd "$wk" && bash "$helper") && WEBKIT_EXECUTABLE="$wk/browser" npm run e2e
```

## Adapt the campaign

| Responsibility | Source |
|---|---|
| Document, links, typography and responsive composition | index.html and src/style.css |
| Three scent records, text, positions and gesture thresholds | src/scents.ts |
| Signed transition position and media staging | src/collection.ts |
| Input, accessibility, focus, section navigation and audio | src/gesture.ts, src/ui.ts and src/sound.ts |
| Frame scheduling, current selection, history and lifecycle | src/main.ts |
| Camera, lighting, mesh and texture registration | src/director.ts and src/glass.ts, .vert and .frag |
| Production, capture and verification | scripts/, tests/ and src/collection.test.ts |

Start with a rights-cleared product view and its exact inscription. Register its contours and cap against the mesh, prove one turn and one reverse close-up on phone and desktop, then produce the remaining atmospheres. Change the names, alt text, links, film synopsis, static fallback and notes together. Three scents are built into the selector, sound and film timing. A different collection size needs corresponding code and test changes.

## Studio records

- [Product](PRODUCT.md), [design system](DESIGN.md), [reference analysis](docs/REFERENCE_ANALYSIS.md), [direction](docs/CREATIVE_DIRECTION.md) and [storyboard](docs/STORYBOARD.md)
- [Technical case study](docs/TECHNOLOGY_DECISIONS.md), [motion system](docs/MOTION_SYSTEM.md) and [media pipeline](docs/MEDIA_PIPELINE.md)
- [Asset manifest and rights](docs/ASSET_MANIFEST.md), [generation log](docs/GENERATION_LOG.md), [Higgsfield discovery](docs/HIGGSFIELD_INTEGRATION.md) and [credit ledger](docs/CREDIT_BUDGET.md)
- [Release checkpoint](docs/PROGRESS.md) and [working agreements](AGENTS.md)

This independent concept uses built-in image generation and local rendering. The available Higgsfield workspace balance was zero. No paid jobs were submitted. The V1 directory and reference footage are outside this project.
