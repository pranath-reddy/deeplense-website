# DeepLense website

[![Deploy GitHub Pages](https://github.com/pranath-reddy/deeplense-website/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/pranath-reddy/deeplense-website/actions/workflows/deploy-pages.yml)

The public website for [DeepLense](https://deeplense.org), an open-source research group within [Machine Learning for Science (ML4SCI)](https://ml4sci.org/). DeepLense develops artificial-intelligence methods for strong gravitational lensing, dark-matter studies, scientific simulation, and autonomous discovery.

**Live site:** [https://deeplense.org](https://deeplense.org)

For website changes and publication graphics, start with the [DeepLense design guide](DESIGN.md). It includes theme colors, typography, component examples, and the research poster layout. The [editable poster templates and PNG renderer](design/posters/2026/README.md) support one or two featured papers.

## Architecture

The website is intentionally simple and build-free. It uses plain HTML, CSS, and JavaScript and is deployed as a static site through GitHub Pages.

- No package manager or framework is required.
- Everything published to the web lives in `dist/`.
- GitHub Actions deploys `dist/` whenever a commit reaches `main`.
- Papers link to their authoritative public records whenever possible. Local PDFs are reserved for manuscripts without a stable public URL.

## Repository structure

```text
.
├── .github/workflows/deploy-pages.yml  # GitHub Pages deployment
├── dist/
│   ├── index.html                      # Homepage, featured research, and news
│   ├── home.html                       # Legacy redirect to the domain root
│   ├── about.html                      # Mission, team, support, and contact
│   ├── research.html                   # Research thesis and publication index
│   ├── software.html                   # Open-source software stack and repositories
│   ├── news.html                       # Events and GSoC student-writing archive
│   ├── 404.html                        # Custom not-found page
│   ├── robots.txt                      # Search crawler policy
│   ├── sitemap.xml                     # Canonical public routes
│   ├── script.js                       # Publications, people, cohort, and UI behavior
│   ├── news.js                         # News-page blog metadata and filtering
│   ├── styles.css                      # Design system and responsive layout
│   ├── assets/                         # Logos, favicon, event photography, and visual assets
│   └── papers/                         # Locally hosted research PDFs
├── DESIGN.md                           # Website and research poster design guide
└── README.md
```

## Local preview

From the repository root, start a static server:

```sh
python3 -m http.server 4173 --directory dist
```

Then open [http://127.0.0.1:4173/](http://127.0.0.1:4173/). Stop the server with `Ctrl+C`.

Opening the HTML files directly with a `file://` URL is not recommended because browser behavior can differ from the deployed site.

## Updating content

### People and research leads

Edit the `people` array in `dist/script.js`. Each entry supplies the person's name, affiliation, research focus, and profile links.

```js
{
  initials: "AB",
  name: "Example Researcher",
  affiliation: "Example University",
  focus: "Scientific machine learning and strong gravitational lensing.",
  links: [["Profile", "https://example.org"]]
}
```

Set `lead: true` to show the person in the tinted research leads group.

Principal investigators are maintained directly in `dist/about.html` because their cards contain longer biographies and multiple profile links.

### Publications

Publication metadata is stored in the `publications` array in `dist/script.js`. Each record includes a title, authors, summary, tags, labels, year, and paper URL.

Use links in this order of preference:

1. Published journal DOI page
2. arXiv abstract page
3. Official conference or workshop paper
4. Local PDF when no stable public record exists

When a paper has no public record yet:

1. Place the PDF in the appropriate folder under `dist/papers/`.
2. Add its metadata and local path to the `publications` array.
3. Use a path relative to `dist/`, such as `papers/example-paper.pdf`.
4. Replace the local path with a public URL once an authoritative record becomes available, then remove the redundant PDF from the repository.

The publication filters on the Research page are derived from the record tags, so use the existing tag vocabulary when possible.

### GSoC cohort

Edit `cohort2026` in `dist/script.js` to update the current contributor cohort. If the program year changes, update both the array name and the associated headings and links in `dist/about.html` and `dist/index.html`.

### Homepage, news, partners, and contact

- Homepage copy, featured papers, news preview, and partner links: `dist/index.html`
- Event features and page framing: `dist/news.html`
- Student blog metadata, archive filters, and the RIPPLe series: `dist/news.js`
- Event photography: `dist/assets/news/`
- Mission, principal investigators, funding, and contact: `dist/about.html`
- Research-page framing and methodology notes: `dist/research.html`
- Shared footer contact email and navigation: all public HTML pages

The current public contact address is [ml4-sci@cern.ch](mailto:ml4-sci@cern.ch).

### Styles and JavaScript caching

The HTML pages append a small version string to `styles.css` and `script.js`, for example:

```html
<link rel="stylesheet" href="styles.css?v=20261008b">
<script src="script.js?v=20261008b" defer></script>
```

When changing CSS or JavaScript, increment the version consistently in `index.html`, `about.html`, `research.html`, `software.html`, `news.html`, and `404.html` where applicable. This prevents visitors from receiving stale assets after a deployment.

### Brand assets

Reusable DeepLense logo files are stored in `dist/assets/`:

- [`deeplense-mark.svg`](dist/assets/deeplense-mark.svg) — two tapered arcs inside a ring with a point on the upper-right rim
- `deeplense-mark.png` — standalone mark at 1024 × 1024 pixels
- `deeplense-logo.svg` — horizontal vector mark and wordmark
- `deeplense-logo.png` — horizontal lockup at 2800 × 800 pixels

All four files use a transparent background and the website's navy (`#14213e`). The website uses ice blue (`#abc9f6`) for the mark in dark mode. Prefer SVG for websites, documents, and large-format output. Use PNG when an application does not support SVG.

For presentations, download the [animated logo](dist/assets/deeplense-logo.gif) (960 × 256) or the [animated mark](dist/assets/deeplense-mark.gif) (400 × 400). Both GIFs loop every 4.4 seconds on a navy background. Each footer animates the inline SVG while the mark is visible, without loading either GIF.

For print on white or light backgrounds, use the [navy poster logo](dist/assets/deeplense-logo-navy-poster.png). This transparent 4800 × 1080 PNG has a heavier ring and lettering and prints at 16 × 3.6 inches at 300 ppi.

The [Hugging Face avatar](dist/assets/deeplense-huggingface.svg) uses the website mark on navy. The [browser favicon](dist/assets/favicon.svg) has heavier strokes for small sizes. Upload the [1024 × 1024 avatar PNG](dist/assets/deeplense-huggingface.png) to the DeepLense organization profile. See the [design guide](DESIGN.md#shapes) for sizing and padding.

For the 2027 ML4SCI GSoC project list, use the [animated WebP](design/ml4sci/deeplense-stacked.webp). The [animated GIF](design/ml4sci/deeplense-stacked.gif), [static PNG](design/ml4sci/deeplense-stacked.png) and [SVG source](design/ml4sci/deeplense-stacked.svg) are stored alongside it. These files sit outside the deployed website.

## Quality checklist

Before publishing:

1. Preview the homepage, Research, Software, People & About, and News pages.
2. Check desktop landscape, desktop portrait, and a narrow mobile width.
3. Confirm that navigation, external profiles, email links, and local PDFs work.
4. Verify the publication and cohort counts against their data arrays.
5. Confirm that no text or footer links overflow at narrow widths.
6. Review the staged change with `git diff --cached` before committing.

Useful repository checks:

```sh
git diff --check
git status --short
```

## Deployment

Deployment is handled by `.github/workflows/deploy-pages.yml`. A push to `main` uploads `dist/` and deploys it to GitHub Pages.

```sh
git add dist README.md
git commit -m "Describe the website update"
git push origin main
```

Monitor the deployment in the repository's [Actions tab](https://github.com/pranath-reddy/deeplense-website/actions). The live site normally updates shortly after the **Deploy GitHub Pages** workflow succeeds.

## Domain and HTTPS

`deeplense.org` is configured as the GitHub Pages custom domain. DNS is managed through Cloudflare and points to GitHub Pages.

- Keep the GitHub Pages records set to **DNS only** unless the hosting configuration is intentionally changed.
- Keep **Enforce HTTPS** enabled in the repository's Pages settings.
- Do not remove and re-add the custom domain during routine content deployments; doing so can trigger certificate reprovisioning.
- Changes to files in `dist/` do not require DNS changes.

Repository administrators can review the configuration under **Settings → Pages**.

## Related projects

- [DeepLense research repository](https://github.com/ML4SCI/DeepLense)
- [ML4SCI](https://ml4sci.org/)
- [DeepLense on Hugging Face](https://huggingface.co/DeepLense)
