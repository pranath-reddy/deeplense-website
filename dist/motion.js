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
      const relief = main.querySelector('.relief-screen');
      const plate = main.querySelector('.masthead-plate img');
      const steps = main.querySelectorAll('.masthead-workflow li');
      if (relief) {
        intro.from(relief, { scaleY: 0.96, transformOrigin: 'center bottom', opacity: 0.65,
          duration: 0.64, clearProps: 'transform,transformOrigin,opacity' }, 0.08);
      } else if (plate) {
        intro.from(plate, { scale: 1.015, duration: 0.5 }, 0.04);
      } else if (steps.length) {
        intro.from(steps, { x: -4, opacity: 0.78, stagger: 0.045 }, 0.04);
      }
    }

    // All scroll entrances are one-shot. Let the browser detect visibility and
    // composite the animation without running a JavaScript loop during scrolling.
    const profile = main.querySelector('.symposium-profile');
    const targets = [...main.querySelectorAll('section')].map(section => section.querySelector('h2'))
      .filter(heading => heading && heading.getBoundingClientRect().top >= innerHeight &&
        !heading.closest('.symposium-note'));
    targets.push(...main.querySelectorAll('.pipeline-icon, .venue-list svg'));
    if (profile) targets.push(profile);

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        seen.add(entry.target);
        entry.target.classList.add('playing');
      }
    }, { rootMargin: '0px 0px -6% 0px' });
    if (profile && !seen.has(profile)) profile.classList.add('trace-ready');
    for (const target of targets) {
      if (!seen.has(target)) observer.observe(target);
    }

    const diagram = main.querySelector('.dlens-workflow');
    const playback = diagram?.querySelector('.dlens-playback');
    let stopDiagram;
    if (playback) {
      let inView = false;
      const updateDiagram = () => diagram.classList.toggle('playing', inView && !document.hidden);
      const diagramObserver = new IntersectionObserver(entries => {
        const entry = entries[entries.length - 1];
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.05;
        updateDiagram();
      }, { threshold: 0.05 });
      const togglePlayback = () => {
        const paused = diagram.classList.toggle('is-paused');
        const action = paused ? 'Resume' : 'Pause';
        playback.textContent = action;
        playback.setAttribute('aria-label', action + ' diagram animation');
      };
      playback.hidden = false;
      playback.addEventListener('click', togglePlayback);
      diagramObserver.observe(diagram);
      document.addEventListener('visibilitychange', updateDiagram);
      stopDiagram = () => {
        diagramObserver.disconnect();
        document.removeEventListener('visibilitychange', updateDiagram);
        playback.removeEventListener('click', togglePlayback);
        playback.hidden = true;
        diagram.classList.remove('playing');
      };
    }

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
      stopDiagram?.();
      observer.disconnect();
      for (const target of targets) target.classList.remove('playing');
      profile?.classList.remove('trace-ready');
      picker?.removeEventListener('change', context.showProject);
    };
  });
})();
