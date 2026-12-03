# Following climate hazards along the food supply chain

Slides for the knowledge clip "Following climate hazards along the food supply chain with C3S data and the foodshed lens"
(MOOC *Demystifying Climate Data*, module 8, section 8.4.1). Built with [Slidev](https://sli.dev).

**View the slides:** https://isaldiviagonzatti.github.io/c3s-mooc-slides/ — use the arrow keys or Space to step through the clicks.

**Read the script alongside:** [presenter view](https://isaldiviagonzatti.github.io/c3s-mooc-slides/#/presenter/1) (slide, next click and that slide's script) or
[overview](https://isaldiviagonzatti.github.io/c3s-mooc-slides/#/overview) (every slide with its full script on one page).

## Run locally

```
npm ci
npm run dev        # opens the deck at http://localhost:3031
```

The deck is `prototype.md`; the script for each slide is in its speaker notes, with `[click]` marking each click.
The map, globe and scenes live in `components/story/` (`scenes.js` says what each click shows).
`STORYBOARD.md` describes the design of each slide. `slides.md` is the original recording template, kept for reference.

## Outputs

- **Web version:** `npm run build:site` builds it, script included, into `dist/`. Every push to `main` rebuilds it and publishes it to GitHub Pages (`.github/workflows/pages.yml`).
- **PowerPoint, one slide per click:** with the deck running, `node tools/make-pptx.mjs http://localhost:3031 <screenshot-folder> <out.pptx>`.
  Each slide is a screenshot at that click, and its notes hold only the script for that click.
- **Icons:** `node tools/extract-icons.mjs` regenerates `components/story/icons.js` from the icon sets.

## Credits

- Icons: [Fluent Emoji Flat](https://github.com/microsoft/fluentui-emoji) © Microsoft, MIT licence.
  Barn, wind and waves: [Glyphs Poly](https://glyphs.fyi) by Goran Spasojevic, MIT licence.
  Warehouse and farm field: [Streamline](https://www.streamlinehq.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), recoloured.
- Maps: [Natural Earth](https://www.naturalearthdata.com) vector and relief data, public domain.
- Slide template: Copernicus Climate Change Service (C3S) / ECMWF course template (`template-originals/`).
