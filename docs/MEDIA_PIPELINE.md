# Rebuilding the media
All necessary output is already in public/media. A normal build never submits a job or re-encodes a frame.

1. Each PNG under assets/source or assets/concept has a sibling prompt. Keep the accepted files. Repeating a prompt will not reproduce pixels. See GENERATION_LOG.md for conditioning order. The full desktop mock and secondary board stay outside dist.
2. With ImageMagick 7, Fontconfig and DejaVu Sans installed, run `npm run media`. The script limits threads, levels alpha on the transparent product, grades the region below y413 while retaining the cap and typesets the scent and category at y750 and y1026. For the closing shot, each lettered glass plate is resized to 480 px wide and encoded at WebP quality 90. One file supplies both the bottle and its reflection. It cuts each ingredient sheet into four independent WebPs. Review on both light and dark mattes. Only the three light plates have portrait crops. At typical viewing distances the glass is sharp. Optical zoom is limited by the source resolution.
3. `npm run film` starts a private Vite server on port 5160, uses Chromium with WebGL 2, and samples the same geometry at 24 fixed poses per second. It writes a reference sheet, sequential stills to .work/frames, and a silent 1280 × 720 WebM and MP4. Supply FFmpeg with libvpx-vp9 and libopenh264 encoders. No live microphone, key or GPU farm. The twelve-second edit spends four seconds per scent. Close on the name, move down to the heel, then come back to the name. Both joins turn through the narrow edge. The script extracts a 97,657 byte JPEG from the MP4 at 0.92 seconds. The native player requests the poster and a supported video only when the visitor opens the film. Both encoders have a maximum 24-frame keyframe interval for seeking.
4. Rebuild and preview the site, then run `npm run capture`, `npm run record`, `npm run measure` and `node scripts/contrast.mjs` sequentially. The capture and record scripts use a real Chromium browser. See the [recording options](https://playwright.dev/docs/videos) and [browser context settings](https://playwright.dev/docs/api/class-browser) for the distinction between viewport and recording dimensions. A touch swipe, a tap, a scroll, a key and a disclosure produce the portrait edit. The 540 × 960 recording is scaled to 1080 × 1920 using Lanczos for distribution. The encoded raster is larger than the original recording. Runtime and duration vary with machine speed.
5. Check the deliverables using FFprobe and FFmpeg. A compact review command follows.

```sh
ffprobe -v error -show_streams -show_format public/media/film.webm
ffmpeg -v error -threads 2 -i public/media/film.mp4 -f null -
ffmpeg -i public/media/film.webm -vf 'fps=3,scale=192:-2,tile=6x6' -frames:v 1 .work/contact.jpg
```

Budget a maximum of 650 kB for a single landscape set and 10 MB for each optional film encoding. Unit tests enforce both. No decoded sequence in the browser. Derived frames are temporary. Copying only dist avoids shipping source boards, captures, prompts, original recordings, dependencies or reference footage.
