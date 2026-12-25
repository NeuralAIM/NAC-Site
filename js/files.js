// The heavy files of the first page. In the internet they come from mirrors of the repository (NAC_FILES in config.js, written by tools/publish.ps1): GitHub Pages itself gives some visitors only 200 KB a second.
// A source that is slow or silent gets a rival, the first whole file wins. Last comes the site itself.
const MB = {"a/mirage1.bin": 4.5, "a/mirage2.bin": 5.4, "a/crew.bin": 5, "a/mirage1_s.bin": 3.4, "a/mirage2_s.bin": 4.6, "a/crew_s.bin": 3.3, "a/round.bin": .2, "a/asks.bin": .16}, BASES = [...(window.NAC_FILES || []), ""], jobs = new Map(); let told = null, all = false;
export const progress = f => { told = f; tell(); }, whole = () => { all = true; tell(); };      // whole: from now on the files that come after the first picture count too
const tell = () => { let a = 0, b = 0; for (const j of jobs.values()) if (all || !j.late) { a += Math.min(j.have, j.size); b += j.size; } told?.(b ? a / b : 0); };
// after: this file waits until that one has (almost) come, so that the first picture gets the whole line for itself
export function file(u, after) { if (!jobs.has(u)) jobs.set(u, load(u, jobs.get(after))); return jobs.get(u); }
export async function unpacked(u) { const j = file(u), b = await j.bytes; j.bytes = null; return new Response(b.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }      // every file is read once
// the big ones are opened beside the page (unpack.js), under the same version as this file
let hand = null, asked = 0; const wait = new Map(); export async function opened(u) {
  if (!hand) { hand = new Worker(new URL("unpack.js" + new URL(import.meta.url).search, import.meta.url)); hand.onmessage = ({data: [i, r, e]}) => { const [ok, no] = wait.get(i); wait.delete(i); r ? ok(r) : no(new Error(u + " " + e)); if (i === 3) { hand.terminate(); hand = null; } }; hand.onerror = e => { for (const [, no] of wait.values()) no(new Error("unpack.js " + (e.message || ""))); }; }
  const j = file(u), b = await j.bytes; j.bytes = null; return new Promise((ok, no) => { wait.set(++asked, [ok, no]); hand.postMessage([asked, b]); }); }
function load(u, before) {
  const job = {have: 0, size: (MB[u] || .1) * 1e6, late: !!before}, runs = []; job.soon = new Promise(f => { job.near = f; });
  job.bytes = new Promise((done, fail) => {
    let left = 0, next = 0, over = false, timer = 0; const now = () => performance.now() / 1000;
    const start = () => { const r = {n: 0, t: now(), stop: new AbortController()}; runs.push(r); left++; pull(BASES[next++] + u, r, job).then(b => { if (over) return; over = true; clearInterval(timer); for (const x of runs) if (x !== r) x.stop.abort(); job.have = job.size; tell(); job.near(); done(b); }, e => { left--; if (over) return; if (next < BASES.length) start(); else if (!left) { clearInterval(timer); job.near(); fail(e); } }); };
    const go = () => { timer = setInterval(() => { const r = runs.at(-1), s = now() - r.t; if (next < BASES.length && s > 2.5 && (job.size - r.n) * s > 7 * (r.n || 1)) start(); }, 500); start(); }; before ? before.soon.then(go) : go();      // more than 7 seconds still to go
  });
  job.bytes.catch(() => { }); return job;
}
async function pull(url, r, job) {
  const a = await fetch(url, {signal: r.stop.signal}); if (!a.ok) throw new Error(url + " " + a.status); const from = a.body.getReader(), l = [];
  for (;;) { const {done, value} = await from.read(); if (done) break; if (!l.length && value[0] !== 31) throw new Error(url + " is another file"); l.push(value); r.n += value.length; if (r.n > job.have) { job.have = r.n; if (job.size - r.n < 4e5) job.near(); tell(); } }
  return new Blob(l);
}
