// Keep the two markers on the same point of the synthetic ring.
(() => {
  const lab = document.querySelector('#inside-the-lab');
  const angle = lab.querySelector('#polar-angle');
  const ray = lab.querySelector('.polar-ray');
  const cursor = lab.querySelector('.polar-cursor');
  const readout = angle.nextElementSibling;
  const polar = lab.querySelector('#hero-polar');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  let frame, explored = false;

  function show(degrees) {
    angle.value = degrees;
    angle.setAttribute('aria-valuetext', degrees + ' degrees');
    readout.textContent = degrees + '°';
    ray.style.transform = 'rotate(' + -degrees + 'deg)';
    cursor.style.transform = 'translateX(' + degrees / 360 * 100 + '%)';
  }

  function select(degrees) {
    explored = true;
    cancelAnimationFrame(frame);
    show(degrees);
  }

  function trace(event) {
    const plate = event.currentTarget;
    const box = plate.getBoundingClientRect();
    const u = (event.clientX - box.left) / box.width;
    const v = (event.clientY - box.top) / box.height;
    if (plate.classList.contains('polar-ring')) {
      if (Math.hypot(u - .5, v - .5) < .04) return;
      const degrees = Math.atan2(.5 - v, u - .5) * 180 / Math.PI;
      select(Math.round((degrees + 360) % 360));
    } else {
      select(Math.round(360 * Math.max(0, Math.min(1, u))));
    }
  }

  for (const plate of lab.querySelectorAll('.polar-study .lab-plate')) {
    plate.addEventListener('pointerdown', trace);
    plate.addEventListener('pointermove', event => {
      if (event.buttons || (event.pointerType === 'mouse' && hover.matches)) trace(event);
    });
  }
  angle.addEventListener('input', () => select(angle.valueAsNumber));
  show(angle.valueAsNumber);
  angle.parentElement.hidden = false;
  lab.querySelector('#polar-help span').hidden = false;

  // Demonstrate the mapping once on pointer selection. Direct input takes over
  // immediately. Keyboard and reduced-motion users start on the bright spot.
  lab.querySelector('.hero-switch').addEventListener('change', () => {
    cancelAnimationFrame(frame);
    if (!polar.checked || explored) return;
    explored = true;
    if (polar.matches(':focus-visible') || reduced.matches) return;
    let start;
    const target = angle.valueAsNumber;
    function sweep(now) {
      start ??= now;
      const progress = Math.max(0, Math.min(1, (now - start) / 1200));
      show(Math.round(target * progress));
      if (progress < 1) frame = requestAnimationFrame(sweep);
    }
    frame = requestAnimationFrame(sweep);
  });
})();

// Each column of Figure 6 is a different system. Keep its two published
// correlation values and its three image panels together on selection.
(() => {
  const figure = document.querySelector('.physlens-study');
  const controls = figure.querySelector('fieldset');
  const systems = controls.querySelectorAll('input');
  const column = input => (input.value - 1) * 100 / (systems.length - 1) + '%';
  for (const input of systems) input.parentElement.style.setProperty('--system', column(input));

  function compare() {
    const example = controls.querySelector(':checked');
    figure.style.setProperty('--system', column(example));
    figure.querySelector('[data-field-score]').textContent = example.dataset.field;
    figure.querySelector('[data-analytic-score]').textContent = example.dataset.analytic;
  }
  controls.addEventListener('change', compare);
  compare();
  controls.hidden = false;
})();

// HF-Skip, Table 13. Index = 10τ. These are paper measurements, independent
// of the illustrative zone plate. Null entries have no reported score.
(() => {
  const figure = document.querySelector('.hf-study');
  const slider = figure.querySelector('input');
  const threshold = figure.querySelector('output');
  const datasets = {
    dtd: [27.45, 31.81, 33.24, 32.82, 31.88, 30.04, 26.95, 24.20, null, null, 21.14],
    imagenet: [null, null, 81.96, 82.80, null, 83.60, null, 84.18, 83.70, 83.20, 82.67]
  };

  // Each curve uses its own measured range and the same horizontal τ scale.
  const x = index => 6 + 20.8 * index;
  function plot(panel) {
    const scores = datasets[panel.dataset.dataset];
    const measured = scores.filter(score => score !== null);
    const max = Math.max(...measured);
    const span = max - Math.min(...measured);
    const y = score => 6 + (max - score) / span * 44;
    const chart = panel.querySelector('svg');
    const value = panel.querySelector('.hf-score');
    const indices = scores.flatMap((score, i) => score === null ? [] : [i]);
    const points = indices.map(i => [x(i), y(scores[i])]);
    chart.innerHTML = '<polyline points="' + points.join(' ') + '"/>' +
      points.map(([a, b]) => '<circle cx="' + a + '" cy="' + b + '" r="2.3"/>').join('') +
      '<line y1="0" y2="56"/><circle class="hf-marker" r="5"/>';
    // Pointer shortcut to the range control. Snap only to measured points.
    chart.addEventListener('click', event => {
      const bounds = chart.getBoundingClientRect();
      const position = (event.clientX - bounds.left) / bounds.width * chart.viewBox.baseVal.width;
      const nearest = indices.reduce((a, b) =>
        Math.abs(x(a) - position) <= Math.abs(x(b) - position) ? a : b);
      slider.value = nearest / 10;
      update();
    });
    const cursor = chart.querySelector('line');
    const marker = chart.querySelector('.hf-marker');
    return index => {
      const score = scores[index];
      value.textContent = score === null ? 'Not reported' : score.toFixed(2) + '%';
      cursor.setAttribute('x1', x(index));
      cursor.setAttribute('x2', x(index));
      marker.style.display = score === null ? 'none' : '';
      if (score !== null) {
        marker.setAttribute('cx', x(index));
        marker.setAttribute('cy', y(score));
      }
      return panel.querySelector('strong').textContent + ' ' + value.textContent;
    };
  }
  const plots = Array.from(figure.querySelectorAll('.hf-metric'), plot);
  function update() {
    const index = Math.round(slider.valueAsNumber * 10);
    threshold.value = slider.valueAsNumber.toFixed(1);
    figure.style.setProperty('--frame', index);
    const scores = plots.map(draw => draw(index));
    const route = index === 0 ? ', all bypass' : index === 10 ? ', all gated' : '';
    slider.setAttribute('aria-valuetext', threshold.value + route + ', ' + scores.join(', '));
  }
  slider.addEventListener('input', update);
  update();
  slider.disabled = false;
  document.querySelectorAll('[data-hf-instruction]').forEach(hint => hint.hidden = false);

  // Keep direct links to HF-Skip working while the lab opens on DLens.
  function selectLinkedProject() {
    if (location.hash === '#hf-skip') document.querySelector('#hero-hf-skip').click();
    if (location.hash === '#inside-the-lab') document.querySelector('#hero-dlens').click();
  }
  window.addEventListener('hashchange', selectLinkedProject);
  selectLinkedProject();
})();
