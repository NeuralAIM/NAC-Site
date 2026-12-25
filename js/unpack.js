// Opens the heavy files of the first page beside the page (a worker, started by files.js), so that nothing on it stops meanwhile. Files of tools/site_assets/squeeze.py: gzip; numbers lie by columns, only what differs from a guess, low bytes before high ones.
const BACK = 8;      // the same number in squeeze.py
const un = (b, at, n, i) => { const z = b[at + i] | b[at + n + i] << 8; return z >>> 1 ^ -(z & 1); }, un8 = z => z >>> 1 ^ -(z & 1);
// corners of triangles: how far below the highest number so far
function corners(b, at, runs) { let n = 0; for (const r of runs) n += r[1]; const o = new Uint16Array(n); let i = 0, top = 0; for (const [base, m] of runs) for (const e = i + m; i < e; i++) { const v = top - un(b, at, n, i); if (v === top) top++; o[i] = v - base; } return o; }
// points: the fourth corner beside a triangle that is known, otherwise like a neighbour
function points(b, at, len, I, runs) {
  const N = len / 20, o = new Uint16Array(N * 10), col = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18].map(c => at + c * N); let j = 0, top = 0;
  for (const [base, m] of runs) for (const j0 = j, e = j + m; j < e; j += 3) for (let k = 0; k < 3; k++) {
    const v = I[j + k] + base; if (v < top) continue; top = v + 1; const a = I[j + (k + 1) % 3] + base, c = I[j + (k + 2) % 3] + base, A = a < v, C = c < v, x = (A ? a : C ? c : v - 1) * 10, y = c * 10, O = v * 10; let z = -1;
    if (A && C) for (let q = j - 3, l = Math.max(j0, j - 3 * BACK); q >= l; q -= 3) { const r = I[q] + base, s = I[q + 1] + base, t = I[q + 2] + base; if ((r === a || s === a || t === a) && (r === c || s === c || t === c)) { z = (r + s + t - a - c) * 10; break; } }
    for (let w = 0; w < 10; w++) { const g = x < 0 ? 0 : o[x + w]; if (w === 3) o[O + 3] = (g & 255) + un8(b[col[3] + v]) & 255 | ((g >> 8) + un8(b[col[3] + N + v]) & 255) << 8; else o[O + w] = un(b, col[w], N, v) + (z >= 0 && w < 8 ? g + o[y + w] - o[z + w] : g); } }
  return o; }
// the grid of light: four channels one after another, every cell guessed from the three before it
function light(b, at, [X, Y, Z]) { const N = X * Y * Z, o = new Uint8Array(N * 4); for (let c = 0, s = at; c < 4; c++) for (let z = 0, i = c; z < Z; z++) for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++, i += 4, s++) { const l = x ? o[i - 4] : 0, u = y ? o[i - X * 4] : 0, d = x && y ? o[i - X * 4 - 4] : 0; o[i] = b[s] + (d >= Math.max(l, u) ? Math.min(l, u) : d <= Math.min(l, u) ? Math.max(l, u) : l + u - d); } return o; }
// movements: every number as the difference to the picture before
function moves(b, at, len, clips) { const o = new Int16Array(len / 2); for (const {at: a, n, w} of clips) { const s = at + a * 2, h = n * w; for (let c = 0, i = 0; c < w; c++) for (let r = 0, v = 0, q = a + c; r < n; r++, i++, q += w) o[q] = v = v + b[s + i] + (b[s + h + i] << 8); } return o; }
onmessage = async ({data: [id, blob]}) => {
  try {
    const buf = await new Response(blob.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), b = new Uint8Array(buf), d = new DataView(buf), at = 8 + d.getUint32(4, true), h = JSON.parse(new TextDecoder().decode(b.subarray(8, at))), B = h.blobs, r = {magic: d.getUint32(0, true), h, buf, at: at + B.img[0]};
    r.i = corners(b, at + B.i[0], h.runs); r.v = points(b, at + B.v[0], B.v[1], r.i, h.runs); if (B.grid) { r.grid = light(b, at + B.grid[0], h.grid.n); r.lut = b.slice(at + B.lut[0], at + B.lut[0] + B.lut[1]); } if (B.a) r.a = moves(b, at + B.a[0], B.a[1], Object.values(h.clips));
    postMessage([id, r], [buf, ...[r.i, r.v, r.grid, r.lut, r.a].filter(x => x).map(x => x.buffer)]);
  } catch (e) { postMessage([id, null, String(e)]); }
};
