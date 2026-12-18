# Movement and interaction

## From finger to glass

The 1.08 second opening accepts input immediately. Previous, next, a numbered stop, Left or Right, drag and touch share one signed position in [collection.ts](../src/collection.ts). Integers are the three scents, wrapping in either direction. The distance to the nearest integer drives rotation, material travel and lettering. A drag can reach 0.47 of a turn on either side of its starting stop. The crossing only happens on release. A small counter-rotation takes up the initial movement. Pausing holds the pose. Pulling back retraces it.

A committed swipe travels at least the smaller of 68 px and 12% of the stage width, and moves at least 1.25 times as far horizontally as vertically. Vertical panning stays native. A cancelled or short gesture returns to the stop. Each release continues from the rendered pose. A full turn into Midnight Oud takes 1,180 ms, Emerald Veil 1,080 ms and Rouge Éternel 1,290 ms. A partial turn uses a shorter interval.

## Passing the edge

The director prepares a neighbouring scene on demand. It waits for the environment, glass and four fragments to finish decoding or fail. A very slow response can defer the change. The existing selection stays visible and the visitor can supersede the request. A token prevents an old completion from winning. The current and prepared sets trade roles at the cut.

The glass turns edge-on. Two masked, magnified strips of the outgoing and incoming photographs meet in a moving seam. The shader draws the colour towards warm crystal at the bevel. The master already has a perspective view of its cap, so its extra rotation tapers to zero at the seam. This keeps the rim from changing slope in one frame. Ingredients recede at different depths. Wood pivots, leaves lift, and petals turn in a tighter arc over the silk.

At the half step the type is invisible and its link is unavailable. One update sets the label, texture, ingredients, selector, material study, URL and optional chord. The incoming inscription appears as the new face settles. The two magnifying strips leave the document.

## Scroll and return

A sticky 100svh stage uses 160svh of additional travel. A sine-squared pulse brings the camera up to about three times scale. A signed sinusoid alternates the visible sides. Copy withdraws and the number rail retires for the macro. At the second pose, the flacon stands on the left with text on the right. Portrait keeps the bottle above the copy. Scrolling up inverts the same functions.

[story.ts](../src/story.ts) follows each section's distance from the viewport with no additional sticky sections. The selected fragment turns across the still life. An open note changes the focus within that photograph. A highlight crosses the paper and the outer bottles separate on the approach to the last image. Layout changes refresh the measurements.

## Limits

Pointer offsets ease to rest. Idle frames stop. Pixel ratio is capped at 1.75 and the buffer at 1,152 px, or 1,400 px during a close-up. Context loss restores the photographic silhouette. Reduced motion removes the intro, extended travel, parallax and animated switches, including decorative indicators. Selection still waits for the incoming media. Escape dismisses the menu or film. Sound is opt-in, generated locally and suspended in a hidden tab. The native film player has its own timeline. Smoke and silk move through camera travel over photographs.
