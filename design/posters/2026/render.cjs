const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");

const viewport = { width: 1080, height: 1350 };
const outputs = {
  "1": { count: "1", scale: 2, filename: "deeplense-2026-one-iclr.png" },
  "2": { count: "2", scale: 2, filename: "deeplense-2026-two-iclr.png" },
  linkedin: { count: "1", scale: 4, filename: "DeepLense-2026-LinkedIn.png" },
};
const exportsDir = path.join(__dirname, "exports");

async function render(browser, { count, scale }, destination) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
  try {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const url = pathToFileURL(path.join(__dirname, "poster.html"));
    url.searchParams.set("featured", count);
    await page.goto(url.href);
    await page.evaluate(async () => {
      if (!window.posterReady) throw new Error("Poster initialization failed.");
      await window.posterReady;
      const faces = await document.fonts.load('16px "Instrument Serif"');
      if (!faces.length) throw new Error("Instrument Serif is missing. Check the website typography stylesheet.");
    });
    if (errors.length) throw new Error(errors.join("\n"));

    const problems = await page.evaluate(({ count, viewport }) => {
      const poster = document.querySelector("#poster");
      const bounds = poster.getBoundingClientRect();
      const issues = [];
      if (bounds.width !== viewport.width || bounds.height !== viewport.height) {
        issues.push("The poster must measure 1080 × 1350 CSS pixels.");
      }
      if (poster.querySelectorAll(".feature").length !== Number(count) ||
          poster.querySelectorAll(".paper-grid article").length !== 9) {
        issues.push("Unexpected number of featured or grid papers.");
      }
      for (const box of poster.querySelectorAll(".feature, .paper-grid article, .card-title")) {
        if (box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1) {
          issues.push("Content exceeds its box: " + box.innerText.trim().replace(/\s+/g, " "));
        }
      }
      for (const item of poster.querySelectorAll("article, aside, img, footer")) {
        const edge = item.getBoundingClientRect();
        if (edge.bottom > bounds.bottom + 1 || edge.right > bounds.right + 1 ||
            edge.top < bounds.top - 1 || edge.left < bounds.left - 1) {
          issues.push("Content extends outside the poster: " + (item.alt || item.tagName));
        }
      }
      return issues;
    }, { count, viewport });
    if (problems.length) throw new Error(problems.join("\n"));
    await page.locator("#poster").screenshot({ path: destination });
  } finally {
    await page.close();
  }
}

async function main() {
  const [selection = "both", ...extra] = process.argv.slice(2);
  if ((selection !== "both" && !Object.hasOwn(outputs, selection)) || extra.length) {
    throw new Error("Usage: npm run render -- [1|2|both|linkedin]");
  }
  const targets = selection === "both" ? [outputs["1"], outputs["2"]] : [outputs[selection]];
  const browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: "chrome" });
  try {
    await fs.mkdir(exportsDir, { recursive: true });
    const staging = await fs.mkdtemp(path.join(exportsDir, ".render-"));
    try {
      for (const target of targets) {
        await render(browser, target, path.join(staging, target.filename));
      }
      for (const { filename } of targets) {
        const destination = path.join(exportsDir, filename);
        await fs.rename(path.join(staging, filename), destination);
        console.log(destination);
      }
    } finally {
      await fs.rm(staging, { recursive: true, force: true });
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
