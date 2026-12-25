// The heavy files of the first page. In the internet they come from mirrors of the repository (NAC_FILES in config.js, written by tools/publish.ps1): GitHub Pages itself gives some visitors only 200 KB a second.
// A source that is slow or silent gets a rival, the first whole file wins. Last comes the site itself.
const MB = {"a/mirage.bin": 10.8, "a/people.bin": 5.4, "a/mirage_s.bin": 8.9, "a/people_s.bin": 3.7, "a/round.bin": .2, "a/asks.bin": .16}, BASES = [...(window.NAC_FILES || []), ""], jobs = new Map(); let told = null;
export const progress = f => { told = f; tell(); };
const tell = () => { let a = 0, b = 0; for (const j of jobs.values()) { a += Math.min(j.have, j.size); b += j.size; } told?.(b ? a / b : 0); };
export function file(u) { if (!jobs.has(u)) jobs.set(u, load(u)); return jobs.get(u); }
export async function unpacked(u) { const j = file(u), b = await j.bytes; j.bytes = null; return new Response(b.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }      // every file is read once
function load(u) {
  const job = {have: 0, size: (MB[u] || .1) * 1e6}, runs = [];
  job.bytes = new Promise((done, fail) => {
    let left = 0, next = 0, over = false, timer = 0; const now = () => performance.now() / 1000;
    const start = () => { const r = {n: 0, t: now(), stop: new AbortController()}; runs.push(r); left++; pull(BASES[next++] + u, r, job).then(b => { if (over) return; over = true; clearInterval(timer); for (const x of runs) if (x !== r) x.stop.abort(); job.have = job.size; tell(); done(b); }, e => { left--; if (over) return; if (next < BASES.length) start(); else if (!left) { clearInterval(timer); fail(e); } }); };
    timer = setInterval(() => { const r = runs.at(-1), s = now() - r.t; if (next < BASES.length && s > 2.5 && (job.size - r.n) * s > 7 * (r.n || 1)) start(); }, 500); start();      // more than 7 seconds still to go
  });
  job.bytes.catch(() => { }); return job;
}
async function pull(url, r, job) {
  const a = await fetch(url, {signal: r.stop.signal}); if (!a.ok) throw new Error(url + " " + a.status); const from = a.body.getReader(), l = [];
  for (;;) { const {done, value} = await from.read(); if (done) break; if (!l.length && value[0] !== 31) throw new Error(url + " is another file"); l.push(value); r.n += value.length; if (r.n > job.have) { job.have = r.n; tell(); } }
  return new Blob(l);
}
