# Asset manifest

Priority order reflects the pilot gate. Every input is stored locally with its prompt and provenance in [the log](GENERATION_LOG.md).

| Order | Input or process | Delivery | Use |
|---|---|---|---|
| 1 | assets/concept/opening.png | internal | composition, typography, lighting, control hierarchy |
| 2 | assets/source/master.png | media/{oud,veil,rouge}-glass.webp | shared RGBA silhouette and front material, reflected side, closure and fallback |
| 3 | assets/source/oud.png and oud-matter.png | media/oud.webp, oud-small.webp, oud-0 through oud-3 | incense, cut wood, two resin glints |
| 4 | assets/concept/story.png and first working WebGL orbit | docs/film/pilot.webm | validate framing and motion before producing remaining sets |
| 5 | veil.png and veil-matter.png | equivalent veil files | forest, leaves, drops |
| 6 | rouge.png and rouge-matter.png | equivalent rouge files | oxblood silk and individual petals |
| 7 | house.png, notes-*.png | media/house.webp and notes-*.webp | carton, macro materials and expandable notes |
| 8 | scripts/film.mjs | media/film.webm, film.mp4, poster.jpg | revised opt-in short and frame at 0.92 seconds |
| 8a | scripts/media.sh and the three approved glass prints | media/{oud,veil,rouge}-print.webp | 480 px wide closing bottles, reflections and silhouette masks |
| 9 | scripts/capture.mjs, record.mjs and boards.sh | docs/screenshots, docs/film, assets/generated | browser proof, genuine Reel, moodboard and product studies |

The moodboard is [materials.jpg](../assets/generated/materials.jpg), the registration print is [family.jpg](../assets/generated/family.jpg) and the orbit sheet is [reference.jpg](../assets/generated/reference.jpg). Rebuild the contact prints with `bash scripts/boards.sh` after capturing.

Only dist is for hosting. The web bundle uses original generated imagery, original WebGL work, original synthesized tones and local OFL fonts. Font notices are in public/licenses. The baked label uses a DejaVu Sans rasterization. No font software for it is redistributed. The original Reel, V1 photography and third-party music are excluded. This is a speculative brand exercise, with no trademark or exclusivity clearance. A commercial adaptation needs client approval of the identity, imagery, generated-media usage terms, formula descriptions and packaging. No broad license of this project is implied by the fonts' licenses.
