# NOIRÉ • Refinement review

[Play both versions side by side](compare.html) · [Watch the portrait Reel](../film/noire-reel.mp4)

Open the local comparison in a WebM-capable browser. Select Desktop or Phone and use the shared play button and timeline. Try 17 seconds for the closing shot. The two recordings keep their real durations.

The untouched release is tagged `v2-before-refinement` at 50288b6. Each tour opens a cold context, drags or swipes through the first turn, uses the arrow for the next, wraps, reverses rapidly, scrolls to the second pose, opens Vanilla, reaches the closing frame and retraces the page. `node scripts/tour.mjs <directory>` captures a desktop and phone pair from the production preview. These are real time captures, so compare motion by event, allowing for rendering and input latency.

## Audit before editing

| Observation | Visual impact | Interaction impact | Effort | Additional credits |
|---|---|---|---|---:|
| Drag lean is discarded at release, the closing edge uses a screen-centered flash, and first and second views have different glass positions | High | High | High | 0 |
| The still does not respond to a note. Centered text moves on expansion. | High | Medium | Medium | 0 |
| The product leaves the final screen entirely | High | Medium | Medium | 0 |
| The folded petal overlaps crimson silk, with an identical arc to the timber | Medium | Medium | Medium | 0 |
| Small control lettering and a transparent keyboard outline on the portrait scroll cue | Medium | High | Low | 0 |
| The next picture may be created again at the cut. Tight repeated input and slow decode need specific checks | High | High | Medium | 0 |

The source directory contains 11 accepted plates plus two design studies generated with the built-in image tool. There are no paid Higgsfield assets in the release. The original reference holds a stable product amid fast changes of environment and punctuation from fruit. The campaign short has a close study of each face. Its timeline cannot follow an interrupted drag. Keep it as an independent film. Lock the three fronts and use the existing transparent imagery for a local group shot. This preserves fine print and avoids introducing a fourth, inconsistent bottle.

### Pass 1 • Framing the materials

The first change sets the material names in a larger italic hand, fixes the start of the column and moves the live image toward the open material. A separate, suspended fragment links to the opening. Bottom-left type identifies which scent is being studied. The mobile crop keeps the photograph above the reading surface. Rouge stands three degrees straighter to show more silk between heel and petal. The closing portrait balances one forward bottle against two smaller bottles, with reflections aligned at their heels. Compare the retained [first notes pass](art/390-opened.jpg) and [first closing pass](art/1280-end.jpg) with the [original](before/1280-end.jpg).

### Motion plan

The single focal event is the change in light that travels through the bevel. The drag, intermediate plate, light direction, inscription visibility and material exchange must read from one continuous position. On release preserve the pose. Change the world while the face is edge-on. Use a small number of clipped image layers only during the change, and a color response in the existing shader. Keep manual scrolling native. Later scenes will use only the measured approach to the viewport. Show the resting composition directly when the visitor requests reduced motion.

### Pass 2 • Holding the edge

A partial drag now holds the actual turn. Pull back through the same positions or release and the scene continues from the last pose. Two slivers of magnified scenery track the bevel until the new face appears. The inscription leaves with the old face. The prepared glass and fragments enter together. The paper highlight and the spacing of the three bottles in the closing shot follow native scroll in both directions.

The first prototype raised the cap into navigation and washed out the material with a broader light. Reducing the lift, magnification and light restored clearance. The retained prototype stills show [early travel](motion/1280-2.jpg), [the approach](motion/1280-4.jpg) and [a held edge](motion/1280-6.jpg). Compare the [same hold on a phone](motion/390-6.jpg).

### Pass 3 • The last frame of the turn

A separate reviewer examined the recordings, consecutive frames and implementation for motion, brand consistency, responsiveness and client presentation. Four issues were reproduced, repaired and rechecked.

| Observation | Correction and evidence |
|---|---|
| The cap rim changed slope at the instant the facing side changed. | The cap projection returns to centre at the edge. Compare [desktop before](motion/cap1280.jpg) and [after](motion/capFinal.jpg), then [phone before](motion/cap390.jpg) and [after](motion/phoneFinal.jpg). |
| A 400 ms indicator animation survived reduced motion. | Suppress pseudo-element transitions too. Compare [normal](motion/full.jpg) and [reduced](motion/reduced.jpg). The reduced-motion test counts active animations. |
| The instant change could show the new name before the glass was ready. | The same preparation step now guards both paths. A delayed response leaves the previous selection available until decode or another request. |
| A link accepted input while its label was invisible during a hold. | Hide the action during the gap. Keyboard access returns with the label. |

The reviewer confirmed all four corrections. A separate security review found no material issues in the changes. Automated tests and local review cannot establish live-host security or device performance.

For Rouge Éternel the petals now turn through a tighter arc, in the opposite direction to the green fragments in the material study. The new face settles over 1.29 seconds. The [phone view](after/390-rouge.jpg) leaves a strip of silk between the heel and the lower petal. The original artwork and liquid grade remain intact.

A second contrast check after the type adjustments found a highlight behind the Emerald Veil numbers at 1280 × 720. Local edge shading raised the sampled minimum there from 4.47 to 5.79. The original arrow rings, menu and disclosure marks remain familiar. Keeping their outlines simple gives the product more space and preserves recognizable touch targets.

The full-size bottles in the [prototype group](motion/profile.json) raised the desktop image estimate to 36.87 MiB. Dedicated prints bring it down to 28.27 MiB. The [QA report](../QA_REPORT.md) compares both final viewports with the original and describes the limits of that estimate. The [credit ledger](../CREDIT_BUDGET.md) records zero paid work. All new media came from existing source plates or the working website.

## Matched recordings

| Input | Original V2 | Refined V2 |
|---|---|---|
| Mouse and keyboard, 1280 × 720 | [Desktop recording, 22.32 s](before/1280.webm) | [Desktop recording, 22.76 s](after/1280.webm) |
| Emulated touch and keyboard, 390 × 844 | [Phone recording, 22.36 s](before/390.webm) | [Phone recording, 21.80 s](after/390.webm) |
| Local timing and transfer | [Original run](before/performance.json) | [Release run](after/performance.json) |
| Two repeated tours | [Original profile](before/profile.json) | [Release profile](after/profile.json) |

## Matched stills

The captures use the same browser size and input sequence. The turn is sampled after the same delay, so the pose can differ with pacing. The last two rows isolate the changes to the material crop and closing shot.

| Moment | Original V2 | Refined V2 |
|---|---|---|
| Opening | ![Original opening](before/1280-hero.jpg) | ![Refined opening](after/1280-hero.jpg) |
| Emerald to Rouge | ![Original turn](before/1280-turn.jpg) | ![Refined turn](after/1280-turn.jpg) |
| Rouge Éternel | ![Original Rouge](before/1280-rouge.jpg) | ![Refined Rouge](after/1280-rouge.jpg) |
| Vanilla opened | ![Original notes](before/1280-opened.jpg) | ![Refined notes](after/1280-opened.jpg) |
| Closing frame | ![Original closing](before/1280-end.jpg) | ![Refined closing](after/1280-end.jpg) |

| Phone | Original V2 | Refined V2 |
|---|---|---|
| Vanilla opened | ![Original phone notes](before/390-opened.jpg) | ![Refined phone notes](after/390-opened.jpg) |
| Final composition | ![Original phone closing](before/390-end.jpg) | ![Refined phone closing](after/390-end.jpg) |

[Portfolio presentation](../PORTFOLIO_CASE_STUDY.md) · [Technical case study](../TECHNOLOGY_DECISIONS.md) · [Release checks](../QA_REPORT.md)
