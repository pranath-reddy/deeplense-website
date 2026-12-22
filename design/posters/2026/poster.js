function createFeature(paper) {
  const card = document.querySelector("#feature-template").content.firstElementChild.cloneNode(true);
  card.querySelector(".feature-venue").textContent = paper.venue || "";
  card.querySelector("h2").textContent = paper.title;
  const subtitle = card.querySelector(".feature-subtitle");
  if (paper.method) {
    const method = document.createElement("strong");
    method.textContent = paper.method;
    subtitle.append(method, paper.subtitle ? " " + paper.subtitle : "");
  } else {
    subtitle.textContent = paper.subtitle || "";
  }
  card.querySelector(".feature-author").textContent = paper.author || "";
  card.querySelector(".status").textContent = paper.status || "";
  return card;
}

function createPaper(paper) {
  const card = document.querySelector("#paper-template").content.firstElementChild.cloneNode(true);
  card.querySelector(".venue").textContent = paper.venue;
  card.querySelector("h2").textContent = paper.title;
  card.querySelector(".card-title p").textContent = paper.subtitle || "";
  card.querySelector(".author").textContent = paper.author;
  const image = card.querySelector("img");
  image.alt = paper.alt;
  image.src = paper.figure;
  return card;
}

// Keep both feature titles at the same size, including after a long title is added.
function fitFeatureTitles(cards) {
  const titles = cards.map(card => card.querySelector("h2"));
  const blocks = cards.map(card => card.querySelector(".feature-main"));
  const limits = cards.map(card => {
    const style = getComputedStyle(card);
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    return card.clientHeight - padding
      - card.querySelector(".feature-venue").offsetHeight - card.querySelector(".status").offsetHeight;
  });
  let size = parseFloat(getComputedStyle(titles[0]).fontSize);
  while (blocks.some((block, index) => block.offsetHeight > limits[index])) {
    size -= 1;
    if (size < 28) {
      throw new Error("The featured paper text does not fit. Shorten its display title or credit in papers.js.");
    }
    for (const title of titles) title.style.fontSize = size + "px";
  }
}

async function renderPoster() {
  const count = new URLSearchParams(location.search).get("featured") || "1";
  const entries = posterEdition.featured[count];
  if (!["1", "2"].includes(count) || !Array.isArray(entries) || entries.length !== Number(count)) {
    throw new Error('Choose ?featured=1 or ?featured=2 and supply the corresponding records in papers.js.');
  }

  const poster = document.querySelector("#poster");
  poster.dataset.featured = count;
  poster.querySelector(".year").textContent = count === "1"
    ? `${posterEdition.year} in ${entries.length + posterEdition.papers.length} papers`
    : posterEdition.year;

  const features = entries.map(createFeature);
  poster.querySelector(".lead").append(...features);
  const cards = posterEdition.papers
    .map(paper => count === "1" ? { ...paper, ...paper.singleICLR } : paper)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(createPaper);
  poster.querySelector(".paper-grid").append(...cards);

  await Promise.all([
    document.fonts.load('16px "Instrument Serif"'),
    ...Array.from(poster.querySelectorAll("img"), image => image.decode()),
  ]);
  // Wait for layout to use the loaded face before measuring the featured titles.
  await document.fonts.ready;
  fitFeatureTitles(features);
}

window.posterReady = renderPoster();
