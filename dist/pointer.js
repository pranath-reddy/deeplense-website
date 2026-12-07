// Pointer detail is optional. The plates, captions, sample controls and links work on their own.
(() => {
  const preference = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  const main = document.querySelector('main');
  if (!main) return;

  function decoration(kind) {
    const element = document.createElement('span');
    element.className = 'pointer-detail pointer-' + kind;
    element.setAttribute('aria-hidden', 'true');
    return element;
  }

  function comparison(surface) {
    const panels = [...surface.closest('.lens-study-pair').querySelectorAll('.lens-image')];
    const sizes = panels.map(panel => [panel.clientWidth, panel.clientHeight]);
    const elements = panels.map(panel => panel.appendChild(decoration('reticle')));
    return { elements, draw(u, v) {
      elements.forEach((mark, index) => {
        const [w, h] = sizes[index];
        mark.style.transform = 'translate(' + u * w + 'px,' + v * h + 'px) translate(-50%,-50%)';
      });
    } };
  }

  function edge(surface) {
    const line = surface.appendChild(decoration('edge'));
    const width = surface.clientWidth, length = line.offsetWidth;
    return { elements: [line], draw(u) {
      const x = Math.max(8, Math.min(width - length - 8, u * width - length / 2));
      line.style.transform = 'translateX(' + x + 'px)';
    } };
  }

  const ridges = main.querySelector('.relief-ridges');
  const light = ridges?.querySelector('.relief-light');
  const relief = ridges?.parentElement;
  const cardsAndPanels = '.lens-image, .map-node, .software-preview-card, .news-card, .blog-entry';
  const targets = light ? cardsAndPanels + ', .relief-screen' : cardsAndPanels;
  let surface, effect, frame, pointerX, pointerY;
  let waitForMovement = false;

  function clear() {
    if (!surface) return;
    cancelAnimationFrame(frame);
    frame = 0;
    if (surface === relief) ridges.classList.remove('is-lit');
    effect?.elements.forEach(el => el.remove());
    effect = surface = null;
  }
  function render() {
    frame = 0;
    const rect = surface.getBoundingClientRect();
    const u = (pointerX - rect.left) / rect.width, v = (pointerY - rect.top) / rect.height;
    if (!(u >= 0 && u <= 1 && v >= 0 && v <= 1)) return clear();
    if (surface === relief) {
      const x = u * surface.clientWidth;
      const y = v * surface.clientHeight;
      light.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ridges.classList.add('is-ready', 'is-lit');
      return;
    }
    if (!effect) {
      effect = surface.matches('.lens-image') ? comparison(surface) : edge(surface);
      effect.elements.forEach(el => el.classList.add('is-visible'));
    }
    effect.draw(u, v);
  }

  function move(event) {
    if (event.pointerType !== 'mouse' || event.buttons) return clear();
    // WebKit can repeat the last pointer position after scrolling the content beneath it.
    if (waitForMovement && event.clientX === pointerX && event.clientY === pointerY) return;
    waitForMovement = false;
    if (!surface || !surface.contains(event.target)) {
      if (surface) clear();
      surface = event.target.closest(targets);
    }
    if (!surface) return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!frame) frame = requestAnimationFrame(render);
  }
  function leave(event) {
    if (surface && !surface.contains(event.relatedTarget)) clear();
  }
  function onScroll() {
    if (surface) waitForMovement = true;
    clear();
  }
  function configure() {
    clear();
    const listen = preference.matches ? 'addEventListener' : 'removeEventListener';
    main[listen]('pointermove', move, { passive: true });
    main[listen]('pointerout', leave);
    main[listen]('pointerdown', clear);
    window[listen]('scroll', onScroll, { passive: true });
    window[listen]('resize', clear);
    window[listen]('blur', clear);
    window[listen]('pagehide', clear);
    document[listen]('visibilitychange', clear);
    document[listen]('keydown', clear);
  }
  preference.addEventListener('change', configure);
  configure();
})();
