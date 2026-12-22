---
name: DeepLense
description: Visual identity for the DeepLense research website and publication graphics.
colors:
  navy: "#14213E"
  paper: "#F5F5FA"
  paper-dark: "#0C1222"
  paper-2: "#EBEDF7"
  white: "#FFFFFF"
  ink: "#14213E"
  ink-dark: "#F6F6FF"
  lavender: "#CDC6EF"
  accent-ink: "#554892"
  ice-blue: "#ABC9F6"
  label-on-navy: "#DCD5FF"
typography:
  headline:
    fontFamily: "Instrument Serif, Georgia, serif"
    fontSize: "clamp(2.125rem, 3.65vw, 3.5rem)"
    fontWeight: 400
    lineHeight: 1.03
    letterSpacing: "-.025em"
  body:
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif'
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  venue: "4px"
  spotlight: "6px"
  panel: "8px"
spacing:
  action-gap: "10px"
  page-gutter: "clamp(18px, 5vw, 76px)"
  section: "clamp(40px, 4.5vw, 64px)"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "28px"
    padding: "10px 16px"
  venue-card:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.venue}"
  event-spotlight:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.spotlight}"
---

# DeepLense design guide

## Overview

DeepLense is an open-source research group within ML4SCI. Its most recognizable visual is a gravitational lens. On the homepage, the ridges of RX J1131−1231 translate brightness in a Webb observation into height. On the research poster, a figure from each paper does the same job as a good abstract illustration. Start a new feature by asking which observation, simulation or result the reader should see.

For a website change, find the closest component in the page HTML and reuse its markup and CSS variables. The base stylesheet defines both themes. The final stylesheet, `atlas.css`, supplies the current grid, title treatments and interactive states. For a poster, start with the [research roundup layout](#research-roundup-poster).

| Working on | Start here |
| --- | --- |
| Site colors, global controls, archive rows | [Base and theme styles](dist/styles.css) · [Final shared styles](dist/atlas.css) |
| Titles and first paint | [Embedded title face](dist/typography.css) · [Licensed font files](dist/assets/fonts/) |
| Homepage features and figures | [Homepage](dist/index.html) · [Homepage styles](dist/home.css) · [DLens diagram](dist/dlens.css) |
| Papers, software, people or news | [Research](dist/research.html) · [Software](dist/software.html) · [About](dist/about.html) · [News](dist/news.html) |
| Motion and pointer feedback | [Entrances and diagram loop](dist/motion.js) · [Pointer interactions](dist/pointer.js) |
| Tool-readable component samples | [Impeccable design data](.impeccable/design.json) |

## Colors

![Light and dark versions of the DeepLense mark and five web color roles shown side by side.](design/web-palette.svg)

The component examples in the frontmatter use light mode. On the web, choose the CSS variable by its role. Archive years use `var(--accent-ink)` on light paper and `var(--ice-blue)` in dark mode. The website follows the device theme on first visit and remembers an explicit choice.

| CSS variable | Light | Dark | Role |
| --- | --- | --- | --- |
| `--paper` | `#F5F5FA` | `#0C1222` | Page background |
| `--paper-2` | `#EBEDF7` | `#151F36` | Quiet inset surfaces and venue cards |
| `--hero-surface` | `#E9E8F8` | `#1A2847` | Interior masthead surface |
| `--ink` | `#14213E` | `#F6F6FF` | Titles and primary reading text |
| `--ink-2` | `#2D3A58` | `#D4DAEE` | Supporting copy |
| `--muted` | `#535F79` | `#A8B3CE` | Dates, counts, captions and credits |
| `--accent-ink` | `#554892` | `#CDC6EF` | Accent text and links |
| `--navy` | `#14213E` | `#19294C` | Deep feature surface |
| `--deep-navy` | `#14213E` | `#14213E` | Fixed event background and dark text on lavender controls |
| `--lavender` | `#CDC6EF` | `#CDC6EF` | Filled and outlined actions on navy |
| `--ice-blue` | `#ABC9F6` | `#ABC9F6` | Spotlight linework, dark-mode mark and archive years |
| `--label-on-navy` | `#DCD5FF` | `#DCD5FF` | Small labels on deep surfaces and the dark-mode publication link |
| `--line` | `rgba(20,33,62,.16)` | `rgba(246,246,255,.15)` | Thin dividers and card edges |

The website and [research roundup posters](#research-roundup-poster) share a navy and lavender palette. Use lavender for actions on navy and ice blue for the linework beside them. Keep scientific color scales and partner identities intact.

## Typography

Use **Instrument Serif Regular** for selected display titles and the **system sans** for reading, navigation, paper metadata and the DeepLense wordmark. On the homepage, the opening line is sans and the emphasized phrase is serif. Interior page titles can use the serif for the whole heading. On Research, the masthead is serif and the archive section headings stay sans. Give new pages a descriptive title such as “Research” or “Software.” Keep the embedded font and its Georgia fallback together so titles are ready at first paint. [Title styles](dist/typography.css) · [Font license](dist/assets/fonts/instrument-serif-OFL.txt)

| Role | Website reference |
| --- | --- |
| Homepage opening | 3.35–6rem on desktop and 3.1–4.6rem at 650px and below, with 0.99 line height. The serif phrase is 1.07em within that title. |
| Featured section title | Fluid 2.125–3.5rem serif at 1.03 line height on sections such as “Inside the lab.” |
| Venue card | Fluid 1.5–1.75rem serif at 1.08. Allow a long venue name to wrap. |
| Body | 1rem system sans at 1.5. The homepage introduction uses a 57ch reading measure, reduced to 38ch on small screens. |
| Figure label and credit | The relief's object ID uses 13px monospace. Its source credit sits directly below in 12px sans. |

## Layout

Align section headings, figures and cards on the shared `.atlas` grid. Content tops out at **1200px** with fluid **18–76px** side gutters. Shared sections use **40–64px** vertical padding. The homepage relief can extend to **1640px** while its caption returns to the reading grid. This gives the observation room without making its credit hard to find. [Layout rules](dist/atlas.css)

Give each published venue its own cell. The nine venues form a three-column grid. At 58rem the first venue spans both columns above four pairs. At 34rem each venue gets a full row. Keep the name clear of the linework at all three widths. An additional venue gets another cell in reading order. On Research and News, align the year and count with the first item in each group. Years stick at 112px on desktop and return to normal flow at 980px and below. [Venue grid and archive rules](dist/styles.css)

## Elevation & Depth

Use surface color and thin rules to separate content. The floating navigation is the main translucent surface. Its 58px desktop capsule uses the theme's paper at 68% opacity over a 22px backdrop blur. The active page label sits on an opaque, lightly tinted background to preserve contrast over images. It becomes 56px tall at the compact breakpoint. Preserve the opaque fallback for browsers without blur and for reduced transparency, higher contrast or forced colors. Keep text and focus indicators legible as the nav crosses bright imagery. [Navigation styles](dist/atlas.css)

## Shapes

The [DeepLense mark](dist/assets/deeplense-mark.svg) has **two tapered arcs inside a ring** and a single point on the upper-right rim. The arcs echo images formed by gravitational lensing. Keep the longer arc at upper left, the shorter one at lower right and both gaps open.

The [horizontal lockup](dist/assets/deeplense-logo.svg) pairs the mark with **DeepLense** in bold sans serif. Keep the final e. On the website, use a 24px mark in the navigation and a 28px mark in the footer, each with a 10px gap to the wordmark. Use navy (`#14213E`) on light surfaces and ice blue (`#ABC9F6`) on dark surfaces.

**Animated logo.** In every site footer, the two arcs contract into points and stretch back into place. The dot on the rim briefly brightens. While the mark is in view, alternate 1.6 seconds of motion with 2.8 seconds at rest. Stop when the mark leaves view or the tab is hidden. Keep the ring and wordmark still, and show the original SVG when reduced motion is enabled. Keep the navigation and favicon static. For presentations, use the [horizontal GIF](dist/assets/deeplense-logo.gif) or [mark GIF](dist/assets/deeplense-mark.gif). Both loop every 4.4 seconds on navy.

**Printed posters.** Use the [navy poster logo](dist/assets/deeplense-logo-navy-poster.png) on light backgrounds. The heavier ring and lettering help the name read at a distance. The transparent PNG is 4800 × 1080 pixels. Scale it proportionally and allow up to 16 inches of width for 300 ppi.

The [Hugging Face avatar](dist/assets/deeplense-huggingface.svg) uses the same ring, tapered arcs and rim point as the website and profile banner. Center the ice-blue mark on a solid navy square with about 11% padding on each side. Leave corner rounding to Hugging Face. Upload the [1024 × 1024 PNG](dist/assets/deeplense-huggingface.png) and check it at 80px in the profile header and 14px beside a repository name. Reserve the heavier strokes and rounded corners for the [browser favicon](dist/assets/favicon.svg). The homepage link uses the [Hugging Face icon](dist/assets/hugging-face.svg).

**Profile and repository banners.** Only the paired arcs and rim point move. The animation loops every six seconds. Use the static image when readers prefer reduced motion.

| Placement | Animated WebP | Static version | Display |
| --- | --- | --- | --- |
| Hugging Face and DeepLense AI Scientist | [Wide banner](design/huggingface/assets/deeplense-header.webp) | [PNG](design/huggingface/assets/deeplense-header.png) | Center at up to 440px on Hugging Face. Use the full README width on AI Scientist. |
| DeepLense on GitHub | [Desktop](design/github/deeplense-header.webp) | [SVG](design/github/deeplense-header.svg) · [PNG](design/github/deeplense-header.png) | Use the full README width above 640px. |
| DeepLense on GitHub | [Mobile](design/github/deeplense-header-mobile.webp) | [SVG](design/github/deeplense-header-mobile.svg) · [PNG](design/github/deeplense-header-mobile.png) | Switch to the portrait layout at 640px and below. |

The [Hugging Face profile README](design/huggingface/README.md) includes the centered banner and reduced-motion fallback. Keep the [animated avatar](design/huggingface/assets/deeplense-huggingface.webp) for reuse on platforms that preserve animation. Hugging Face displayed it as a still image.

**ML4SCI project icon.** When ML4SCI adds the 2027 GSoC project list, use the [animated WebP](design/ml4sci/deeplense-stacked.webp) for its smooth, transparent corners. Keep the [GIF](design/ml4sci/deeplense-stacked.gif) as an alternative. Both are 300 × 300 pixels and loop every six seconds. The paired arcs and rim point animate above a stationary DeepLense wordmark on navy. Use a new filename on ML4SCI so earlier lists retain their original image.

Display the icon at 100px wide with a 7px corner radius. Preserve the transparent corners when exporting from the [SVG source](design/ml4sci/deeplense-stacked.svg). Use the [600 × 600 PNG](design/ml4sci/deeplense-stacked.png) for a static version.

Website panels use restrained corners. Venue cards are 4px, the event spotlight is 6px, and the shared panel radius is 8px. Action pills and the floating nav are fully rounded. Poster tiles have square corners so rows read as a single sheet.

## Components

**Actions.** Give the primary action a solid fill and secondary actions an outline or quiet surface. On the homepage, “Explore research” leads and “Software” sits beside it. Keep the primary fill tied to `--ink` so it switches from navy to cool white (`#F6F6FF`) in dark mode. The lavender ICLR spotlight has a single navy “Read the paper” button. The blue ML4PS spotlight links to the poster gallery. Both groups highlight the button surface on hover and keyboard focus. Inline source links retain their visible underline. Use the 44px control size and an accessible name for standalone icon actions such as Hugging Face or the theme switch. [Homepage markup](dist/index.html) · [Shared interaction states](dist/atlas.css)

**Archives and people.** Research shows a paper count below each year. News uses the same pattern with an entry count. Keep the count in sync with filtered results and use the singular for one item. The people directory sets the leads together on a quiet tinted background, with names, affiliations and profile links sharing the same alignment. [Publications and people](dist/script.js) · [News archive](dist/news.js)

**Scientific images.** Identify what the image shows and how to read it. The homepage relief caption names the object, links to the original Webb image, and credits the image makers and license underneath. The venue cards use different line profiles derived from FlowLensing simulations, with one shared source note explaining that peak height represents brightness. Keep a decorative trace hidden from screen readers when the caption already carries its meaning. Give an informative figure its own text alternative. [Homepage figures and credits](dist/index.html) · [Venue linework](dist/assets/lens-profiles.svg)

**HF-Skip.** The [frequency demo](dist/index.html#hf-skip) splits a synthetic test pattern into low and high frequencies. The input stays fixed as the slider moves. The two components show what enters each path before learned weights are applied. The curves show the separate threshold experiments in [Table 13 of the paper](https://openreview.net/forum?id=nuVGOPrEsx). Keep unreported settings as `null` in [lab.js](dist/lab.js). Each chart has its own vertical scale. To rebuild the [image sheet](dist/assets/lab-hf-skip.webp), run `node design/render-hf-skip.mjs` with libwebp’s `cwebp` installed. Check that the bypass carries the entire pattern at τ = 0 and the gate carries it at τ = 1.

To rebuild the [Webb relief](design/render-relief.py) and its inline previews together, run `python3 design/render-relief.py dist/assets --index dist/index.html` with NumPy and Pillow installed. Keep the image versions in the homepage preload and `atlas.css` in sync.

**Motion.** A heading can rise 5px and settle once when it enters view. Existing entrances run about 280–320ms and button highlights take 150ms. Reuse the site's easing and observer. Keep important content visible before scripts run, limit pointer accents to fine pointers that support hover, and honor reduced motion. The DLens workflow can loop while visible and pauses when the document is hidden. [Motion implementation](dist/motion.js) · [Pointer behavior](dist/pointer.js)

### Research roundup poster

Use the [editable 2026 poster templates and render instructions](design/posters/2026/README.md) when the featured papers or lower grid change.

Design at **1080 × 1350** (4∶5). Both layouts use 38px side margins, 28px at the top, 19px at the bottom and 10px between regular tiles. The standard exports are **2160 × 2700 PNGs**. For the final **4320 × 5400** LinkedIn poster, run `npm run render -- linkedin` in `design/posters/2026`.

Use navy `#14213E` for the background, paper titles and author credits, off-white `#F6F6FF` for the heading and wordmark, and ice blue `#ABC9F6` for the DeepLense mark, year and research URL. Set the nine paper tiles on `#F5F5FA` and reserve lavender `#CDC6EF` for the featured squares.

Place the paired arcs and DeepLense wordmark at upper left and the transparent, full-color Google Summer of Code PNG at upper right. Set “Machine Learning for Science (ML4SCI)” at lower left and “deeplense.org/research” at lower right.

Use three columns for the nine regular papers. Lead each tile with the venue in 15px sans. Follow with the short title in 33px Instrument Serif, an optional subject line, a figure or table from the manuscript, and the first author credit in 16px sans. Keep meaningful axes, legends, units and aspect ratios intact. Use sentence case for subtitles, as in “Physics-informed lens simulation.” Use the venue's actual relationship to the conference in publication copy.

The final 2026 LinkedIn poster features HF-Skip beside “2026 in 10 papers.” The grid starts with Lens-LeJEPA at RPS, followed by four ML4PS papers and the quantum–classical paper. The bottom row reads DeepLense AI Scientist, PhysLensDiff and DiffuLM’s trace–answer compatibility paper.

![Nine paper tiles from the 2026 roundup. Each has a venue, serif title, research figure or table, and author credit.](design/paper-grid.webp)

For one featured main-track paper, place a 397px square beside the edition title. For two, use two 364px squares with equal title weight. A local planning proof can label a square “Decision pending.” Use confirmed titles, author credits and venue status in a public export.

## Do's and Don'ts

Before sharing a change, check the parts a static desktop screenshot can miss.

- Switch between light and dark on desktop and a narrow phone. Read the smallest credit, longest venue name and year count in both.
- Tab through navigation, filters and actions. Check focus, selected state and screen-reader names. Try reduced motion and reduced transparency.
- Reload with an empty cache. Preserve the embedded title face, theme-matched relief preview, reserved image dimensions and responsive masthead sources. Use lazy loading for images below the fold. [Homepage loading setup](dist/index.html) · [Research image markup](dist/research.html)
- Read a poster at feed size. Verify each venue, author and scientific figure against the paper, then check the exported PNG for clipped labels and opaque boxes behind partner marks.
- When a shared design decision changes, update this guide and the relevant source in the same change. Keep edition-specific poster numbers scoped to the poster.
