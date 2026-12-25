// Tables of players: the same look after a match, in the room of a match and in the lists. A click on a heading sorts.
import {h, icon, ava, level, levelOf, trust, num, sign, GUN} from "./ui.js?f13fac99";
const sorts = new Map();      // table -> [column, direction]

// cols: {s: heading, t: what it means, f: row => number, v: row => what is shown, c: class}. o: {key, again, first: heading, who: row => cell, cls: row => class}
export function table(cols, rows, o) {
  const [by, dir] = sorts.get(o.key) || [o.sort ?? -1, -1], C = cols[by]; if (C?.f) rows = [...rows].sort((a, b) => ((C.f(a) ?? -1e9) - (C.f(b) ?? -1e9)) * dir);
  const turn = i => () => { sorts.set(o.key, [i, i === by ? -dir : -1]); o.again(); };
  return h("div.scroll", {"data-k": "tb" + o.key + (o.tab || ""), tabindex: -1}, h("table.tb", h("thead", h("tr", h("th.who", {scope: "col"}, o.first || "Игрок"), cols.map((c, i) => h("th", {scope: "col", class: c.c, title: c.t, "aria-sort": i === by ? (dir < 0 ? "descending" : "ascending") : null}, c.f && rows.length > 1 && o.again ? h("button", {type: "button", onclick: turn(i)}, c.s) : c.s)))),
    h("tbody", rows.map(r => h("tr", {"data-k": o.id?.(r) ?? r.id, class: o.cls?.(r)}, h("th.who", {scope: "row"}, o.who(r)), cols.map((c, i) => h("td", {class: [c.c, i === by ? "by" : ""].filter(Boolean).join(" ")}, c.v ? c.v(r) : c.f(r) ?? "–")))))));
}
export const five = l => l?.length ? h("span.five", {role: "img", "aria-label": `Последние матчи, новый справа: ${[...l].reverse().map(w => w ? "победа" : "поражение").join(", ")}`}, [...l].reverse().map(w => h("i", {class: w ? "w" : "l"}, w ? "П" : "Л"))) : "–";
export const who = (p, me, more) => h("a", {href: "#/player/" + p.id}, ava(p), h("span", h("b", {class: p.id === me ? "me" : ""}, p.name, more, trust(p)), p.banned ? h("small.bad", "заблокирован") : p.left ? h("small", "вышел до конца") : p.away ? h("small.back", "переподключается") : null, h("small.rk", {class: p.cal ? "c" : ""}, p.cal ? p.after ? "рейтинг " + p.after : `калибровка ${p.cal.join("/")}` : p.rating, change(p, " "))));
const change = (p, gap = "") => typeof p.delta === "number" ? h("span", {class: "delta " + (p.delta > 0 ? "up" : p.delta < 0 ? "down" : ""), title: "Изменение рейтинга за матч"}, gap + sign(p.delta)) : null;
// p.after beside p.cal: this match was the last of his calibration
export const rank = {s: "Ранг", t: "Уровень и рейтинг игрока", c: "rank", f: p => p.cal ? p.after : p.rating, v: p => h("span", p.cal ? p.after ? [level(levelOf(p.after)), h("b", {title: "Рейтинг после калибровки"}, p.after), h("small.dim", "новый")] : [level(p), h("small.dim", "калибровка " + p.cal.join("/"))] : [level(p), h("b", p.rating), change(p)], p.back ? h("small.delta.up", {title: "Вернули за матч с читером"}, "+" + p.back) : null)};

// what the network thinks of the player in this match. check: "wait" the recording is still being read, "done", "none" there will be nothing
export const cheat = (check, came) => ({s: "Чит", t: "Насколько нейросеть уверена, что игрок был с читом", c: "cheat", f: p => p.pct, v: p => { return typeof p.pct === "number" ? h("span", {class: (p.marked ? "on" : "") + (came ? " came" : "")}, h("b", p.pct + "%"), p.marked ? h("small", "С читом") : null) : check === "wait" ? h("span.thinks", {role: "img", "aria-label": "Анализируем"}) : check === "done" ? h("small.dim", {title: "Оценки за этот матч нет"}, "мало данных") : "–"; }});
export const mark = x => x?.rounds ? h("span", {class: "mark1 " + (x.form < .85 ? "low" : x.form >= 1.15 ? "high" : ""), style: {"--v": Math.max(.04, Math.min(1, x.form / 2))}}, num(x.form)) : "–";
const part = (a, b) => b ? Math.round(100 * a / b) : null, pc = x => x === null || x === undefined ? "–" : x + "%", two = x => x === null || x === undefined ? "–" : num(x), ratio = (a, b) => a / Math.max(1, b);
const score = {s: "Рейтинг", t: "Оценка игры в этом матче, 1,00 это средняя", c: "mk", f: p => p.x.rounds ? p.x.form : null, v: p => mark(p.x)};
const n = (s, t, f, v) => ({s, t, f: p => f(p.x), v: v ? p => v(f(p.x)) : undefined}), wins = x => x.cl.reduce((a, b) => a + b, 0), per = (x, y) => x.rounds ? y / x.rounds : null;
const kills = i => n(i + "к", `Раунды, где убил ${["двоих", "троих", "четверых", "всех пятерых"][i - 2]}`, x => x.multi[i - 2]);
const TABS = {
  all: ["Общее", s => [score, n("У", "Убийства", x => x.k), n("С", "Смерти", x => x.d), s > 1 && n("А", "Помощь в убийстве", x => x.a), n("СУ/Р", "Средний урон за раунд", x => x.adr), n("У/С", "Убийства на смерть", x => ratio(x.k, x.d), two), n("У/Р", "Убийства за раунд", x => per(x, x.k), two), n("ХШ", "Убийства в голову", x => x.heads), n("ХШ %", "Доля убийств в голову", x => x.k ? x.hs : null, pc), ...(s > 1 ? [5, 4, 3, 2].filter(i => i <= s).map(kills) : []), s > 1 && n("MVP", "Раунды, где игра назвала лучшим его", x => x.mv)]],
  more: ["Расширенное", s => [score, n("KAST", "Доля раундов, где он убил, помог, выжил или был отомщён", x => x.rounds ? x.kast : null, pc), n("+/−", "Убийства минус смерти", x => x.k - x.d, sign), n("Урон", "Весь урон за матч", x => x.dmg), n("С/Р", "Смерти за раунд", x => per(x, x.d), two), s > 1 && n("А/Р", "Помощь за раунд", x => per(x, x.a), two), s > 1 && n("Раунды 2+", "Раунды с двумя убийствами и больше", x => x.multi.reduce((a, b) => a + b, 0)), n("Раунды", "Сыграл раундов", x => x.rounds), n("Победы", "Выиграл раундов", x => x.won)]],
  entry: ["Энтри", () => [score, n("Первые бои", "Раунды, где первое убийство или первая смерть были его", x => x.ek + x.ed), n("Убил первым", "Первое убийство раунда", x => x.ek), n("Умер первым", "Первая смерть раунда", x => x.ed), n("Успех", "Доля выигранных первых боёв", x => part(x.ek, x.ek + x.ed), pc), n("Участие", "В какой доле раундов первый бой был его", x => part(x.ek + x.ed, x.rounds), pc)]],
  trade: ["Размены", () => [score, n("Отомстил", "Убил того, кто только что убил товарища", x => x.tk), n("Доля убийств", "Какая часть его убийств была местью за товарища", x => part(x.tk, x.k), pc), n("За него отомстили", "Его смерти, за которые товарищ сразу ответил", x => x.td), n("Доля смертей", "Какая часть его смертей была отомщена", x => x.td === null ? null : part(x.td, x.d), pc), n("Без ответа", "Смерти, за которые никто не ответил", x => x.td === null ? null : x.d - x.td)]],
  clutch: ["Клатчи", s => [score, n("Остался один", "Раунды, где он был последним живым в команде", x => x.ca), n("Выиграл", "Из них выиграл", wins), n("Успех", "Доля выигранных", x => part(wins(x), x.ca), pc), ...[1, 2, 3, 4, 5].filter(i => i <= s).map(i => n("1 на " + i, `Выиграл один против ${["одного", "двоих", "троих", "четверых", "пятерых"][i - 1]}`, x => x.cl[i - 1]))]],
  guns: ["Оружие", () => [0, 1, 2, 3].map(i => ({s: ["Чаще всего", "Второе", "Третье", "Четвёртое"][i], t: "Убийства и доля в голову", c: "gun", v: p => { const w = Object.entries(p.n.w || {}).sort((a, b) => b[1][0] - a[1][0])[i]; return w ? h("span", h("b", GUN[w[0]] || w[0]), h("small", `${w[1][0]}, в голову ${part(w[1][1], w[1][0])}%`)) : "–"; }}))]
};
export const tabsOf = size => Object.entries(TABS).filter(([k]) => size > 1 || k === "all" || k === "more" || k === "guns").map(([k, [t]]) => [k, t]);
// the players with their numbers: side 0 everything, 1 as T, 2 as CT
export function players(l, o) {
  const P = l.map(p => ({...p, x: o.side && p.n.side ? p.n.side[o.side - 1] : p.n})), cols = TABS[o.tab][1](o.size).filter(Boolean); if (o.tab !== "guns") cols.unshift(rank, cheat(o.check, o.came));
  return table(cols, P, {key: o.key, tab: o.tab, sort: o.tab === "guns" ? -1 : 2, again: o.again, cls: p => o.cls?.(p), who: p => who(p, o.me, p.id === o.best ? h("i.star", {title: "Лучший в матче", role: "img", "aria-label": "Лучший в матче"}, "★") : null)});
}
// before and during a match: what is known about the players
export function lately(l, o) {
  const k = p => o.live?.[p.id], q = p => p.recent?.games ? p.recent : null, L = (s, t, f, v) => ({s, t: t + ", последние 30 матчей", c: "past", f: p => q(p)?.[f], v: v && (p => v(q(p)?.[f]))});
  const now = o.live ? [["У", "Убийства"], ["С", "Смерти"], ["А", "Помощь в убийстве"]].slice(0, o.size > 1 ? 3 : 2).map(([s, t], i) => ({s, t, c: "now1", f: p => k(p)?.[i]})) : [];
  return table([rank, o.check ? cheat(o.check, o.came) : null, ...now, L("Победы", "Доля побед", "wins", pc), L("У/С", "Убийства на смерть", "kd", two), L("СУ/Р", "Средний урон за раунд", "adr"), L("ХШ %", "Доля убийств в голову", "hs", pc), {s: "Последние матчи", t: "Новый справа", c: "past", v: p => five(p.recent?.five)}].filter(Boolean), l, {key: o.key, again: o.again, cls: p => o.cls?.(p), who: p => who(o.away?.includes(p.id) ? {...p, away: true} : p, o.me, o.size > 1 && o.cap?.includes(p.id) ? h("i.capt", {title: "Капитан"}, icon("crown")) : null)});
}
