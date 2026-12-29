// Smoke of the game: a small volume (the cells of 20 units a grenade filled) with billows, light from the sun of the map, holes from shots and grenades.
// Four steps: billows once into a 3D texture; for every picture the density and the light of the volume; one ray for every pixel of a half-size picture; that picture is smoothed over time and laid over the scene.
import {built} from "./scene.js?2f13bd93";
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2D;`, TRI = HEAD + `
out vec2 s; void main(){ vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; s = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`,
NOISE = HEAD + `
in vec2 s; uniform float z; out vec4 o;
vec3 rnd(ivec3 c){ uvec3 v = uvec3(c) * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return vec3(v >> 8u) / 16777215.; }
float cell(vec3 p, int f){ p *= float(f); ivec3 i = ivec3(floor(p)); vec3 u = fract(p); float d = 9.; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int k = -1; k < 2; k++) { ivec3 q = ivec3(x, y, k); vec3 r = vec3(q) + rnd(((i + q) % f + f) % f + f * 57) - u; d = min(d, dot(r, r)); } return 1. - min(1., sqrt(d)); }
void main(){ vec3 p = vec3(s, z); o = vec4(cell(p, 4), cell(p, 9), cell(p, 18), cell(p, 30)); }`,
WORLD = `uniform vec3 lo, size, org, sun; uniform float age, time;`,
DENS = HEAD + WORLD + `
in vec2 s; uniform float z, fade; uniform sampler3D V, N; uniform vec4 A[8], B[8]; uniform vec4 G[3]; out vec4 o;
void main(){ vec3 q = vec3(s, z), p = lo + q * size; float c = texture(V, q).r;
  // it blows up from the point of the fall
  float r = distance(p, org), front = 330. * (1. - exp(-age * 2.6)), a;
  vec3 w = p / 390.; for (int i = 0; i < 3; i++) { vec3 k = p - G[i].xyz; w -= normalize(k + .01) * G[i].w * .06 * exp(-dot(k, k) / 60000.); }
  float puff = exp(-age * 1.4); w += (org - p) * puff * .0006; vec3 up = vec3(.0042, -.003, .0085) * time;
  float n = texture(N, w - up).r * .56 + texture(N, w * 1.02 + up.zxy * .8 + .37).g * .27 + texture(N, w - up.yzx * 1.7).b * .17, b = smoothstep(.2, .74, n), m = 1.; a = clamp((front - r + (b - .6) * 90.) / 60., 0., 1.); c *= a * a * (3. - 2. * a);
  for (int i = 0; i < 8; i++) if (A[i].w > 0.) { vec3 k = p - A[i].xyz; k -= B[i].xyz * dot(k, B[i].xyz); m *= 1. - (1. - smoothstep(.5, 1.2, length(k) / B[i].w + (b - .5) * .5)) * A[i].w; }
  for (int i = 0; i < 3; i++) if (G[i].w > 0.) m *= 1. - (1. - smoothstep(.6, 1.15, distance(p, G[i].xyz) / 175. + (b - .5) * .6)) * G[i].w;
  o = vec4(clamp((min(c * 2.5, 1.5) - (1. - b) * .8 - .12 - (1. - m) * 1.7 - fade * 1.7) * 7., 0., 1.), b, 0., 1.); }`,
LIGHT = HEAD + WORLD + `
in vec2 s; uniform float z; uniform sampler3D V, D; out vec4 o; float d(vec3 p){ vec3 q = (p - lo) / size; return any(lessThan(q, vec3(0.))) || any(greaterThan(q, vec3(1.))) ? 0. : texture(D, q).r; }
void main(){ vec3 q = vec3(s, z), p = lo + q * size; float a = 0., b = 0., t = 9.; for (int i = 0; i < 8; i++) { a += d(p + sun * t) * t * .42; if (i < 6) b += d(p + vec3(0., 0., t)) * t * .42; t *= 1.42; } o = vec4(exp(-a * .0125) * smoothstep(.05, .75, texture(V, q).g), exp(-b * .014), 0., 1.); }`,
MARCH = HEAD + WORLD + `
uniform sampler3D D, L, N; uniform sampler2D Z; uniform vec3 eye, f, r, u; uniform vec2 k, off, px, ab, za, zb; uniform float tick, flash; uniform vec3 cool, warm; out vec4 o;
void main(){ vec2 c0 = gl_FragCoord.xy / px, x = c0 * 2. - 1. - off; vec3 v = f + r * x.x * k.x + u * x.y * k.y; float l = length(v), zz = texture(Z, za + c0 * zb).r, end = zz >= .8999 ? 1e5 : ab.y / (zz * 2. - 1. + ab.x) * l; v /= l;
  vec3 a = (lo - eye) / v, b = (lo + size - eye) / v, c = min(a, b), e = max(a, b); float t = max(max(c.x, c.y), max(c.z, 0.)), last = min(min(min(e.x, e.y), e.z), end); o = vec4(0.); if (t >= last) return;
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * tick, vec2(.06711056, .00583715)))), T = 1.; t += j * 9.; vec3 C = vec3(0.); float mu = dot(v, sun), g = .9 + .35 * pow(max(mu, 0.), 6.);
  for (int i = 0; i < 90; i++) { if (t >= last || T < .02) break; vec3 p = eye + v * t, q = (p - lo) / size; vec2 y = texture(D, q).rg; float d = y.x;
    if (d < .004) { t += 9.; continue; }
    if (d < .85) d = max(0., d - (1. - d) * .8 * texture(N, p / 210. - vec3(0., 0., time * .02)).a);
    vec3 m = texture(L, q).rgb; float near1 = texture(D, q + sun * 8. / size).r, near2 = texture(D, q + sun * 21. / size).r, w = min(6., last - t), h = 1. - exp(-d * .16 * w), lit = m.r * exp(-(near1 * .55 + near2 * .75)) * 2.5 * g;
    vec3 col = (cool * (.8 + .26 * m.g) + warm * min(lit, 1.)) * mix(.8, 1.05, smoothstep(.1, .9, y.y)); float fd = distance(p, eye); col += vec3(1., .5, .16) * flash * 5200. / (fd * fd * .5 + 9000.) * (.5 + .5 * y.y);
    C += T * h * col; T *= 1. - h; t += 6.; }
  o = vec4(min(C, vec3(1. - T)), 1. - T); }`,
COPY = HEAD + `
in vec2 s; uniform sampler2D C; uniform float a; out vec4 o; void main(){ o = texture(C, s) * a; }`;
const R = Math.PI / 180, SHOTS = 8, smooth = x => (x = Math.max(0, Math.min(1, x))) * x * (3 - 2 * x);

export async function fog(gl, {small, still}) {
  const [noise, dens, light, march, copy] = (await built(gl, [NOISE, DENS, LIGHT, MARCH, COPY].map(s => [TRI, s]))).map(p => ({p, u: p.u}));
  const D3 = gl.TEXTURE_3D, D2 = gl.TEXTURE_2D, P = {noise, dens, light, march, copy}, vao = gl.createVertexArray(), half = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
  const tex = (T, make, wrap) => { const t = gl.createTexture(); gl.bindTexture(T, t); make(); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) if (T === D3 || w !== gl.TEXTURE_WRAP_R) gl.texParameteri(T, w, wrap); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
  const box = (d, f, wrap = gl.CLAMP_TO_EDGE) => { const t = tex(D3, () => gl.texStorage3D(D3, 1, f, ...d), wrap), to = Array.from({length: d[2]}, (_, z) => { const b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, z); return b; }); return {t, to, d}; }, drop = b => { gl.deleteTexture(b.t); b.to.forEach(x => gl.deleteFramebuffer(x)); };
  const use = (p, set) => { gl.useProgram(p.p); for (const [k, v] of Object.entries(set)) { const l = p.u[k]; if (l == null) continue; if (typeof v === "number") gl.uniform1f(l, v); else if (v.length === 2) gl.uniform2fv(l, v); else gl.uniform3fv(l, v); } }, bind = (p, list) => list.forEach(([k, T, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(T, t); gl.uniform1i(p.u[k], i); }), fill = (p, b) => { gl.viewport(0, 0, b.d[0], b.d[1]); b.to.forEach((f, z) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.uniform1f(p.u.z, (z + .5) / b.d[2]); gl.drawArrays(gl.TRIANGLES, 0, 3); }); };
  gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(vao); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); const n = small ? 64 : 96, N = box([n, n, n], gl.RGBA8, gl.REPEAT); use(P.noise, {}); fill(P.noise, N);
  let W = 0, H = 0, T = [], turn = 0, tick = 0, seen = false, now = 0; const views = [{W, H, T, turn, seen}, {W, H, T, turn, seen}];      // each of two pictures side by side has its own memory
  function fit(w, h) { if (w === W && h === H) return; W = w; H = h; for (const h of T) { gl.deleteTexture(h.t); gl.deleteFramebuffer(h.b); } T = [0, 1, 2].map(() => { const t = tex(D2, () => gl.texStorage2D(D2, 1, half ? gl.RGBA16F : gl.RGBA8, W, H), gl.CLAMP_TO_EDGE), b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, D2, t, 0); return {t, b}; }); seen = false; }

  // a cloud: cells = Uint8Array of the three numbers of every full cell, low = corner of the cells, org = where the grenade lies, sun = direction, free(x, y, z) = does the sun reach this place
  function make({cells, low, org, sun, free}) {
    const a = [99, 99, 99], b = [0, 0, 0]; for (let i = 0; i < cells.length; i++) { a[i % 3] = Math.min(a[i % 3], cells[i] - 3); b[i % 3] = Math.max(b[i % 3], cells[i] + 4); } const d = b.map((v, i) => v - a[i]), [X, Y, Z] = d, all = X * Y * Z; let v = new Float32Array(all); for (let i = 0; i < cells.length; i += 3) v[cells[i] - a[0] + X * (cells[i + 1] - a[1] + Y * (cells[i + 2] - a[2]))] = 1;
    // a little softened, along each of the three directions in turn
    const G = [.31, .245, .1]; for (const s of [1, X, X * Y]) { const o = new Float32Array(all); for (let i = 0; i < all; i++) o[i] = v[i] * G[0] + ((v[i - s] || 0) + (v[i + s] || 0)) * G[1] + ((v[i - 2 * s] || 0) + (v[i + 2 * s] || 0)) * G[2]; v = o; }
    const lo = low.map((q, i) => q + a[i] * 20), px = new Uint8Array(all * 2); for (let i = 0; i < all; i++) { px[i * 2] = v[i] * 255; px[i * 2 + 1] = v[i] < .02 || free(lo[0] + (i % X + .5) * 20, lo[1] + (Math.floor(i / X) % Y + .5) * 20, lo[2] + (Math.floor(i / X / Y) + .5) * 20) ? 255 : 0; }
    gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); const V = tex(D3, () => gl.texImage3D(D3, 0, gl.RG8, X, Y, Z, 0, gl.RG, gl.UNSIGNED_BYTE, px), gl.CLAMP_TO_EDGE), k = small ? 2.2 : 3.6; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    const c = {lo, size: d.map(q => q * 20), org, sun, age: 0, fade: 0, shots: [], bangs: [], V, D: box(d.map(q => Math.round(q * k)), gl.RG8), L: box(d.map(q => Math.round(q * 1.7)), gl.RG8), free() { gl.deleteTexture(V); drop(c.D); drop(c.L); },
      // how much of the light of a small thing at x, y, z comes through to the eye e, 1..0
      open(e, x, y, z) { const D0 = x - e[0], D1 = y - e[1], D2 = z - e[2]; let a = 0, b = 1; for (let i = 0; i < 3; i++) { const w = (i === 0 ? D0 : i === 1 ? D1 : D2) || 1e-6, p = (lo[i] - e[i]) / w, q = p + d[i] * 20 / w; if (p < q) { if (p > a) a = p; if (q < b) b = q; } else { if (q > a) a = q; if (p < b) b = p; } if (a >= b) return 1; } const l = Math.sqrt(D0 * D0 + D1 * D1 + D2 * D2) || 1, n = Math.min(40, Math.ceil((b - a) * l / 12)), s = (b - a) / n, front = 330 * (1 - Math.exp(-c.age * 2.6)); let m = 0; for (let i = 0; i < n; i++) { const t = a + (i + .5) * s, X0 = e[0] + D0 * t, Y0 = e[1] + D1 * t, Z0 = e[2] + D2 * t; if ((X0 - org[0]) ** 2 + (Y0 - org[1]) ** 2 + (Z0 - org[2]) ** 2 > front * front) continue; const i0 = (X0 - lo[0]) / 20 | 0, j0 = (Y0 - lo[1]) / 20 | 0, k0 = (Z0 - lo[2]) / 20 | 0; let w = v[i0 + X * (j0 + Y * k0)] || 0; if (w > .02) { for (const h of c.shots) if (h.w > .3) { const r = [X0 - h.p[0], Y0 - h.p[1], Z0 - h.p[2]], o = r[0] * h.v[0] + r[1] * h.v[1] + r[2] * h.v[2]; if (Math.hypot(r[0] - h.v[0] * o, r[1] - h.v[1] * o, r[2] - h.v[2] * o) < 30) w = 0; } for (const h of c.bangs) if (h.w > .4 && Math.hypot(X0 - h.p[0], Y0 - h.p[1], Z0 - h.p[2]) < 170) w = 0; m += w * s * l; } } return Math.exp(-m * .045 * (1 - c.fade)); }};
    return c; }
  const rect = (c, M, W, H) => { let a = 1, b = 1, x = -1, y = -1; for (let i = 0; i < 8; i++) { const p = c.lo.map((v, j) => v + (i >> j & 1) * c.size[j]), w = M[3] * p[0] + M[7] * p[1] + M[11] * p[2] + M[15]; if (w < 8) return [0, 0, W, H]; const X = (M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12]) / w, Y = (M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13]) / w; a = Math.min(a, X); x = Math.max(x, X); b = Math.min(b, Y); y = Math.max(y, Y); } a = Math.max(-1, a); b = Math.max(-1, b); x = Math.min(1, x); y = Math.min(1, y); return a >= x || b >= y ? null : [Math.floor((a + 1) / 2 * W), Math.floor((b + 1) / 2 * H), Math.ceil((x - a) / 2 * W) + 1, Math.ceil((y - b) / 2 * H) + 1]; };
  // list: far clouds first. cam: M, eye, f, r, u, k (half angles), off, ab; Z = depth of the scene; to = where to lay it; calm = the camera stands (0..1)
  // at: which picture it is, its corner and the size of the whole
  function draw(list, cam, Z, to, w, h, time, dt, calm, tone, at = [0, 0, 0, w, h]) {
    ({W, H, T, turn, seen} = views[at[0]]); try { return paint(list, cam, Z, to, w, h, time, dt, calm, tone, at); } finally { views[at[0]] = {W, H, T, turn, seen}; }
  }
  function paint(list, cam, Z, to, w, h, time, dt, calm, tone, at) {
    let any = false; const k = small ? .4 : .5, w1 = Math.round(w * k), h1 = Math.round(h * k); gl.bindVertexArray(vao); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(false); tick++;
    for (const c of list) { c.r = rect(c, cam.M, w1, h1); if (!c.r) continue; any = true; const A = new Float32Array(32), B = new Float32Array(32), G = new Float32Array(12); c.flash = 0; c.shots = c.shots.filter(s => time - s.t < 1.5); c.bangs = c.bangs.filter(s => time - s.t < 9);
      c.shots.slice(-SHOTS).forEach((s, j) => { const t = Math.max(0, time - s.t); if (t < .07 && s.lit) c.flash = Math.max(c.flash, 1 - t / .07); s.w = Math.min(1, t / .04) * (1 - Math.min(1, Math.max(0, t - .22) / 1.1) ** 1.6); A.set([...s.p, s.w], j * 4); B.set([...s.v, 34], j * 4); }); c.bangs.slice(-3).forEach((s, j) => { const t = Math.max(0, time - s.t); if (t < .12) c.flash = Math.max(c.flash, 2.2 * (1 - t / .12)); s.w = Math.min(1, t / .09) * (t < .6 ? 1 : 2 ** (-(t - .6) / 1.5)) * (1 - smooth((t - 5) / 4)); G.set([...s.p, s.w], j * 4); });
      if (c.world?.time === time) continue; if (c.far && c.world && !c.fade && !c.shots.length && !c.bangs.length && (tick + list.indexOf(c)) % 3) continue; c.world = {lo: c.lo, size: c.size, org: c.org, sun: c.sun, age: c.age, time}; use(P.dens, {...c.world, fade: c.fade}); gl.uniform4fv(P.dens.u.A, A); gl.uniform4fv(P.dens.u.B, B); gl.uniform4fv(P.dens.u.G, G); bind(P.dens, [["V", D3, c.V], ["N", D3, N.t]]); fill(P.dens, c.D); use(P.light, c.world); bind(P.light, [["V", D3, c.V], ["D", D3, c.D.t]]); fill(P.light, c.L); }
    if (!any) { seen = false; return; } fit(w1, h1); gl.viewport(0, 0, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, T[2].b); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST);
    let busy = false; for (const c of list) { if (!c.r) continue; busy ||= c.age < 2 || c.shots.length || c.bangs.length && time - c.bangs.at(-1).t < 1.5; gl.scissor(...c.r); use(P.march, {...c.world, ...cam, px: [W, H], za: [at[1] / at[3], at[2] / at[4]], zb: [w / at[3], h / at[4]], tick: tick % 64, flash: c.flash, cool: tone[0], warm: tone[1]}); bind(P.march, [["D", D3, c.D.t], ["L", D3, c.L.t], ["N", D3, N.t], ["Z", D2, Z]]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.disable(gl.SCISSOR_TEST); const a = !seen || !half || still ? 1 : busy ? .5 : .85 - .7 * calm, o = T[turn], q = T[turn ^= 1]; seen = true; gl.bindFramebuffer(gl.FRAMEBUFFER, q.b); gl.disable(gl.BLEND); use(P.copy, {a: 1}); bind(P.copy, [["C", D2, o.t]]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, a); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); bind(P.copy, [["C", D2, T[2].t]]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(at[1], at[2], w, h); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); bind(P.copy, [["C", D2, q.t]]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(null); return true; }
  return {make, draw};
}
