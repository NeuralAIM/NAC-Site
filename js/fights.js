// Who against whom: bars from the middle to both sides, the duels of two players, and every round with the places of the kills on the map.
import {h, icon, ava, num, choice, clock, GUN} from "./ui.js?d02a2183";
import {line, how, wing} from "./match.js?d02a2183";
import {table, swing} from "./table.js?d02a2183";
import {PLANS} from "./plans.js?d02a2183";
import {tr} from "./lang.js?d02a2183";

// rows: [what, left, right, how it is written, less is better]
export const duo = rows => h("div.duo", rows.filter(r => r && (r[1] ?? r[2] ?? null) !== null).map(([t, a, b, f, low]) => { const A = Math.max(0, a || 0), B = Math.max(0, b || 0), m = Math.max(A, B, 1e-9), w = a === b ? "" : a > b === !low ? "l" : "r", say = x => x === null || x === undefined ? "–" : f ? f(x) : x; return h("div", h("b", {class: w === "l" ? "on" : ""}, say(a)), h("small", tr(t)), h("b", {class: w === "r" ? "on" : ""}, say(b)), h("i", {style: {"--v": A / m}}), h("i", {style: {"--v": B / m}})); }));
// all numbers of a team together; side 0 everything, 1 as T, 2 as CT
export function sum(l, side = 0) {
  const X = l.map(p => side && p.n.side ? p.n.side[side - 1] : p.n), s = f => X.reduce((a, x) => a + (f(x) || 0), 0), all = a => a.reduce((x, y) => x + y, 0), R = Math.max(1, ...X.map(x => x.rounds)), G = X.every(x => x.g);
  return {k: s(x => x.k), adr: Math.round(s(x => x.dmg) / R / l.length), ek: s(x => x.ek), tk: s(x => x.tk), cl: s(x => all(x.cl)), g: G ? {t: s(x => all(x.g.t)), u: s(x => all(x.g.u)), he: s(x => x.g.he), fire: s(x => x.g.fire), dmg: s(x => x.g.he + x.g.fire), foes: s(x => x.g.foes), foe_s: s(x => x.g.foe_s), mates: s(x => x.g.mates), mate: s(x => x.g.mate)} : null};
}

// ---------- duels ----------
export function duels({m, T, name, size, me, again}) {
  const [A, B] = T.map(i => m.teams[i]), full = m.teams.flat().every(p => p.n.vs), W = duels.what, get = (p, q, w = W) => full ? p.n.vs[q.id]?.[w] || 0 : p.n.v?.[q.id] || 0; const pairs = A.flatMap(p => B.map(q => [p, q]));
  let P = duels.pair && pairs.find(([p, q]) => p.id === duels.pair[0] && q.id === duels.pair[1]); if (!P) { const own = pairs.filter(([p, q]) => p.id === me || q.id === me); P = (own.length ? own : pairs).reduce((a, b) => get(b[0], b[1], 0) + get(b[1], b[0], 0) > get(a[0], a[1], 0) + get(a[1], a[0], 0) ? b : a); }
  const [p, q] = P, most = Math.max(1, ...pairs.map(([a, b]) => Math.abs(get(a, b) - get(b, a)))), per = (x, y) => y ? Math.round(100 * x / y) : null, pc = x => x + "%";
  const him = (x, c) => h("a", {class: c, href: "#/player/" + x.id}, ava(x), h("b", x.name));
  return h("div", {class: "duels" + (size === 1 ? " one" : ""), "data-k": "duels"},
    size > 1 ? h("section.grid", {"data-k": "grid"}, full ? choice("Что считать", [[0, "Убийства"], [1, "Первые бои"], [2, "Размены"], [3, "Урон"]], W, v => { duels.what = v; again(); }, "roll") : null,
      h("div.scroll", h("table", h("thead", h("tr", h("td"), B.map(b => h("th", {scope: "col", class: b.id === q.id ? "on" : ""}, ava(b, "min"), h("span", b.name))))), h("tbody", A.map(a => h("tr", h("th", {scope: "row", class: a.id === p.id ? "on" : ""}, ava(a, "min"), h("span", a.name)), B.map(b => { const x = get(a, b), y = get(b, a); return h("td", h("button", {type: "button", class: x > y ? "a" : y > x ? "b" : "", style: {"--v": .16 + .5 * Math.abs(x - y) / most}, "aria-pressed": String(a === p && b === q), "aria-label": `${a.name} ${x}, ${b.name} ${y}`, onclick: () => { duels.pair = [a.id, b.id]; again(); }}, h("b", x), h("i"), h("b", y))); }))))))) : null,
    h("section.pair", {"data-k": "pair"}, h("header", him(p, "a"), him(q, "b")), duo([["Убил соперника", get(p, q, 0), get(q, p, 0)], ...(full ? [["Первым в раунде", get(p, q, 1), get(q, p, 1)], size > 1 && ["Отомстил за товарища", get(p, q, 2), get(q, p, 2)], ["Урон сопернику", get(p, q, 3), get(q, p, 3)]] : [])]),
      h("h3", tr("За весь матч")), duo([["Рейтинг матча", p.n.form, q.n.form, num], ["Влияние", p.n.swing, q.n.swing, swing], ["Убийства на смерть", p.n.k / Math.max(1, p.n.d), q.n.k / Math.max(1, q.n.d), num], ["Урон за раунд", p.n.adr, q.n.adr], ["В голову", p.n.k ? p.n.hs : null, q.n.k ? q.n.hs : null, pc], ["Точность", p.n.acc, q.n.acc, pc], ["Выиграл первых боёв", per(p.n.ek, p.n.ek + p.n.ed), per(q.n.ek, q.n.ek + q.n.ed), pc]])));
}
duels.what = 0; duels.pair = null;      // 0 kills, 1 first kills, 2 revenge, 3 damage; [left, right]

// ---------- rounds ----------
const FALL = {plant: "ставит бомбу", defuse: "обезвреживает бомбу", boom: "Бомба взорвалась"};
export function rounds({m, T, name, size, me, again}) {
  const L = m.rounds, log = m.log, i = rounds.at === null || rounds.at >= L.length ? L.length - 1 : rounds.at, go = log ? k => { rounds.at = k; rounds.deck = null; again(); } : null, bar = h("section.how", {"data-k": "how"}, line(m, T, name, go, i)); if (!log?.[i]) return bar;
  const r = L[i], R = log[i], P = Object.fromEntries(m.teams.flat().map(p => [p.id, p])), of = id => m.teams[T[0]].some(p => p.id === id) ? "a" : "b", tag = id => P[id] ? h("b", {class: of(id)}, P[id].name) : null, w = r[0] - 1 === T[0];
  const ev = [...R.k.map((k, j) => ({...k, j})), ...R.b].sort((a, b) => a.t - b.t);
  const list = h("ol.feed", {"data-k": "feed", onpointermove: e => light(e.target.closest("[data-i]")?.dataset.i), onpointerleave: () => light()}, ev.map(e => e.e ? h("li.bm", h("time", clock(e.t)), icon(e.e === "defuse" ? "kit" : "bomb"), h("span", e.p ? [tag(e.p), " ", tr(FALL[e.e])] : tr(FALL[e.e]))) : h("li", {"data-i": e.j, class: e.a ? of(e.a) : ""}, h("time", clock(e.t)), e.p ? h("i.no", e.j + 1) : h("i.no.no0"), h("span", tag(e.a) || h("b", tr("Без соперника")), e.h && P[e.h] ? h("small", " + " + P[e.h].name) : null), h("em", GUN[e.w] || e.w, e.hs ? h("i.hs", {title: tr("В голову"), role: "img", "aria-label": tr("В голову")}, icon("head")) : null), h("span", tag(e.v)))));
  const cols = [["У", "Убийства", 0], ["С", "Смерти", 1], size > 1 && ["А", "Помощь в убийстве", 2], ["Урон", "Урон за раунд", 3]].filter(Boolean).map(([s, t, k]) => ({s, t, f: p => R.p[p.id]?.[k] ?? 0})).concat({s: "Влияние", t: "Насколько он в этом раунде изменил шанс команды его выиграть", f: p => R.p[p.id]?.[4], v: p => swing(R.p[p.id]?.[4])});
  const sheet = k => table(cols, m.teams[T[k]], {key: "rd" + k, sort: 4, again, first: "Игрок", cls: () => "ab"[k], who: p => h("a", {href: "#/player/" + p.id}, ava(p, "min"), h("b", {class: p.id === me ? "me" : ""}, p.name))});
  const c = wing(r, T); return h("div.rds", {"data-k": "rds"}, bar, h("div", {class: c, "data-k": "rhw"}, h("header.rh", {"data-k": "rh", class: w ? "a" : "b"}, h("button.btn.sq.min", {type: "button", "aria-label": tr("Предыдущий раунд"), disabled: !i, onclick: () => go(i - 1)}, icon("left")), h("h2", tr`Раунд ${i + 1}`), h("button.btn.sq.min", {type: "button", "aria-label": tr("Следующий раунд"), disabled: i === L.length - 1, onclick: () => go(i + 1)}, icon("right")), h("p", icon(how(r)[0]), h("b", name(r[0] - 1)), h("span", tr(how(r)[1]))))),
    h("div.scene2", {"data-k": "sc" + i, class: c}, plan(m, R, of, again), h("section.feedw", ev.length ? list : h("p.none", tr("Без убийств")))), h("div.vsides", {"data-k": "vs", class: c}, h("section.a", sheet(0)), h("section.b", sheet(1))));
}
rounds.at = null; rounds.deck = null;
const light = i => { const s = document.querySelector(".plan svg"); if (s) for (const g of s.children) g.classList.toggle("off", i !== undefined && g.dataset.i !== i); };

// the map from above: a line from the killer to the killed, the number is the place in the list
function plan(m, R, of, again) {
  const Q = PLANS[m.map], K = R.k.map((k, i) => ({...k, i})).filter(k => k.p), B = R.b.find(b => b.e === "plant" && b.at); if (!Q || !K.length) return null; const [x0, y0, W, H, deck] = Q, low = z => deck !== undefined && z < deck, down = K.filter(k => low(k.p[5])).length * 2 > K.length, now = rounds.deck ?? (down ? 1 : 0), u = Math.max(W, H) / 100, X = x => (x - x0).toFixed(0), Y = y => (y0 - y).toFixed(0), here = z => deck === undefined || low(z) === !!now;
  return h("section.plan", {"data-k": "plan"}, deck !== undefined ? choice("Этаж", [[0, "Верх"], [1, "Низ"]], now, v => { rounds.deck = v; again(); }) : null, h("div", {style: {"aspect-ratio": `${W} / ${H}`, "--w": W / H}}, h("img", {src: `a/plan_${m.map.slice(3)}${now ? "_low" : ""}.webp`, alt: "", width: Math.round(W / 5), height: Math.round(H / 5)}),
    h("svg", {viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": tr("Где были убийства")}, B ? h("g", {class: "bomb" + (here(B.at[2]) ? "" : " far")}, h("rect", {x: X(B.at[0]) - 1.5 * u, y: Y(B.at[1]) - 1.5 * u, width: 3 * u, height: 3 * u, rx: .6 * u})) : null,
      K.map(k => { const a = [X(k.p[0]), Y(k.p[1])], v = [X(k.p[3]), Y(k.p[4])], d = .9 * u; return h("g", {class: (k.a ? of(k.a) : "") + (here(k.p[5]) ? "" : " far"), "data-i": k.i}, k.a ? h("line", {x1: a[0], y1: a[1], x2: v[0], y2: v[1]}) : null, k.a ? h("circle", {class: "from", cx: a[0], cy: a[1], r: .8 * u}) : null, h("circle", {class: "at " + of(k.v), cx: v[0], cy: v[1], r: 1.7 * u}), h("text", {x: v[0], y: v[1], "font-size": 2.3 * u, dy: ".36em", "text-anchor": "middle"}, k.i + 1)); }))));
}
