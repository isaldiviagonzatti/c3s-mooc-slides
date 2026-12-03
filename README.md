# C3S Weatherman Slidev template

Run `npm ci` and `npm run dev` in this folder. Open the local URL printed by Slidev. `npm run build` creates a static browser build in `dist`.

Edit `slides.md` to build a clip. The sample deck demonstrates the four recording layouts. It uses the clip topic and has placeholders for the presenter and narration.

| Layout | Use |
| --- | --- |
| `title-card` | Opening card with title, presenter and affiliation |
| `weatherman` | Content with the right side reserved for the presenter |
| `slide-only` | Fullscreen slide for voice-over |
| `thank-you` | Closing card with attribution |

Set `presenterGuide: true` only while composing slides. Remove it before showing or exporting the deck. Put script excerpts in the ending HTML comment of each narrated slide. Keep title and closing cards free of narration per the studio guide. Add clip-specific sources and third-party credits before recording.

Run `npm run export:pptx` for one image-based PowerPoint slide per Slidev slide with speaker notes. The EduMedia Studio workflow may require the original PowerPoint master/layout metadata. Check with the studio before using this export for recording.


Run `npm run export:pptx-editable` to export native text and supported shapes. Slidev can rasterize unsupported elements or fall back to an image for a slide. The authoring guide uses the silhouette crop from the original PowerPoint.
