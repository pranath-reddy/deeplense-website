// Run with Node and libwebp's cwebp. No trained model or dataset is used here.
// The synthetic zone plate is even in x and y, so its 2D Fourier expansion
// only needs cosine terms. Evaluate those terms at display resolution.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const n = 48, side = 160;
const half = n / 2;
const frequencies = Array.from({ length: half + 1 }, (_, k) => k);
const basis = (k, x) => Math.cos(2 * Math.PI * k * x);
const signal = (x, y) => Math.cos(Math.PI * (x * x + y * y) / n);
const samples = Array.from({ length: n }, (_, i) => i - half);
const weights = frequencies.map(k => samples.map(x =>
  basis(k, x / n) * (k === 0 || k === half ? 1 : 2) / n));
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);

const rows = samples.map(y => samples.map(x => signal(x, y)));
const spectrum = weights.map(w => {
  const column = rows.map(row => dot(w, row));
  return weights.map(v => dot(v, column));
});
const display = Array.from({ length: side }, (_, i) =>
  frequencies.map(k => basis(k, (i + .5) / side - .5)));

function reconstruct(coefficients) {
  const columns = display.map(v => coefficients.map(row => dot(v, row)));
  return display.map(u => columns.map(column => dot(u, column)));
}

// Eleven columns for τ = 0.0 … 1.0. Row 1 enters the gate, row 2 bypasses it.
// As in §6.3, the endpoints send all frequencies through one path.
const width = side * 11;
const rgb = Buffer.alloc(width * side * 2 * 3);
const original = reconstruct(spectrum);
const ramp = [[7, 12, 27], [37, 46, 91], [104, 113, 197], [181, 184, 246], [230, 239, 255]];
function pixel(x, y, value) {
  const t = Math.min(3.9999, Math.round(96 * Math.max(0, value)) / 24);
  const i = Math.floor(t);
  const offset = 3 * (y * width + x);
  for (let c = 0; c < 3; c++) {
    rgb[offset + c] = Math.round(ramp[i][c] + (ramp[i + 1][c] - ramp[i][c]) * (t - i));
  }
}
for (let step = 0; step <= 10; step++) {
  const low = reconstruct(spectrum.map((row, j) => row.map((v, k) =>
    step === 10 || Math.hypot(j, k) < step / 10 * Math.SQRT2 * half ? v : 0)));
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      pixel(step * side + x, y, low[y][x]);
      pixel(step * side + x, y + side, original[y][x] - low[y][x]);
    }
  }
}
const output = fileURLToPath(new URL('../dist/assets/lab-hf-skip.webp', import.meta.url));
execFileSync('cwebp', ['-quiet', '-z', '9', '-o', output, '--', '-'], {
  input: Buffer.concat([Buffer.from('P6\n' + width + ' ' + side * 2 + '\n255\n'), rgb])
});
