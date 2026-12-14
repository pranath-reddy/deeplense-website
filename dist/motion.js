// Content is visible by default. The page remains usable if the library fails to load.
(() => {
  const { gsap } = window;
  if (!gsap) return;

  const seen = new WeakSet();
  let introPlayed = false;
  const navigation = performance.getEntriesByType('navigation')[0];
  const internalArrival = document.referrer && new URL(document.referrer).origin === location.origin;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', context => {
    const main = document.querySelector('main');
    const opening = main.querySelector('.opening-copy, .masthead-copy, .not-found-copy');
    const settle = { duration: 0.32, ease: 'power3.out', clearProps: 'transform,opacity' };

    if (opening && !introPlayed && !internalArrival && navigation?.type !== 'back_forward' &&
        !location.hash && window.scrollY === 0) {
      introPlayed = true;
      const intro = gsap.timeline({ defaults: settle });
      intro.from(opening.children, {
        y: 6, opacity: 0.76, stagger: { amount: 0.10, ease: 'power1.out' }
      });
      const plate = main.querySelector('.masthead-plate img');
      const steps = main.querySelectorAll('.masthead-workflow li');
      if (plate) {
        intro.from(plate, { scale: 1.015, duration: 0.5 }, 0.04);
      } else if (steps.length) {
        intro.from(steps, { x: -4, opacity: 0.78, stagger: 0.045 }, 0.04);
      }
    }

    // All scroll entrances are one-shot. Let the browser detect visibility and
    // composite the animation without running a JavaScript loop during scrolling.
    const profiles = main.querySelectorAll('.symposium-profile');
    const targets = [...main.querySelectorAll('section')].map(section => section.querySelector('h2'))
      .filter(heading => heading && heading.getBoundingClientRect().top >= innerHeight &&
        !heading.closest('.symposium-note'));
    targets.push(...main.querySelectorAll('.pipeline-icon, .venue-list svg'));
    targets.push(...profiles);

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        seen.add(entry.target);
        entry.target.classList.add('playing');
      }
    }, { rootMargin: '0px 0px -6% 0px' });
    for (const profile of profiles) {
      if (!seen.has(profile)) profile.classList.add('trace-ready');
    }
    for (const target of targets) {
      if (!seen.has(target)) observer.observe(target);
    }

    const diagram = main.querySelector('.dlens-workflow');
    let stopDiagram;
    if (diagram) {
      let inView = false;
      const updateDiagram = () => diagram.classList.toggle('playing', inView && !document.hidden);
      const diagramObserver = new IntersectionObserver(entries => {
        const entry = entries[entries.length - 1];
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.05;
        updateDiagram();
      }, { threshold: 0.05 });
      diagramObserver.observe(diagram);
      document.addEventListener('visibilitychange', updateDiagram);
      stopDiagram = () => {
        diagramObserver.disconnect();
        document.removeEventListener('visibilitychange', updateDiagram);
        diagram.classList.remove('playing');
      };
    }

    const mark = document.querySelector('.footer-brand .brand-mark');
    const stopMark = mark && watchFooterMark(mark);

    // Switching projects changes the content in place. Keep focus on the radio controls.
    const picker = main.querySelector('.hero-switch');
    context.add('showProject', event => {
      if (event.target.matches(':focus-visible')) return;
      const panel = [...main.querySelectorAll('.lab-hero-copy')].find(el => el.getClientRects().length);
      if (panel) gsap.fromTo(panel, { opacity: 0.85, y: 3 },
        { ...settle, opacity: 1, y: 0, duration: 0.18, overwrite: 'auto' });
    });
    picker?.addEventListener('change', context.showProject);

    return () => {
      stopMark?.();
      stopDiagram?.();
      observer.disconnect();
      for (const target of targets) target.classList.remove('playing');
      for (const profile of profiles) profile.classList.remove('trace-ready');
      picker?.removeEventListener('change', context.showProject);
    };
  });

  function watchFooterMark(mark) {
    const arcs = [...mark.querySelectorAll('path')];
    const point = mark.querySelector('circle + circle');
    const radius = point.getAttribute('r');
    const paths = arcs.map(arc => arc.getAttribute('d'));
    const tint = amount => 'color-mix(in srgb, currentColor, var(--accent-ink) ' + (amount * 90).toFixed(1) + '%)';
    let inView = false, delay, frame, shapes;
    const observer = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      const visible = entry.isIntersecting && entry.intersectionRatio >= 0.9;
      if (inView === visible) return;
      inView = visible;
      update();
    }, { threshold: 0.9 });
    observer.observe(mark);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      stop();
    };

    function update() {
      stop();
      if (inView && !document.hidden) {
        delay = setTimeout(play, location.hash === '#footer' ? 680 : 120);
      }
    }

    function stop() {
      clearTimeout(delay);
      if (frame === undefined) return;
      cancelAnimationFrame(frame);
      frame = undefined;
      arcs.forEach((arc, i) => {
        arc.setAttribute('d', paths[i]);
        arc.removeAttribute('fill');
      });
      point.setAttribute('r', radius);
      point.removeAttribute('fill');
    }

    function play() {
      if (!inView || document.hidden) return;
      shapes ??= paths.map(prepareArc);
      const start = performance.now();
      function tick(now) {
        const ms = (now - start) * 1.45;
        if (ms >= 2320) {
          // Keep the GIF's 4.4s cadence. No frames run during the 2.8s hold.
          stop();
          delay = setTimeout(play, 2800);
          return;
        }
        arcs.forEach((arc, i) => {
          const t = ms - i * 80;
          if (t <= 0 || t >= 1960) {
            arc.setAttribute('d', paths[i]);
            arc.removeAttribute('fill');
            return;
          }
          const focus = glide(t / 800);
          const spread = 0.81 * (1 - focus) + glide((t - 760) / 840);
          const blend = 1 - focus + glide((t - 1240) / 720);
          arc.setAttribute('d', shapes[i](spread, blend));
          arc.setAttribute('fill', tint(glide((t - 80) / 720) * (1 - glide((t - 1040) / 720))));
        });
        const pulse = glide((ms - 1410) / 450) * (1 - glide((ms - 1860) / 460));
        point.setAttribute('r', (+radius + 0.31 * pulse).toFixed(3));
        point.setAttribute('fill', tint(pulse));
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
  }

  // Match the logo animation's cubic-bezier(.77, 0, .175, 1).
  function glide(t) {
    if (t <= 0 || t >= 1) return Math.min(1, Math.max(0, t));
    let low = 0, high = 1;
    for (let i = 0; i < 16; i++) {
      const u = (low + high) / 2;
      const x = 3 * (1 - u) * u * (0.77 * (1 - u) + 0.175 * u) + u ** 3;
      if (x < t) low = u;
      else high = u;
    }
    const u = (low + high) / 2;
    return u * u * (3 - 2 * u);
  }

  // Each tapered outline is an M followed by cubic segments and Z. Sample both
  // edges once at playback, then bend each point source back into that outline.
  function prepareArc(path, index) {
    const { sin, cos, PI } = Math;
    const coords = path.match(/-?[\d.]+/g).map(Number);
    const segments = (coords.length - 2) / 6;
    const side = index ? -1 : 1;
    const center = PI * (index ? 0.445 : -0.55);
    const width = index ? 1.32 : 1.57;
    const radius = index ? 7.02 : 7.58;
    const samples = Array.from({ length: 48 }, (_, i) => {
      const position = segments * i / 48;
      const offset = 6 * Math.floor(position);
      const t = position % 1, s = 1 - t;
      const cubic = j => s ** 3 * coords[j] + 3 * s * s * t * coords[j + 2] +
        3 * s * t * t * coords[j + 4] + t ** 3 * coords[j + 6];
      const angle = PI * Math.min(i, 48 - i) / 24;
      return { x: cubic(offset), y: cubic(offset + 1), edge: i <= 24 ? side : -side,
        along: -side * cos(angle), taper: sin(angle) };
    });
    return (spread, blend) => {
      const points = samples.map(({ x, y, edge, along, taper }) => {
        const a = center + width * spread * along;
        const thick = (1.38 - 0.46 * spread) * taper * (1 + (taper - 1) * spread);
        const r = radius + edge * thick;
        const tangent = along * 1.38 * (1 - spread);
        const px = 14 + cos(a) * r - sin(a) * tangent;
        const py = 14 + sin(a) * r + cos(a) * tangent;
        return (px + (x - px) * blend).toFixed(3) + ' ' + (py + (y - py) * blend).toFixed(3);
      });
      return 'M' + points.join('L') + 'Z';
    };
  }
})();
