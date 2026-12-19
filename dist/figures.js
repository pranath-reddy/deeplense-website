// Ambient motion is a progressive enhancement of the homepage illustrations.
// All labels, links and the original figures work before this script runs.
(() => {
  const button = document.querySelector('.figure-toggle');
  if (!button || !window.IntersectionObserver || !window.ResizeObserver || !window.Path2D) return;
  // Without :has(), the original artwork would be visible beneath the canvas.
  if (!window.CSS?.supports('selector(:has(*))')) return;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const tau = Math.PI * 2;

  // Each SVG symbol stores the visible parts of a sequence of parallel cuts.
  // A return to the left edge starts the next row. Keep occluded gaps open.
  function contours(path) {
    const rows = [];
    let end = Infinity, top = Infinity, bottom = -Infinity;
    for (const run of path.split('M').slice(1)) {
      const points = run.trim().split(/[,\s]+/).map(Number);
      if (points[0] < end) rows.push('');
      rows[rows.length - 1] += 'M' + run;
      end = points.at(-2);
      for (let i = 1; i < points.length; i += 2) {
        top = Math.min(top, points[i]);
        bottom = Math.max(bottom, points[i]);
      }
    }
    return { rows: rows.map(d => new Path2D(d)), center: (top + bottom) / 2 };
  }

  // Turn the viewing plane in a small arc around the relief. Each row stays
  // rigid. Only its projected position and illumination change with depth.
  function profile({ rows, center }, index, feature) {
    const offset = (index % 3) * .14 + Math.floor(index / 3) * .19;
    const period = [13.2, 17.6, 15.4][index % 3];
    return (ctx, seconds, dark) => {
      const angle = tau * (seconds / period - offset);
      const yaw = Math.sin(angle);
      const pitch = Math.cos(angle);
      const pass = seconds / 8.8 - offset;
      ctx.translate(160, 73);
      // Leave room for the outermost rows at both ends of the arc.
      ctx.scale(.91, .91);
      ctx.lineJoin = ctx.lineCap = 'round';
      ctx.strokeStyle = feature ? '#c7dfff' : dark ? '#d4ccfc' : '#514289';
      for (let i = 0; i < rows.length; i++) {
        const depth = i / (rows.length - 1) - .5;
        const light = (.5 + .5 * Math.cos(tau * (depth * .67 - pass))) ** 10;
        ctx.lineWidth = (feature ? 1.1 : 1.36) + .58 * light;
        ctx.globalAlpha = Math.min(1, (feature ? .75 : .66) + .31 * light);
        ctx.save();
        ctx.transform(1, .052 * yaw, 0, 1, depth * 28 * yaw, depth * 6 * pitch);
        ctx.translate(-160, -center);
        ctx.stroke(rows[i]);
        ctx.restore();
      }
    };
  }

  // Sample the spacing of the peaks in hf-skip-wave.svg once. A continuous
  // phase travels from broad to fine oscillations through the same envelope.
  function spectrum() {
    const peaks = [0, 56, 105, 138, 162, 184, 202, 218, 232, 243, 254, 263, 272, 280, 288];
    const amplitude = [0, 25, 32, 35, 38, 38, 37, 33, 31, 26, 24, 19, 17, 11, 9];
    const samples = [];
    function interpolate(values, i, t) {
      const a = values[i - 1] ?? values[i], b = values[i];
      const c = values[i + 1], d = values[i + 2] ?? c;
      return b + .5*t*(c-a + t*(2*a-5*b+4*c-d + t*(3*(b-c)+d-a)));
    }
    for (let i = 0; i < peaks.length-1; i++) {
      for (let j = 0; j < 20; j++) {
        const u = j / 20, phase = Math.PI * (i + u);
        const x = interpolate(peaks, i, u);
        const a = interpolate(amplitude, i, u);
        samples.push([x, 43 + 15 * Math.exp(-x/38), a * Math.cos(phase), a * Math.sin(phase)]);
      }
    }
    return (ctx, seconds) => {
      ctx.translate(2, 19);
      ctx.transform(1, -.0524, 0, 1, 0, 0);
      ctx.strokeStyle = '#51488c';
      ctx.lineJoin = ctx.lineCap = 'round';
      const phase = tau * seconds / 8.8;
      for (let row = 0; row < 13; row++) {
        const c = Math.cos(phase - row * .021), s = Math.sin(phase - row * .021);
        ctx.lineWidth = 1.35 + .4 * (.5 + .5 * Math.cos(phase - row * .42)) ** 4;
        ctx.beginPath();
        for (const [x, y, a, b] of samples) ctx.lineTo(x, y + a*c + b*s);
        ctx.stroke();
        ctx.translate(2, 4);
      }
    };
  }

  function field(ctx, seconds, dark) {
    // Concentric contours spread from the same focus as the still gradient.
    const phase = (seconds / 8.8) % 1;
    ctx.translate(93.6, 178.6);
    ctx.strokeStyle = dark ? '#f6f6ff' : '#14213e';
    for (let row = 0; row < 41; row++) {
      const r = 15 * (row + phase);
      ctx.globalAlpha = Math.min(1,r/15) * (.58 + .42 * (.5+.5*Math.cos(tau*(r/180-seconds/13.2)))**3);
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * .42, 0, 0, tau);
      ctx.stroke();
    }
  }

  // A stylized spiral density wave. The lines bunch together along two
  // logarithmic arms. Draw the disk in its own plane before tilting it.
  function spiralGalaxy() {
    const angleAt = r => 1.62 - 2.85 * Math.log(r / 68);
    const inclination = .493;
    const contours = [];
    for (let i = 0; i < 33; i++) {
      const radius = 9 + 4.3 * i;
      const direction = angleAt(radius);
      const path = new Path2D();
      for (let j = 0; j < 160; j++) {
        const angle = tau * j / 160;
        const r = radius * (1 + .172 * Math.cos(2 * (angle - direction)));
        path.lineTo(r * Math.cos(angle), r * Math.sin(angle));
      }
      path.closePath();
      contours.push({ path, opacity: .54 * (1 - (i / 33) ** 3) });
    }

    const arms = new Path2D();
    for (const side of [0, Math.PI]) {
      for (let i = 0; i <= 220; i++) {
        const r = 10 + .56 * i;
        const a = angleAt(r) + side + .78;
        const x = r * Math.cos(a), y = r * Math.sin(a);
        if (i) arms.lineTo(x, y);
        else arms.moveTo(x, y);
      }
    }

    // The stars travel through the pattern. Rounded orbital frequencies
    // bring each one back to its starting position at the end of the loop.
    const stars = Array.from({length: 340}, (_, i) => {
      const r = 12 + 126 * ((i * .754877666) % 1);
      const speed = Math.round(330 / Math.hypot(24, r));
      const size = .47 + .66 * Math.cos(i * 2.63) ** 8;
      return { r, speed, size, angle: i * 2.39996323, arm: angleAt(r) + .78 };
    });

    return (ctx, seconds) => {
      const phase = tau * (seconds % 105.6) / 105.6;
      ctx.translate(200, 94);
      ctx.rotate(-.215);
      ctx.save();
      ctx.scale(1, inclination);
      ctx.rotate(phase);
      ctx.strokeStyle = '#b5d6ff';
      ctx.lineWidth = 1.2;
      for (const {path, opacity} of contours) {
        ctx.globalAlpha = opacity;
        ctx.stroke(path);
      }
      ctx.strokeStyle = '#dcd5ff';
      ctx.globalAlpha = .72;
      ctx.lineWidth = 1.1;
      ctx.stroke(arms);
      ctx.restore();

      ctx.fillStyle = '#e6e3ff';
      for (const star of stars) {
        const a = star.angle + phase * star.speed;
        const density = Math.cos(a - star.arm - phase) ** 12;
        ctx.globalAlpha = .13 + .79 * density;
        ctx.beginPath();
        ctx.arc(star.r * Math.cos(a), inclination * star.r * Math.sin(a), star.size, 0, tau);
        ctx.fill();
      }
      ctx.globalAlpha = .93;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.6, 3.7, 0, 0, tau);
      ctx.fill();
    };
  }

  const scenes = new Map();
  function scene(node, draw, width = 320, height = 146) {
    if (!node) return;
    const item = { node, draw, width, height, time: 0, visible: false };
    scenes.set(node, item);
    if (draw) {
      const source = node.querySelector('svg, img') || node;
      surfaces.set(source, item);
      resize.observe(source);
    }
  }
  // Match the pixel grid instead of letting the compositor downsample dense
  // parallel strokes by a fractional factor. No layout reads during playback.
  const surfaces = new Map();
  const resize = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      const item = surfaces.get(target);
      const ratio = Math.min(3, Math.max(2, window.devicePixelRatio));
      item.pixelsX = Math.round(contentRect.width * ratio);
      item.pixelsY = Math.round(contentRect.height * ratio);
      if (item.ctx) paint(item, 0);
    }
  });
  const wave = document.querySelector('.spotlight-iclr .symposium-profile');
  if (wave) scene(wave, spectrum());
  scene(document.querySelector('.field-graphic'), field, 520, 188);
  scene(document.querySelector('.galaxy-graphic'), spiralGalaxy(), 400, 188);
  document.querySelectorAll('.pipeline-icon').forEach(node => scene(node));

  const visible = new Set();
  let paused = false, frame = 0, previous = 0, next = 0;
  const interval = 1000 / 30;
  function paint(item, dt) {
    const { node, draw, width, height, pixelsX, pixelsY } = item;
    if (!pixelsX || !pixelsY) return;
    if (!item.ctx) {
      const canvas = document.createElement('canvas');
      canvas.className = 'figure-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      item.ctx = canvas.getContext('2d');
      if (!item.ctx) {
        visible.delete(item);
        item.failed = true;
        return;
      }
    }
    const { ctx } = item;
    const { canvas } = ctx;
    if (canvas.width !== pixelsX) canvas.width = pixelsX;
    if (canvas.height !== pixelsY) canvas.height = pixelsY;
    const scale = Math.min(pixelsX / width, pixelsY / height);
    item.time += dt;
    ctx.clearRect(0, 0, pixelsX, pixelsY);
    ctx.save();
    if (draw === field) ctx.scale(pixelsX / width, pixelsY / height);
    else ctx.setTransform(scale, 0, 0, scale, (pixelsX - width*scale)/2, (pixelsY - height*scale)/2);
    draw(ctx, item.time, document.documentElement.dataset.theme === 'dark');
    ctx.restore();
    if (!canvas.isConnected) node.append(canvas);
  }

  function tick(now) {
    if (now >= next - 1) {
      const dt = previous ? Math.min(.1, (now - previous) / 1000) : 0;
      next = previous && now < next + interval ? next + interval : now + interval;
      previous = now;
      for (const item of visible) paint(item, dt);
    }
    frame = visible.size ? requestAnimationFrame(tick) : 0;
  }
  function sync() {
    const playing = !paused && motion.matches && !document.hidden;
    visible.clear();
    for (const item of scenes.values()) {
      const on = playing && item.visible;
      if (item.draw) {
        if (on && !item.failed) visible.add(item);
      } else {
        const state = motion.matches ? (on ? 'on' : 'off') : undefined;
        if (item.node.dataset.loop === state) continue;
        if (state) item.node.dataset.loop = state;
        else delete item.node.dataset.loop;
      }
    }
    if (visible.size && !frame) frame = requestAnimationFrame(tick);
    if (!visible.size && frame) {
      cancelAnimationFrame(frame);
      frame = previous = next = 0;
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) scenes.get(entry.target).visible = entry.isIntersecting;
    sync();
  });

  // Read the existing SVG sprite once, without adding another set of lens
  // samples to the site. The original <use> stays visible on any load failure.
  let prepared = false;
  async function loadProfiles() {
    const uses = document.querySelectorAll('.venue-list use, .spotlight-ml4ps use');
    if (!uses.length) return;
    const url = uses[0].getAttribute('href').split('#')[0];
    const response = await fetch(url, { cache: 'force-cache' });
    if (!response.ok) return;
    const sprite = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    const cache = new Map();
    let index = 0;
    uses.forEach(use => {
      const id = use.getAttribute('href').split('#')[1];
      const d = sprite.getElementById(id)?.querySelector('path')?.getAttribute('d');
      if (!d) return;
      if (!cache.has(id)) cache.set(id, contours(d));
      const feature = !!use.closest('.symposium-profile');
      const node = use.closest('li, .symposium-profile');
      scene(node, profile(cache.get(id), feature ? 2 : index++, feature));
      observer.observe(node);
    });
  }
  function configure() {
    button.hidden = !motion.matches;
    if (motion.matches && !prepared) {
      prepared = true;
      loadProfiles().catch(() => { /* Keep the static profiles. */ }).then(() => {
        // Prepare the first still when the browser has spare time. Only
        // visible illustrations subscribe to the shared playback clock.
        window.requestIdleCallback?.(() => {
          if (paused || !motion.matches || document.hidden) return;
          for (const item of scenes.values()) if (item.draw && !item.ctx) paint(item, 0);
        });
      });
    }
    sync();
  }
  for (const node of scenes.keys()) observer.observe(node);
  button.addEventListener('click', () => {
    paused = !paused;
    button.classList.toggle('paused', paused);
    button.title = paused ? 'Play illustrations' : 'Pause illustrations';
    button.setAttribute('aria-label', button.title);
    sync();
  });
  window.addEventListener('deeplense:themechange', () => {
    for (const item of scenes.values()) if (item.ctx) paint(item, 0);
  });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', configure);
  configure();
})();
