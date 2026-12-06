// Content is visible by default. The page remains usable if the library fails to load.
(() => {
  const { gsap } = window;
  if (!gsap) return;

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', context => {
    const main = document.querySelector('main');
    const opening = main.querySelector('.opening-copy, .masthead-copy, .not-found-copy');
    const settle = { duration: 0.46, ease: 'power2.out', clearProps: 'transform,opacity' };

    if (opening && !location.hash && window.scrollY === 0) {
      const intro = gsap.timeline({ defaults: settle });
      intro.from(opening.children, { y: 9, opacity: 0.75, stagger: 0.055 });
      const relief = main.querySelector('.relief-screen');
      const plate = main.querySelector('.masthead-plate img');
      const steps = main.querySelectorAll('.masthead-workflow li');
      if (relief) {
        intro.from(relief, { scaleY: 0.93, transformOrigin: 'center bottom', opacity: 0.52,
          duration: 0.85, clearProps: 'transform,transformOrigin,opacity' }, 0.08);
      } else if (plate) {
        intro.from(plate, { scale: 1.025, duration: 0.7 }, 0.04);
      } else if (steps.length) {
        intro.from(steps, { x: -6, opacity: 0.72, stagger: 0.065 }, 0.04);
      }
    }

    // All scroll entrances are one-shot. Let the browser detect visibility and
    // composite the animation without running a JavaScript loop during scrolling.
    const diagram = main.querySelector('.dlens-workflow');
    const profile = main.querySelector('.symposium-profile');
    const targets = [...main.querySelectorAll('section')].map(section => section.querySelector('h2'))
      .filter(heading => heading && heading.getBoundingClientRect().top >= innerHeight &&
        !heading.closest('.symposium-note'));
    if (profile) targets.push(profile);
    if (diagram) targets.push(diagram);

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.classList.add('playing');
      }
    }, { rootMargin: '0px 0px -6% 0px' });
    profile?.classList.add('trace-ready');
    for (const target of targets) observer.observe(target);

    // Switching projects changes the content in place. Keep focus on the radio controls.
    const picker = main.querySelector('.hero-switch');
    context.add('showProject', () => {
      const panel = [...main.querySelectorAll('.lab-hero-copy')].find(el => el.getClientRects().length);
      if (panel) gsap.fromTo(panel, { opacity: 0.76, y: 5 },
        { ...settle, opacity: 1, y: 0, duration: 0.26, overwrite: 'auto' });
    });
    picker?.addEventListener('change', context.showProject);

    return () => {
      observer.disconnect();
      for (const target of targets) target.classList.remove('playing');
      profile?.classList.remove('trace-ready');
      picker?.removeEventListener('change', context.showProject);
    };
  });
})();
