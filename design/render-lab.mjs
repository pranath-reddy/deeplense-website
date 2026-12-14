// Run node design/render-lab.mjs with libwebp (cwebp) and Poppler (pdfimages).
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const side = 512;
const tau = 2 * Math.PI;
const { exp, hypot, sin, cos, floor } = Math;
const background = [7, 12, 27];
const violet = [background, [38, 39, 90], [110, 98, 186], [191, 176, 255], [255, 229, 174], [255, 255, 238]];

function color(ramp, brightness) {
  const value = Math.min(.99999, Math.max(0, brightness)) * (ramp.length - 1);
  const n = floor(value);
  return ramp[n].map((c, i) => Math.round(c + (ramp[n+1][i] - c) * (value - n)));
}

// One atlas per experiment. A hidden project needs no image request.
function renderPolar(sample) {
  const width = 2 * side, height = side;
  const ppm = Buffer.from('P6\n' + width + ' ' + height + '\n255\n');
  const rgb = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = (x % side) / (side - 1), v = 1 - (y % side) / (side - 1);
      rgb.set(sample(u, v, x >= side), (y * width + x) * 3);
    }
  }
  const out = fileURLToPath(new URL('../dist/assets/lab-polar.webp', import.meta.url));
  execFileSync('cwebp', ['-quiet', '-q', '94', '-m', '6', '-o', out, '--', '-'], { input: Buffer.concat([ppm, rgb]) });
}

// Polar prior, Fig. 1. Place a compact feature at 324° on a synthetic ring.
// Sample the SAME raster in polar coordinates, with radius increasing upward.
const radius = .60, angle = 324 * tau / 360;
const size = 150;
function ring(x, y) {
  const dr = hypot(x, y) - radius;
  const knot = hypot(x - radius * cos(angle), y - radius * sin(angle));
  return .42 * exp(-.5 * (dr / .046) ** 2) + .13 * exp(-.5 * (dr / .107) ** 2)
    + .35 * exp(-.5 * (knot / .046) ** 2) + .24 * exp(-.5 * (knot / .115) ** 2);
}
const field = Array.from({length: size}, (_, j) =>
  Array.from({length: size}, (_, i) => ring(2*i/(size-1)-1, 2*j/(size-1)-1)));
function bilinear(x, y) {
  const u = (x + 1) * (size - 1) / 2, v = (y + 1) * (size - 1) / 2;
  const i = Math.min(size - 2, floor(u)), j = Math.min(size - 2, floor(v));
  const row = k => field[k][i] * (1 - u + i) + field[k][i+1] * (u - i);
  return row(j) * (1 - v + j) + row(j+1) * (v - j);
}
renderPolar((u, v, polar) => color(violet, polar
  ? bilinear(v * cos(tau * u), v * sin(tau * u)) : bilinear(2*u-1, 2*v-1)));

// PhysLensDiff Figure 6, PDF page 16. Pack the original RGB pixels from
// rows 2–4 (reference, deflection field, analytic) in printed column order.
// Use the typeset figure directly, without interpolation or recoloring.
const dir = mkdtempSync(join(tmpdir(), 'physlensdiff-'));
try {
  const pdf = fileURLToPath(new URL('../dist/papers/2027_ai2ase_physlensdiff.pdf', import.meta.url));
  execFileSync('pdfimages', ['-f', '16', '-l', '16', pdf, join(dir, 'figure')]);
  const figure = readFileSync(join(dir, 'figure-000.ppm'));
  const header = 'P6\n1461 1020\n255\n';
  if (figure.toString('ascii', 0, header.length) !== header) {
    throw new Error('Figure 6 layout changed. Check the plate boundaries and correlations before rebuilding.');
  }
  const width = 198, height = 197;
  const sheet = [Buffer.from('P6\n1188 591\n255\n')];
  for (const top of [310, 561, 811]) {
    for (let y = top; y < top + height; y++) {
      for (let col = 0; col < 6; col++) {
        const start = header.length + 3 * (1461 * y + 48 + 241 * col);
        sheet.push(figure.subarray(start, start + width * 3));
      }
    }
  }
  const out = fileURLToPath(new URL('../dist/assets/lab-physlensdiff.webp', import.meta.url));
  execFileSync('cwebp', ['-quiet', '-z', '9', '-o', out, '--', '-'], {input: Buffer.concat(sheet)});
} finally {
  rmSync(dir, {recursive: true});
}
