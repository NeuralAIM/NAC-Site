// Two languages. The Russian words stand in the code and are the keys, the English ones are in en.js. first.js has chosen the language and loaded en.js before anything else, so Russian visitors never load it.
const D = window.NAC_EN, root = document.documentElement; if (!D) root.lang = "ru";
export const en = !!D, LOCALE = en ? "en-GB" : "ru";
// tr("Играть"); tr`Уровень ${l} из 10` looks for "Уровень {} из 10"; what stands after | only tells two equal words apart: "Рейтинг|матча"
export function tr(s, ...v) {
  if (typeof s === "string") return D?.words[s] ?? (/^[^|]+\|[а-я]+$/.test(s) ? s.split("|")[0] : s); const e = D?.words[s.join("{}")]; let i = 0;
  return e === undefined ? s.reduce((a, x, k) => a + v[k - 1] + x) : e.replace(/\{(\d?)\}/g, (_, n) => v[n === "" ? i++ : +n]);
}
export const plural = (n, a, b, c) => D ? (D.many[a] || [a, a])[n === 1 ? 0 : 1] : n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c;
// Words of the service: it speaks Russian. With or without a capital and a point at the end they are the same words
export function heard(s) {
  if (!D || !s) return s; const k = s.replace(/\.$/, ""), up = k[0] !== k[0].toLowerCase(), same = x => (up ? x[0].toUpperCase() + x.slice(1) : x) + (k !== s && !/[.!?]$/.test(x) ? "." : ""), e = D.said[k[0].toLowerCase() + k.slice(1)] ?? D.said[k]; if (e !== undefined) return same(e);
  for (const [r, f] of D.like) { const m = r.exec(k); if (m) return f(heard, ...m.slice(1)) + (k !== s ? "." : ""); } return s;
}
export const low = s => s[0].toLowerCase() + s.slice(1), high = s => s[0].toUpperCase() + s.slice(1);
document.addEventListener("click", e => { if (!e.target.closest?.(".lang")) return; try { localStorage.setItem("nac_lang", en ? "ru" : "en"); } catch { return; } location.reload(); });
