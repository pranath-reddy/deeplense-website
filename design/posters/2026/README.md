# 2026 research roundup posters

The **2026 roundup** features [HF-Skip](https://openreview.net/forum?id=nuVGOPrEsx), accepted to the ICLR 2027 main track, in a 397px square beside the edition title. The alternate two-paper template retains two 364px placeholders. Both 4∶5 layouts use the website’s deep navy background, lavender featured squares and ice-blue accents. They share a nine-paper grid, the Google Summer of Code logo and the ML4SCI footer.

## Edit the poster

The single-ICLR template sets **2026 in 10 papers** in 56px Instrument Serif above “Research roundup.” The ice-blue line counts the featured paper and all nine grid entries automatically. The alternate template shows only the year.

1. Open [papers.js](papers.js). Edit `featured[1]` for one acceptance or `featured[2]` for two. The single-paper layout leads with the acceptance status and venue, followed by the full paper title, one finding and the first author’s name with “et al.” The renderer joins the bold `method` and plain `subtitle` with a space to form the finding.
2. Edit the lower grid in `papers`. Both posters use the same reading order and share each paper’s default fields. The single-ICLR poster uses the `singleICLR` overrides for the DeepLense AI Scientist title and image description and the PhysLensDiff venue. Use plain text, with `\n` for an intentional title break, and place replacement figure crops in [assets](assets/).
3. Check the exported PNG at feed size. Keep the featured title to two lines and the finding to three. Verify the venue, status, author credits and reported result against the paper.

Both layouts share the header in [poster.html](poster.html). Its inline SVG uses the [DeepLense paired arcs](../../../dist/assets/deeplense-mark.svg) in ice blue on navy. The grid and featured layouts are in [poster.css](poster.css). The typeface comes from the website's [Instrument Serif files](../../../dist/assets/fonts/).

## Render

From the repository root, using Node.js 20 or newer, npm and an installed Google Chrome:

```sh
cd design/posters/2026
npm ci
npm run render -- 1
```

The command above exports the HF-Skip poster. Use `npm run render -- 2` for the alternate template or `npm run render` for both. Each PNG is **2160 × 2700** pixels. The renderer waits for the title font and all images, then checks card counts and layout bounds before replacing an export. It prints each output path.

| Version | Generated file |
| --- | --- |
| One featured paper | `exports/deeplense-2026-one-iclr.png` |
| Two featured papers | `exports/deeplense-2026-two-iclr.png` |

The generated PNGs stay in the ignored `exports/` folder. To use a specific Chromium installation, set `CHROME_PATH` to its executable. Rendering uses local template assets.

## Preview while editing

From the **repository root**, run `python3 -m http.server 4174 --bind 127.0.0.1`, then open the [one-paper preview](http://127.0.0.1:4174/design/posters/2026/poster.html?featured=1) or the [two-paper preview](http://127.0.0.1:4174/design/posters/2026/poster.html?featured=2). Refresh after editing.

## Result and figure sources

The featured result comes from [HF-Skip, Table 1, p. 5](https://openreview.net/pdf?id=nuVGOPrEsx). On the Describable Textures Dataset (DTD), mean top-1 accuracy across three seeds rose from 21.44% for SpectFormer-S to 30.27% for HF-SpectFormer, a gain of 8.83 percentage points.

The [DeepLense publication index](../../../dist/script.js) holds the full titles and manuscript links. The local crops preserve the panels used in the 2026 proofs.

| Poster tile | Manuscript excerpt |
| --- | --- |
| Lens-LeJEPA | Figure 4, top row, p. 7 |
| Trace–answer compatibility | Figure 1, p. 4 |
| A polar prior for strong-lens learning | Figure 1, left panel, p. 2 |
| VELA | Figure 3a, p. 4 |
| BiC₄-NO | Figure 2, p. 4 |
| What pooling discards in Darcy flow | Figure 1, p. 4 |
| Quantum–classical lens classification | Figure 1, p. 3 |
| DeepLense AI Scientist (DLens) | Table 3, p. 4 |
| PhysLensDiff | Figure 6, ground truth and model output, p. 16 |

For the color palette, title hierarchy and poster spacing, see the [DeepLense design guide](../../../DESIGN.md#research-roundup-poster).
