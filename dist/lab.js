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
