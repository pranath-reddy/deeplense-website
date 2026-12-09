# 2026 research roundup posters

The one-paper layout places a 397px featured square beside the edition title. The two-paper layout uses two equal 364px squares. Both 4∶5 layouts use the website’s palette, with a deep navy background, lavender featured squares and ice-blue accents. They share a nine-paper grid, the Google Summer of Code logo and the ML4SCI footer. The featured squares currently say “Decision pending.”

## Update after the decisions

1. Open [papers.js](papers.js). Edit `featured[1]` for one acceptance or `featured[2]` for two. Each record has a venue, display title, optional subtitle, author credit and status. Replace the placeholder title and status with the confirmed wording. The two scenarios can be edited independently.
2. For changes to the lower grid, edit the `papers` list once. Its order is the reading order for both posters. Use plain text, with `\n` for an intentional title break, and place replacement figure crops in [assets](assets/).
3. Check the exported PNG at feed size. For long paper titles, use a recognizable short display title and put the lead author's name in the author field. Check the venue, status, names and scientific figure against the manuscript.

Both layouts share the header in [poster.html](poster.html). Its inline SVG uses the [DeepLense paired arcs](../../../dist/assets/deeplense-mark.svg) in ice blue on navy. The grid and featured layouts are in [poster.css](poster.css). The typeface comes from the website's [Instrument Serif files](../../../dist/assets/fonts/).

## Render

From the repository root, using Node.js 20 or newer, npm and an installed Google Chrome:

```sh
cd design/posters/2026
npm ci
npm run render
```

The default renders **both** posters. To export a single version, run `npm run render -- 1` or `npm run render -- 2`. Each PNG is **2160 × 2700** pixels. The renderer waits for the title font and all images, then checks card counts and layout bounds before replacing an export. It prints each output path.

| Version | Generated file |
| --- | --- |
| One featured paper | `exports/deeplense-2026-one-iclr.png` |
| Two featured papers | `exports/deeplense-2026-two-iclr.png` |

The generated PNGs stay in the ignored `exports/` folder. To use a specific Chromium installation, set `CHROME_PATH` to its executable. Rendering uses local template assets.

## Preview while editing

From the **repository root**, run `python3 -m http.server 4174 --bind 127.0.0.1`, then open the [one-paper preview](http://127.0.0.1:4174/design/posters/2026/poster.html?featured=1) or the [two-paper preview](http://127.0.0.1:4174/design/posters/2026/poster.html?featured=2). Refresh after editing.

## Figure sources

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
| DLens | Table 3, p. 4 |
| PhysLensDiff | Figure 6, ground truth and model output, p. 16 |

For the color palette, title hierarchy and poster spacing, see the [DeepLense design guide](../../../DESIGN.md#research-roundup-poster).
