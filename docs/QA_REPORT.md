# NOIRÉ V2 · Release review · 18 December 2026

[Comparison viewer](refinement/compare.html) · [Matched recordings and stills](refinement/REVIEW.md) · [Interaction Reel](film/noire-reel.mp4) · [Portfolio](PORTFOLIO_CASE_STUDY.md) · [Deployment](DEPLOYMENT.md)

The original release is preserved at Git tag `v2-before-refinement` (50288b6), including the earlier QA report. The refined site is local and unpublished. The static package contains only the build. Source photographs, prompts, portfolio recordings and test evidence remain outside it.

## Verification

| Check | Result |
|---|---|
| `npm run lint`, `npm run typecheck`, `npm run build` | Passed. Vite 8.4.2 built 20.24 kB of application JavaScript, 9.26 kB gzip, and 19.58 kB of CSS, 5.95 kB gzip. The original JavaScript was 17.18 kB, 7.89 kB gzip. No dependency change. |
| `npm test` | 8 of 8 passed. Wraparound, inscription at the cut, resting poses, swipe intent, mesh bounds, media budgets, held turns and stale decode. |
| `npm run e2e` | 44 of 44 passed in 2.0m. Chromium 16, Firefox 14, WPE WebKit 14. A previous command was interrupted during WebKit. These totals are from the complete rerun. |
| `npm run e2e -- --grep 'the static campaign'` | 3 of 3 passed. Scripts disabled, at 390 and 1440 in each engine. |
| axe-core 4.14.1 | No violations reported by WCAG 2.0 and 2.1 A and AA rules on the reduced-motion entry page at 1440 × 900 and 390 × 844 in each engine. |
| `node scripts/contrast.mjs` | [21 of 21 compositions](contrast.json) met the thresholds. The lowest sampled ratio was 4.88 to 1 on the Midnight Oud sound control at 390 × 844. |
| `npm run capture` | 148 browser stills including seven intermediate frames at each of seven widths. |
| `unzip -tq noire-v2-static.zip` | Passed. All 41 files matched the build byte for byte. The extracted copy passed a separate Chromium check with the configured headers. |

Playwright 1.65.2 ran on Fedora with one worker and zero retries. The optional [isolated launcher](../scripts/fedora-webkit.sh) supplied ICU 74 and JPEG 8 for WPE WebKit. It changes no system packages. The [shared scenarios](../tests/experience.spec.ts) include direct entry, focus, menu, all scent controls, rapid reversal, interrupted drag, resize, orientation, vertical travel, reduced motion at runtime, deep links, reload, film seeking and dismissal, audio, WebGL and media failure, deferred photos, group shot and return. Unexpected console and page errors fail ordinary scenarios. Deliberate media failure permits expected resource errors. [Chromium](../tests/chromium.spec.ts) also exercises touch intent and loss and recovery of the WebGL context.

The archive check opened Emerald Veil at its notes, decoded the photograph, returned home, switched to Rouge Éternel, verified active glass rendering, played the film, and restored keyboard focus on Escape. No console or page errors were observed. Root and query HTML returned 200. MP4, WebM, the glass and the finishing print served the requested 101-byte ranges with 206 and expected content types.

## Findings and corrections

- The prototype exposed a discontinuity at release. A single signed turn now follows the pointer. An independent review caught a cap rim flip, a moving indicator in reduced motion, an early change before decode and a hidden link that stayed active. The reviewer rechecked all four fixes. [The review shows the affected frames](refinement/REVIEW.md).
- The first extended run passed 38 of 41 scenarios. The new held-drag test counted only relative image source attributes, while equivalent URLs appeared in relative and absolute form. The corrected assertion checks the exact pair of resolved URLs. The existing checks were retained. All 41 subsequently passed, including a repeat after the contrast adjustment.
- The Emerald Veil selector at 1280 × 720 read 4.47 to 1 after the typography changes. A small increase in the right edge shading brought it to 5.79. The probe compares white and black renders, then measures the pixels behind visible strokes using the intended bone ink with text shadow removed. It checks 4.5 for ordinary type and 3 for large headings. The results cover resting states, with no assertion about every intermediate opacity or pointer position.
- A follow-up check used the visible paragraph inside the no-script fallback because the parent text matcher omitted it. Screenshots exposed inactive controls and an empty carton image. The generated stylesheet took precedence over the fallback. The static version now hides unavailable actions, keeps the native Discover link and loads the material, carton and closing images. See [phone notes](refinement/after/390-static-notes.jpg), [desktop carton](refinement/after/1440-static-house.jpg) and [phone closing](refinement/after/390-static-invitation.jpg). This adds one scenario per engine.
- A separate Chromium check focused Sound and pressed Enter. The context ran and the first oscillator changed from 110 to 130.79 Hz when Emerald Veil settled. Space closed the context. During a further 500 ms at rest the app requested zero frames at both 1440 and 390. This checked signal state, with no listening test on physical speakers.

## Local measurements

The [original build](refinement/before/performance.json) and [final build](performance.json) used the same `npm run measure` script in headless Chromium 159.0.8154.6, DPR 1, one fresh context per size, loopback network and no artificial throttling. Each sample includes 1.8 seconds before input, three clicks, a keyboard selection, forward and reverse wheel input, then a separate seek test. Counts include request overhead. The optional film is excluded from the transfer columns.

| Build and viewport | Initial transfer | After switching and scroll | LCP | CLS | Longest interaction | Switching / scroll |
|---|---:|---:|---:|---:|---:|---:|
| Original, 1440 × 900 | 548,788 B | 1,599,566 B | 208 ms | 0.000071 | 40 ms | 56 / 54 Hz |
| Original, 390 × 844 | 496,230 B | 1,407,020 B | 68 ms | 0.001214 | 24 ms | 59 / 60 Hz |
| Refined, 1440 × 900 | 551,636 B | 1,602,414 B | 228 ms | 0.000073 | 40 ms | 57 / 54 Hz |
| Refined, 390 × 844 | 499,078 B | 1,409,868 B | 152 ms | 0.001233 | 24 ms | 59 / 60 Hz |

The refined run meets the brief's numerical targets under these conditions. Initial transfer increased by 2,848 bytes on desktop and 2,848 bytes on phone. Both finished 12 requests including the document before interaction. These single samples include normal run-to-run variation.

- Chromium selected oud-0.webp on desktop and oud-small.webp on phone as the largest contentful paint. The WebGL canvas is outside that measurement. The interaction estimate takes the longest grouped Event Timing duration with a 16 ms reporting threshold. The script observed 4 groups on desktop and 4 on phone. This is a local proxy for INP. Field Core Web Vitals remain unmeasured.
- Rates measure intervals between animation callbacks and include settling time. They cannot establish displayed frame rate. Desktop 95th-percentile gaps were 17 ms switching and 33 ms scrolling, with a worst gap of 83 ms. Phone values were 17 and 17 ms, with a worst gap of 50 ms. Occasional missed frames are possible.
- WebM seek events arrived in 14–32 ms for 3.0, 9.6 and 1.2 seconds across the two local sessions. Only the opt-in film depends on video decoding.

### Repeat visits to the same scenes

`node scripts/profile.mjs <output.json>` collects a separate run with forced garbage collection before each sample. The browser makes three switches, then visits the second pose, notes, packaging, invitation and opening twice in total. Compare the [original](refinement/before/profile.json), [prototype with full-size closing plates](refinement/motion/profile.json) and [release](refinement/after/profile.json).

| Build and width | DOM image estimate, entry → last | JS heap, first → second tour | Nodes, first → second | Listeners, first → second | Long tasks, count / max | Long animation frames, count / max |
|---|---:|---:|---:|---:|---:|---:|
| Original, 1440 | 14.97 → 24.87 MiB | 1,078,332 → 1,101,132 B | 481 → 481 | 44 → 44 | 7 / 103 ms | 1 / 51 ms |
| Original, 390 | 11.27 → 21.17 MiB | 1,081,692 → 1,102,016 B | 478 → 478 | 44 → 44 | 6 / 72 ms | 2 / 53 ms |
| Refined, 1440 | 14.97 → 28.27 MiB | 1,179,112 → 1,202,472 B | 514 → 514 | 60 → 60 | 8 / 110 ms | 2 / 59 ms |
| Refined, 390 | 11.27 → 24.57 MiB | 1,174,736 → 1,197,184 B | 511 → 511 | 60 → 60 | 4 / 72 ms | 0 / — |

The estimate counts four bytes per pixel of distinct current DOM image sources. It excludes CSS backgrounds, detached staged images, canvas buffers, browser caches and GPU allocations. Smaller finishing prints removed about 8.6 MiB from the prototype at both sizes. The final composition adds about 3.4 MiB over the original tour. Node and listener counts stabilized after the first circuit. The heap changed slightly. Two circuits cannot rule out a long-session leak. Long tasks here can include instrumentation and forced collection.

One WebGL draw uses a static mesh and one mipmapped texture. A low-power context preference, a 1.75 pixel ratio cap and 1,152 px normal or 1,400 px macro limits bound the buffer. This is a workload description. Direct GPU utilization, VRAM use and energy consumption were not measured.

## Browser and film evidence

The [capture directory](screenshots) includes 1920 × 1080, 1440 × 900, 1280 × 720, 768 × 1024, 430 × 932, 390 × 844 and 360 × 800, plus 844 × 390 landscape and the 1586 × 992 opening. Review included contact sheets and individual frames of the opening, both turn directions, close approach, second pose, material selection, film, packaging, end, reduced motion and keyboard focus on [desktop Sound](screenshots/1440-listening.jpg) and [phone Sound](screenshots/390-listening.jpg).

`node scripts/tour.mjs <directory>` captured the matched mouse and touch tours. Both refined runs ended at scroll position zero with document widths of 1280 and 390 respectively. The [recordings](refinement/REVIEW.md) include a swipe or drag, a second selection, wraparound, rapid reversal, Vanilla opened, the campaign close and the return. `npm run record` captured an independent 24.68-second interaction Reel. The 540 × 960 browser source at 25 fps is scaled with Lanczos to 1080 × 1920 H.264. No frame interpolation, added soundtrack or substituted product shots.

The comparison viewer was checked locally at 1340 × 820 and 390 × 844 in Chromium. Both recordings played and paused with the keyboard. The range control reached 17.6 seconds in both recordings and replayed from the end. Neither width had horizontal overflow or browser errors.

FFprobe and full FFmpeg decodes with error termination passed for all four matched tours, the original portrait recording, the Reel and both 1280 × 720 campaign encodes. The twelve-second campaign film has 288 frames at 24 fps. Review sampled it at 3 fps and inspected consecutive frames at both joins. Its opening and closing fade are intentional. The optional player has a poster. The Reel was sampled across the full duration and at 12 fps around the first turn. The tours and Reel were recorded with scripts enabled before the static fallback correction. That change preserved the scripted visuals. Sampling does not establish human review of every frame.

## Limits and next validation

All 13 original PNGs and prompt files are unchanged. The cap and face use the master. The narrow sides are inferred from its bevels. There is no modeled rear, fluid simulation or volumetric smoke. A very slow image response may delay a change while leaving the previous selection available. When a requested file fails, its layer can be absent. Navigation and text remain usable.

No known blocking defect remains in the tested local release. Physical iOS and Android hardware, a human screen-reader pass, assistive input on those devices, a live CDN, constrained mobile networks and field measurements remain unverified. WPE WebKit is a local engine check. If staging is authorized, repeat deep entry, swipe, focus, playback and timing on physical devices before public release.

## V2.1.0 · 18 December 2026
npm run lint, npm run typecheck, npm test (8/8), npm run build and npm run e2e (44/44, optional Fedora wrapper, 2.2 minutes) passed. npm audit returned 0 vulnerabilities. Extracted 44 files, 15,568,717 bytes zipped. 21 contrast probes minimum 4.88. Desktop/phone local LCP 248/164 ms. No known release blocker. Live hosting and devices untested. Use public/_headers for manual and connected builds. Older archive statistics above are historical.

## Private downloads · 22 December 2026

**Scope.** The repository moved to [Oussema-gif/NOIRE](https://github.com/Oussema-gif/NOIRE) with visibility unchanged. The website remains unpublished. [Offline downloads](https://github.com/Oussema-gif/NOIRE/releases/tag/demos-2.1.0) are separate from the HTTP build. The production measurements above refer to earlier builds.

| Check | Result |
| --- | --- |
| `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` | Passed. 8 of 8 unit tests. The normal build does not include the offline texture script. |
| `npm run e2e` with the local Fedora launcher | 44 of 44 in 1.9 minutes. Chromium 16, Firefox 14, WebKit 14. One worker, no retries. |
| `npm run demos` and `unzip -tq` on each output | Both ZIPs passed. Collection contains 42 files, comparison 11. No source plates, private desk, configuration secrets or dependencies were packaged. |
| Local file playback with the network disabled | Chromium, Firefox and WPE WebKit at 1440 × 900 and 390 × 844. All six collection runs and six viewer runs passed. |
| README | GitHub's Markdown renderer retained the wordmark, picture sources and three expandable guides. In local previews of that output at 1000 and 390 px, all six images loaded, the reduced-motion preview selected the still, and all 51 repository link occurrences resolved. The three dev URLs selected the expected scents, including direct entry to Rouge Éternel notes. |

Browser plugin not available. The project Playwright installation opened the extracted files directly, verified the page titles and headings, switched all three scents, opened sound and the film, checked Escape focus, read Vanilla and confirmed the closing images. Both players in the comparison advanced, paused and sought to 17 seconds. No outgoing HTTP requests or page errors were observed in the final offline pass. Chromium logged GPU readback warnings during desktop screenshot capture. The visual check covered the entry, turn, listening state, close-up, reverse scroll, notes and final composition at both widths.

The first local build loaded the images but Chromium and WebKit blocked the masks used for reflected highlights. The downloadable build now embeds the three masks alongside the three WebGL textures. Firefox also reported a lookup of an empty section ID, fixed by checking the fragment first. The checks above were repeated on the corrected archives.

For a manual repeat, extract both downloads, disconnect from the network, and open each `index.html` in a desktop browser. A ZIP preview cannot load its sibling files. Use a WebM-capable browser for the comparison. The sizes emulate phones and do not establish support for every mobile file viewer or real device.

## Public access check · 22 December 2026

After the visibility change, `gh api repos/Oussema-gif/NOIRE` returned public visibility and Pages disabled. An unauthenticated `curl -q -fsSL` request returned HTTP 200 for the repository. With `--range 0-15`, both demo ZIPs and both MP4 files returned HTTP 206 and 16 bytes each without credentials. This verified download access. The application and release binaries are unchanged.
