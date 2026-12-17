# Release review • 18 December 2026

The local production build and archive passed the release checks. The site is unpublished. The sources, encodes and browser captures are retained separately. There are no pending production jobs.

## Verification

| Check | Evidence |
|---|---|
| `npm run lint`, `npm run typecheck`, `npm run build` | All exited successfully. Vite emitted 17.18 kB of application JavaScript, 7.89 kB gzip. |
| `npm test` | 6 of 6 passed. Wraparound, identity at the cut, resting states, gesture intent, mesh bounds and media budgets. |
| `npm run e2e` | 29 of 29 passed in 1.3 minutes on the repeat release run. One worker, no retries. Chromium 11, Firefox 9, WebKit 9. |
| `npm run e2e -- --project=chromium --grep 'reversible camera' --repeat-each=3` | 3 of 3 passed after the reload correction. A further two full three-engine runs passed. |
| axe-core 4.14.1 | No reported violations in WCAG 2.0 and 2.1 A and AA rule sets on the reduced-motion entry page at 1440 × 900 and 390 × 844 in each engine. |
| `node scripts/contrast.mjs` | All three openings at the five requested widths met the probe thresholds. The lowest sampled ratio was 4.83 to 1 for the Emerald Veil selector at 1920. [Readings](contrast.json) |
| Archive and hosting | Tested ZIP integrity and compared all 37 files with a fresh build. Served the extracted tree with locally applied TOML headers. A 390 × 844 Chromium session opened Emerald Veil at its notes, decoded the image, returned home, changed to Rouge Éternel, played video and restored focus on Escape. No page or console errors. |

The suite ran with Playwright 1.65.2 on Fedora 45, headless Chromium 159.0.8154.6, Firefox 159.0 and WPE WebKit 27.2. The first WebKit launch lacked ICU 74 and JPEG 8. An isolated [launcher](../scripts/fedora-webkit.sh) supplied only the missing runtime libraries. No system packages changed. An earlier in-app browser navigation timed out, so Playwright supplied the browser evidence.

The nine [shared tests](../tests/experience.spec.ts) per engine include skip link, keyboard focus, anchors, mobile menu, all scents, repeated direction changes, drag during resize, landscape, reverse travel, motion preference changes, fragment reload, sound, seeking, dismissal, an unavailable WebGL context, invalid media responses and lazy image decoding. Unexpected browser errors fail ordinary scenarios. The invalid-media case allows expected resource errors. [Chromium additionally tests](../tests/chromium.spec.ts) touch swipe versus native vertical panning and a forced WebGL loss, change of scent and successful restoration.

A separate instrumented Chromium check at 1440 and 390 verified keyboard activation of Sound, a running audio context, the first oscillator moving from 110 Hz toward 130.81 Hz on Emerald Veil, keyboard shutoff and a closed context. The page requested zero further animation frames during a 500 ms idle sample at both sizes. The disabled-script check showed the static opening and the written note sets. Listening quality on real speakers remains untested.

The contrast probe registers visible strokes by comparing white and black renders, then samples the background with those strokes hidden. It uses the intended bone ink, no text shadows and thresholds of 4.5 for ordinary type and 3 for large display type. It covers resting compositions. Partial opacity, changing imagery, every possible pointer position, real assistive technology and full WCAG conformance remain outside this measurement.

## Performance

[Raw trace summary](performance.json) from `npm run measure` against the Vite production preview on 16 December. The release rebuild matched the same static files. Each viewport used one fresh headless Chromium context, DPR 1, loopback networking and no artificial throttling. Four interactions followed a 1.8 second initial collection window, then wheel input moved the camera forward and back. The optional film probe ran last.

| Viewport | Initial transfer | After interaction | LCP | CLS | Longest measured interaction |
|---|---:|---:|---:|---:|---:|
| 1440 × 900 | 548,788 B | 1,599,566 B | 208 ms | 0.000071 | 48 ms |
| 390 × 844 | 496,230 B | 1,407,020 B | 76 ms | 0.001214 | 24 ms |

The observed values fall within the brief's local targets. The interaction estimate uses the longest grouped Event Timing observation at a 16 ms threshold. The LCP candidates were the wood fragment on desktop and the portrait background on mobile. The WebGL canvas is outside that measure. These numbers cannot establish full visual readiness or predict field Core Web Vitals.

- Mean animation callback rates during switching and scrolling were 52 and 52 Hz on desktop, 59 and 60 Hz at phone size. The corresponding 95th percentile frame gaps were 33 and 33 ms, then 17 and 17 ms. The worst desktop scroll gap was 83 ms. Some frames can drop.
- A separate browser WebM probe landed at 3.0, 9.6 and 1.2 seconds in both viewports. Local seek events arrived in 14–29 ms. The interactive camera renders directly, so its response does not depend on those seek times.
- Budget tests limit a landscape set with cutouts to 650,000 bytes and each opt-in encode to 10,000,000 bytes. The initial request set contained 12 completed entries at each width.

## Visual and motion review

[Browser capture directory](screenshots) · [Portrait comparison](../assets/generated/portrait.jpg) · [Pilot](film/pilot.webm) · [Raw browser recording](film/interactions.webm) · [Promotional Reel](film/noire-reel.mp4) · [Campaign film](../public/media/film.mp4)

The 90 files include the listening and focus checks. The opening, all three scents, close approach, second pose, notes, packaging, closing and reduced-motion states were captured in Chromium at 1920 × 1080, 1440 × 900, 768 × 1024, 390 × 844, 360 × 800 and 844 × 390. The review used contact sheets and individual captures. Intermediate turns and the focused Sound control were also checked at [desktop](screenshots/1440-listening.jpg) and [phone](screenshots/390-listening.jpg) size. Menu captures cover tablet and both narrow widths. The main campaign recording predates the final explicit-fragment repair, which affects linked entry and reload.

### Composition compared with the concept

At 1586 × 992, the [design study](../assets/concept/opening.png) and [live opening](screenshots/1586-oud.jpg) use the same order, labels and relative zones. The wordmark sits at the upper left, with Collection, Scent Notes and The House centered, and Sound off at the right. The left-hand stack retains the diamond rule, classification, two-line roman and italic name, italic materials and Discover scent. The right edge carries 01 to 03. The base holds arrow rings, Scroll to explore and Play film. There is no additional copy over the opening.

The live flacon is a little squarer at the heel. Its center sits around 62% across and 46% down, tilted about ten degrees. The lower timber moves farther left and a minor amber fleck is omitted to protect the reading area. The active controls have stronger strokes. The actual camera can now move through this set. Portrait puts the product above a single line of type, compresses navigation into the menu and uses a waveform for Sound. The cue leads to Scent Notes when motion is reduced. The second [story study](../assets/concept/story.png) informed the still life, craft image and paper palette. Final text and navigation were written and tested in HTML.

### What changed in review

1. **Pilot.** A wood cutout crossed the type and fine cap lines shimmered on the phone. Applied the prop positioning class, moved the fragment, used mipmaps and corrected the type at the second pose. Checked the real Midnight Oud orbit in both directions and sampled the pilot recording.
2. **Camera and crop.** Changing motion preferences could retain second-pose copy. The landscape carton had too little room. Reset the pose marker and revised portrait placement and short-screen cropping. The first film join also swung back to the front. Recomputed yaw near the narrow side, aligned the diagonal light boundary, rendered all 288 frames again and inspected both cuts in consecutive frames.
3. **Reading and control.** Axe flagged accessible names that omitted visible numbers and sound state. Image highlights interfered with the lettering and selection rail. Added the missing labels, displaced a leaf and protected text near bright edges. Repeated axe in all engines and the 15 opening contrast probes. The menu, film and skip link retain keyboard focus cues.
4. **Media and reload.** Off-screen scenes could fetch on entry. An observer now stages the notes and carton near their sections. Measured entry transfer fell from 873,471 to 548,788 bytes on desktop and from 916,253 to 496,230 on phone. The number rail withdraws during the close-up. Added image decode assertions. One Chromium reload with a motion preference change landed at the invitation. An explicit fragment is restored after page show, excluding back and forward traversal. Repeated the failing path and the full suite.

The Impeccable review flagged the sloped editorial headings, full-bleed images, the House section label and an initially empty deferred image. The first three support the art direction. The last is verified by the browser's decoded image width after approach. Three deliberately familiar conventions remain. Arrow rings could carry a pattern from the ribbed cap, the menu could show tiny material previews and the underlined action could echo the carton foil. The present controls leave room for the glass and preserve recognizable keyboard and touch targets.

### Comparison

| Dimension | Reference and V1 | Observed in V2 |
|---|---|---|
| Product and camera | The [reference](REFERENCE_ANALYSIS.md) holds a central object during quick changes. V1 keeps the glass tied to its wooden support during the approach. | The heel, cap, background and debris shift relative to one another. The [macro](screenshots/1440-macro-0.5.jpg) resolves to a [second position](screenshots/1440-universe.jpg) and reverses on scroll. |
| Material and depth | The reference uses large fruit at several depths. V1 has cohesive photographic reflections at rest. | One front texture and a beveled mesh keep the inscription stable. Cedar moves across the lens, leaves lift and petals descend. The narrow side extrapolates the front edge. A manufacturer-supplied model would give more evidence for that view. |
| Timing and continuity | The Reel has abrupt bursts of color and faster cuts. V1 dissolves between stills. | The [outgoing face](screenshots/1440-turn-2.jpg) turns through a [lit edge](screenshots/1440-turn-3.jpg) in a roughly one-second change. The name disappears during the cut. The three worlds use contrasting materials and a shared focal point. |
| Interaction and mobile | The filmed screen cannot establish gesture reliability or reverse travel. | A real swipe, a tap, camera travel, a key change and an opened note appear in the recording. Portrait crops keep the cap below the menu. Reversal, repeated input and focus have independent test coverage. |
| Campaign value | The reference demonstrates immediate visual recognition. V1 establishes the three-scent premise. | Product study, carton, optional film, live selector and recorded walkthrough give a prospect several ways to evaluate the work. The fictitious brand makes no sales claims. There is no audience or conversion study. |

### Encodes and limits

FFprobe and a full FFmpeg decode reported no corrupt frames for the pilot, the original interaction recording, the final Reel and both campaign encodes. Visual inspection sampled the 12-second film at 3 fps and examined the cuts around frames 90–101 and 186–197. The 22.48-second Reel was sampled across its length and at 10 fps around the turn. Sampling does not amount to human inspection of every frame.

- The campaign edit uses VP9 WebM and H.264 MP4, 1280 × 720 at 24 fps. The silent portrait walkthrough uses a 540 × 960 browser source at 25 fps and a 1080 × 1920 H.264 distribution copy. A higher device scale produced gray padding. A 1080 CSS pixel viewport shrank the controls and text relative to the product. Both alternatives were rejected.
- The flacon supports the intended camera arc. The side is inferred and the rear is unmodeled. The source image limits macro detail. Smoke and silk are composited still plates. There is no volumetric smoke or fluid simulation.
- Phone sizes, touch and orientation are emulated. A physical iOS and Android pass, human screen-reader review, a live host, throttled mobile networks and field telemetry were unavailable in this release. WPE WebKit is distinct from Safari on a device. The next external validation would be to repeat the deep link, swipe, focus and playback checks on a staging URL and physical phones.
