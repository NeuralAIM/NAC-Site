// Small pieces every page is built of. Text from the server only ever becomes a text node.
import {st} from "./api.js?e8570322";
import {tr, en, LOCALE, plural} from "./lang.js?e8570322";
const SVG = "http://www.w3.org/2000/svg", SVGS = new Set(["svg", "path", "circle", "line", "polyline", "rect", "g", "defs", "linearGradient", "stop", "clipPath", "text"]);
// h("div.card#a", {onclick, style: {"--x": 1}, title}, ...children); nothing for null and false
export function h(sel, a, ...c) {
  if (a === null || typeof a !== "object" || Array.isArray(a) || a.nodeType) { c.unshift(a); a = {}; }
  const m = /^([\w-]+)?((?:[.#][\w-]+)*)$/.exec(sel), t = m[1] || "div", e = SVGS.has(t) ? document.createElementNS(SVG, t) : document.createElement(t), cl = [];
  for (const x of m[2].match(/[.#][\w-]+/g) || []) x[0] === "#" ? e.id = x.slice(1) : cl.push(x.slice(1));
  for (const [k, v] of Object.entries(a)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") cl.push(...v.split(" ").filter(Boolean)); else if (k === "style") for (const [p, x] of Object.entries(v)) x !== null && x !== undefined && e.style.setProperty(p, x);
    else if (k.startsWith("on")) e[k] = v; else e.setAttribute(k, v === true ? "" : v);
  }
  if (cl.length) e.setAttribute("class", cl.join(" ")); e.append(...c.flat(9).filter(x => x !== null && x !== undefined && x !== false).map(x => x.nodeType ? x : String(x))); return e;
}
// Only what has changed is replaced: a button that is being pressed while fresh numbers arrive stays the same button.
const EV = ["onclick", "onsubmit", "oninput", "onchange", "onkeydown", "onpointermove", "onpointerleave", "onclose", "oncancel", "onerror"];
export function morph(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName || a.dataset?.k !== b.dataset?.k) return a.replaceWith(b); if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
  if (a.dataset?.keep !== undefined) return;
  for (const x of [...a.attributes]) if (x.name !== "style" && x.name !== "open" && !b.hasAttribute(x.name)) a.removeAttribute(x.name);
  for (const x of b.attributes) if (x.name !== "style" && a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value);
  if (a.style && a.style.cssText !== b.style.cssText) a.style.cssText = b.style.cssText; for (const e of EV) if (a[e] !== b[e]) a[e] = b[e];
  if (a.nodeName !== "INPUT" && a.nodeName !== "TEXTAREA" && a.nodeName !== "SELECT") kids(a, [...b.childNodes]);
}
export function kids(a, l) { l = l.flat(9).filter(x => x !== null && x !== undefined && x !== false).map(x => x.nodeType ? x : document.createTextNode(String(x))); const o = [...a.childNodes]; l.forEach((x, i) => o[i] ? morph(o[i], x) : a.append(x)); o.slice(l.length).forEach(x => x.remove()); }

// ---------- signs ----------
const I = {
  play: "M12 3v4M12 17v4M3 12h4M17 12h4M12 12h.01M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0", stats: "M4 20V11M10 20V4M16 20v-6M21 20H3", top: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.500 5", matches: "M4 6h16M4 12h16M4 18h10", rules: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5", start: "M12 3v12M7 10l5 5 5-5M4 20h16",
  send: "M4 12l16-8-6 16-2.500-6.500z", friends: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M2.500 20c.4-3.600 3-5.500 6.500-5.500s6.100 1.900 6.500 5.500M16 4.300a3.500 3.500 0 0 1 0 6.400M18.500 14.800c1.800.8 2.800 2.600 3 5.200", plus: "M12 5v14M5 12h14", check: "M5 12.500l4.500 4.500L19 7.500", x: "M6 6l12 12M18 6L6 18", copy: "M9 9h11v11H9zM5 15H4V4h11v1", link: "M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1-1", down: "M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7.500V12l3 2", server: "M4 5h16v5H4zM4 14h16v5H4zM8 7.500h.01M8 16.500h.01", flag: "M5 21V4M5 4h13l-3 4 3 4H5", search: "M16.500 16.500L21 21M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0", out: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9", right: "M9 5l7 7-7 7", left: "M15 5l-7 7 7 7", crown: "M4 18h16M4 15L3 7l5 3.500L12 5l4 5.500L21 7l-1 8z", undo: "M9 6L4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3",
  eye: "M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6", hidden: "M4 4l16 16M9.500 5.900A9 9 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a17 17 0 0 1-3 3.700M6.200 7.500A16 16 0 0 0 2.500 12S6 18.500 12 18.500c1.500 0 2.900-.4 4.100-1M10 10a3 3 0 0 0 4 4.200", shield: "M12 3l7.500 3v5.500c0 4.700-3 7.800-7.500 9.500-4.500-1.700-7.500-4.800-7.500-9.500V6z", person: "M12 11.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4.500 21c.5-4.200 3.400-6.500 7.500-6.500s7 2.300 7.500 6.500",
  os: "M3.500 5h17v11h-17zM8.500 20h7M12 16v4", ban: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M5.700 5.700l12.600 12.600", code: "M8.500 7l-5 5 5 5M15.500 7l5 5-5 5", smoke: "M7 18a4 4 0 0 1-.6-7.950A5.500 5.500 0 0 1 17 9a4.500 4.500 0 0 1 0 9zM4 21.500h9", film: "M3.500 5h17v14h-17zM8 5v14M16 5v14M3.500 12h17", pause: "M8 5v14M16 5v14",
  head: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4M12 1v5M12 18v5M1 12h5M18 12h5", gear: "M12 15.200a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400M10.300 3h3.400l.5 2.600 1.900 1.100 2.500-.9 1.700 2.900-2 1.700v2.200l2 1.700-1.700 2.900-2.500-.9-1.900 1.100-.5 2.600h-3.400l-.5-2.600-1.900-1.100-2.500.9-1.700-2.900 2-1.700v-2.200l-2-1.700 1.700-2.900 2.500.9 1.900-1.100z",
  skull: "M8 20v-3c-2.500-1-4-3.300-4-6a8 8 0 0 1 16 0c0 2.700-1.500 5-4 6v3zM9 12h.01M15 12h.01M12 17v3", bomb: "M7 9h10v11H7zM9 9V6h6v3M12 6V3M10 13h4M10 16h4", kit: "M7 4l5 8M17 4l-5 8M9.500 17.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0M19.500 17.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0M8.500 15.500L12 12l3.500 3.500", time: "M7 3h10M7 21h10M8 3v4l8 10v4M16 3v4L8 17v4", mail: "M3.500 6h17v12h-17zM4 6.500l8 6.500 8-6.500", bell: "M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4", map: "M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14", spark: "M4 16l4-5 4 3 4-7 4 4"
};
export const icon = (n, c = "") => h("svg", {class: "ic " + c, viewBox: "0 0 24 24", "aria-hidden": "true"}, h("path", {d: I[n]}));
export const steamIcon = () => h("svg", {class: "ic full", viewBox: "0 0 24 24", "aria-hidden": "true"}, h("path", {d: "M12 2a10 10 0 0 0-9.960 9.060l5.340 2.210a2.830 2.830 0 0 1 1.730-.5l2.380-3.450v-.05a3.770 3.770 0 1 1 3.860 3.770l-3.400 2.420a2.840 2.840 0 0 1-5.620.57l-3.820-1.580A10 10 0 1 0 12 2M8.300 17.180l-1.220-.51a2.130 2.130 0 1 0 1.230-2.900l1.260.52a1.570 1.570 0 0 1-1.270 2.890m9.470-7.900a2.510 2.510 0 1 0-5.030 0 2.510 2.510 0 0 0 5.030 0m-4.400 0a1.890 1.890 0 1 1 3.780 0 1.890 1.890 0 0 1-3.780 0"}));
export const mark = () => h("svg", {class: "mark", viewBox: "0 0 32 32", "aria-hidden": "true"}, h("path", {class: "disc", d: "M17 5a11 11 0 0 0 0 22z"}), h("path", {class: "wall", d: "M20 3h4v26h-4z"}));

// the level: ten parts of a ring
const arc = (i, r = 17) => { const a = (-90 + 36 * i + 5) * Math.PI / 180, b = (-90 + 36 * (i + 1) - 5) * Math.PI / 180, f = x => (20 + x).toFixed(2); return `M${f(r * Math.cos(a))} ${f(r * Math.sin(a))}A${r} ${r} 0 0 1 ${f(r * Math.cos(b))} ${f(r * Math.sin(b))}`; };
export const LEVELS = [0, 700, 850, 950, 1050, 1150, 1275, 1425, 1600, 1800];
export const levelOf = r => LEVELS.filter(x => r >= x).length;
export const VOID = tr("не в счёт");      // a match from the time of the calibration, or a stopped one
export const level = (p, c = "") => { const l = typeof p === "number" ? p : p.level; if (!l) return null; const t = tr`Уровень ${l} из 10`; return h("span", {class: `lvl l${l} ${c}`, title: t, role: "img", "aria-label": t}, h("svg", {viewBox: "0 0 40 40", "aria-hidden": "true"}, Array.from({length: 10}, (_, i) => h("path", {d: arc(i), class: i < l ? "on" : ""}))), h("b", {"aria-hidden": "true"}, l)); };

// a picture for people who have none: the same person always gets the same one
const TONES = [["#3a2a20", "#ff8a45"], ["#22303b", "#8fb7d9"], ["#2f2f33", "#d8d4cb"], ["#3b2d1b", "#f0b35a"], ["#23332f", "#86c5ae"], ["#33262b", "#e09a9a"], ["#2a2c3c", "#a9aee0"], ["#2c3324", "#b7c786"]];
const hash = s => { let x = 2166136261; for (const c of String(s)) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return () => ((x = Math.imul(x ^ x >>> 15, 2246822519) ^ Math.imul(x ^ x >>> 13, 3266489917)) >>> 0) / 4294967296; };
function drawn(id) { const r = hash(id), [a, b] = TONES[Math.floor(r() * TONES.length)], turn = Math.floor(r() * 4) * 90, k = Math.floor(r() * 4), x = 10 + r() * 6; return h("svg", {class: "ava", viewBox: "0 0 40 40", "aria-hidden": "true"}, h("rect", {width: 40, height: 40, fill: a}), h("g", {fill: b, transform: `rotate(${turn} 20 20)`}, k === 0 ? [h("path", {d: `M0 40V${22 + x / 3}L40 ${x}V40z`}), h("circle", {cx: 12, cy: 12, r: 5})] : k === 1 ? [h("circle", {cx: x, cy: 20, r: 12}), h("rect", {x: x + 14, y: 6, width: 4, height: 28})] : k === 2 ? [h("path", {d: `M0 0H${x + 8}L0 ${x + 14}z`}), h("path", {d: `M40 40H${32 - x}L40 ${26 - x}z`, opacity: .6})] : [h("rect", {x: 0, y: 26, width: 40, height: 5}), h("circle", {cx: 8 + x, cy: 18, r: 8}), h("rect", {x: 0, y: 34, width: 40, height: 2, opacity: .6})])); }
// the player has the program NAC running: a small shield beside the name
// only while playing without the program is allowed: when everybody has to have it, the sign says nothing
export const trust = p => st.info?.must === false && p.trust && !p.banned && !p.reason ? h("i.trust", {title: tr("Доверие выше: играет с программой NAC"), role: "img", "aria-label": tr("Доверие выше")}, icon("shield")) : null;
export const ava = (p, c = "") => p.avatar ? h("img", {class: "ava " + c, src: p.avatar, alt: "", loading: "lazy", referrerpolicy: "no-referrer", width: 64, height: 64, onerror: e => { e.target.onerror = null; e.target.replaceWith(ava({id: p.id}, c)); }}) : (e => { if (c) e.setAttribute("class", "ava " + c); return e; })(drawn(p.id));

// ---------- words ----------
export const MAPS = {de_mirage: "Mirage", de_dust2: "Dust 2", de_ancient: "Ancient", de_anubis: "Anubis", de_nuke: "Nuke", de_inferno: "Inferno", de_overpass: "Overpass", de_vertigo: "Vertigo", de_cbble: "Cobblestone"};
export const mapName = m => MAPS[m] || (m || "").replace(/^(de|cs)_/, "").replace(/^./, x => x.toUpperCase());
export const mapPic = (m, small) => MAPS[m] ? `a/map_${m.slice(3)}${small ? "_s" : ""}.webp` : null;
export const pic = (m, small = true) => mapPic(m) ? h("img", {class: "pic", src: mapPic(m, small), alt: "", loading: small ? "lazy" : null, width: small ? 480 : 1280, height: small ? 270 : 720}) : h("span.pic");
export const GUN = {ak47: "AK-47", m4a1: "M4A4", m4a1_silencer: "M4A1-S", awp: "AWP", ssg08: "SSG 08", deagle: "Desert Eagle", usp_silencer: "USP-S", glock: "Glock-18", hkp2000: "P2000", galilar: "Galil AR", famas: "FAMAS", mp9: "MP9", mac10: "MAC-10", p250: "P250", tec9: "Tec-9", fiveseven: "Five-SeveN", aug: "AUG", sg556: "SG 553", ump45: "UMP-45", p90: "P90", mp7: "MP7", mp5sd: "MP5-SD", bizon: tr("ПП-19 Бизон"), nova: "Nova", xm1014: "XM1014", mag7: "MAG-7", sawedoff: "Sawed-Off", negev: "Negev", m249: "M249", scar20: "SCAR-20", g3sg1: "G3SG1", elite: "Dual Berettas", revolver: "R8", cz75a: "CZ75", hegrenade: tr("Осколочная граната"), inferno: tr("Огонь"), molotov: tr("Огонь"), knife: tr("Нож"), taser: "Zeus", world: tr("Другое")};
export const many = (n, a, b, c) => `${n} ${plural(n, a, b, c)}`;
export const sign = d => d > 0 ? "+" + d : d < 0 ? "−" + -d : "0", clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`, num = (x, d = 2) => x === undefined || x === null ? "–" : x.toFixed(d).replace(".", en ? "." : ","), pct = (a, b) => b ? Math.round(100 * a / b) + "%" : "–";
const dayOf = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const day = t => { const d = new Date(t * 1000), n = new Date(), k = Math.round((dayOf(n) - dayOf(d)) / 864e5); return k === 0 ? tr("Сегодня") : k === 1 ? tr("Вчера") : d.toLocaleDateString(LOCALE, {day: "numeric", month: "long", ...(d.getFullYear() !== n.getFullYear() && {year: "numeric"})}); };
export const hour = t => new Date(t * 1000).toLocaleTimeString(LOCALE, {hour: "2-digit", minute: "2-digit"}), when = t => day(t) + ", " + hour(t);

export const seasonName = s => ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"].map(x => tr(x))[s % 100 - 1] + " " + Math.floor(s / 100);

// ---------- what appears over the page ----------
let bye; export function toast(t, bad) { let e = document.getElementById("toast"); if (!e) { e = h("div#toast", {role: "status", popover: "manual"}); document.body.append(e); } kids(e, [icon(bad ? "x" : "check"), h("span", tr(t))]); e.className = bad ? "bad" : ""; try { if (e.matches(":popover-open")) e.hidePopover(); e.showPopover(); } catch { } clearTimeout(bye); bye = setTimeout(() => { try { e.hidePopover(); } catch { } }, 5000); }
export const copy = async (t, said = "Скопировано") => { try { await navigator.clipboard.writeText(t); toast(said); } catch { toast("Браузер не дал скопировать. Выделите текст и нажмите Ctrl+C", true); } };
export function dialog(cls, label, make) { const d = h("dialog", {class: cls, "aria-label": tr(label)}); d.append(...[make(() => d.close())].flat()); d.onclose = () => d.remove(); d.onclick = e => { if (e.target === d) d.close(); }; document.body.append(d); d.showModal(); return d; }
// The network reads the recording of a match: how far it is, by how long the last matches have taken. The bar goes on only forward and is full only when the answer is there; when it takes longer than usual it says so instead of counting
const READS = new Map(), reads = (t, all) => { const x = (performance.now() - t) / 1000, left = Math.ceil(all - x), v = x < all ? .9 * x / all : 1 - .1 * Math.exp((all - x) / 12); return {v: Math.max(0, v).toFixed(3), text: left > 0 ? tr`Результат примерно через ${left} с` : tr("Почти готово")}; };
export const readFor = id => READS.has(String(id)) ? (performance.now() - READS.get(String(id)).t) / 1000 : 0;
export function reading(id, ago, all) {
  id = String(id); if (!READS.has(id)) READS.set(id, {t: performance.now() - ago * 1000, all}); const r = READS.get(id), n = reads(r.t, r.all); return h("span.reading", {"data-read": id}, h("b", tr("Нейросеть анализирует матч")), h("i", {style: {"--v": n.v}}), h("small", n.text));
}
setInterval(() => { for (const e of document.querySelectorAll("[data-read]")) { const r = READS.get(e.dataset.read), i = e.querySelector("i"), s = e.querySelector("small"); if (!r || !i || !s) continue; const n = reads(r.t, r.all); i.style.setProperty("--v", n.v); if (s.textContent !== n.text) s.textContent = n.text; } }, 250);
// a switch between two or three words, arrows work. Like toast, empty and table it looks up plain words itself
export const choice = (label, list, now, pick, c = "") => h("div", {class: "choice " + c, role: "radiogroup", "aria-label": tr(label), onkeydown: e => { const k = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!k) return; e.preventDefault(); const b = [...e.currentTarget.children], i = (b.indexOf(document.activeElement) + k + b.length) % b.length; b[i].focus(); b[i].click(); }}, list.map(([v, t]) => h("button", {type: "button", role: "radio", "aria-checked": String(v === now), tabindex: v === now ? 0 : -1, onclick: () => pick(v)}, typeof t === "string" ? tr(t) : t)));
export const ring = (part, inner, c = "") => h("div", {class: "ring " + c}, h("svg", {viewBox: "0 0 120 120", "aria-hidden": "true"}, h("circle", {cx: 60, cy: 60, r: 54}), h("circle", {class: "go", cx: 60, cy: 60, r: 54, pathLength: 100, style: {"stroke-dashoffset": 100 - 100 * Math.max(0, Math.min(1, part))}})), inner);
export const empty = (title, text, ...b) => h("section.empty", mark(), h("h2", tr(title)), text && h("p", tr(text)), b.length ? h("div.acts", b) : null);
