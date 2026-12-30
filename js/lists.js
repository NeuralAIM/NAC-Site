// The rating of everybody, and the matches of whoever is signed in; an admin can look at those of everybody.
import {h, icon, choice, mapName, pic, empty, when, many, seasonName} from "./ui.js?b9fafc6a";
import {table, who, rank, mark} from "./table.js?b9fafc6a";
import {st, login} from "./api.js?b9fafc6a";
import {tr} from "./lang.js?b9fafc6a";
import {need, modesOn, modeName} from "./data.js?b9fafc6a";
let mode = {top: "", matches: ""}, page = {top: 1, matches: 1}, season = 0, about = {}, every = false, boss = false;      // season: a finished one that was chosen, 0 = this one; about: mode -> what is known of its seasons
const pages = (k, d, again) => { const n = Math.ceil(d.total / d.size); return n > 1 ? h("div.pages", {"data-k": "pages"}, h("button.btn.sq", {type: "button", "aria-label": tr("Назад"), disabled: page[k] < 2, onclick: () => { page[k]--; again(); scrollTo(0, 0); }}, icon("left")), h("span", tr`${page[k]} из ${n}`), h("button.btn.sq", {type: "button", "aria-label": tr("Дальше"), disabled: page[k] >= n, onclick: () => { page[k]++; again(); scrollTo(0, 0); }}, icon("right"))) : null; };
export function view([name], again) {
  const top = name === "top", on = modesOn(), k = top ? "top" : "matches"; if (top && !on.some(m => m.id === mode.top)) mode.top = on[0]?.id || ""; const pick = v => { mode[k] = v; page[k] = 1; again(); };
  if (!top && !st.token) { boss = every = false; page.matches = 1; return ["Матчи", empty("Войдите, чтобы увидеть свои матчи", null, h("button.btn.go.big", {type: "button", onclick: login}, tr("Войти через Steam")))]; }
  const old = !st.info?.modes, c = need(`${k}?page=${page[k]}${mode[k] && !old ? "&mode=" + mode[k] : ""}${top && season ? "&season=" + season : ""}${!top && every ? "&all=1" : ""}`, again, 30), d = c.d; if (!top && d) boss = d.admin; if (top && d?.now) { about[mode.top] = d; if (season && d.season !== season) season = 0; } const A = top && about[mode.top], head = h("header.head", {"data-k": "head"}, h("div", h("h1", tr(top ? "Рейтинг" : "Матчи")), A ? chosen(A, again) : null), !top && boss ? choice("Чьи матчи", [[false, "Мои"], [true, "Все игроки"]], every, v => { every = v; page.matches = 1; again(); }, "whose") : null, on.length > 1 ? choice("Режим", [...(top ? [] : [["", "Все"]]), ...on.map(m => [m.id, m.name || modeName(m.id)])], mode[k], pick) : null), t = top ? "Рейтинг" : "Матчи";
  if (!d) return [t, head, c.e ? empty("Список не открылся", c.e.message) : h("div.wait")]; return [t, head, ...(top ? best(d, again) : played(d, on.length > 1 && !mode.matches)), pages(k, d, again)];
}
// which season the list is of, and how long this one goes on
function chosen(A, again) {
  const days = Math.ceil((A.ends - Date.now() / 1000) / 86400); return h("p.season", A.seasons.length ? h("select", {"data-k": mode.top + A.now + A.seasons, "aria-label": tr("Сезон"), onchange: e => { season = +e.target.value; page.top = 1; again(); }}, [A.now, ...A.seasons].map(s => h("option", {value: s === A.now ? 0 : s, selected: s === (season || A.now)}, seasonName(s)))) : h("b", seasonName(A.now)),
    h("span", season ? tr("сезон закончен") : days > 1 ? tr`до конца сезона ${many(days, "день", "дня", "дней")}` : tr("последний день сезона")));
}
function best(d, again) {
  if (!d.players.length) return [empty("Пока пусто")]; const me = st.S?.me.id, part = p => Math.round(100 * p.wins / Math.max(1, p.games)), bad = p => p.cheat?.n ? Math.round(100 * p.cheat.k / p.cheat.n) : null;
  return [table([rank, {s: "С читом|доля", t: "Доля матчей с читом", c: "cheat", f: bad, v: p => bad(p) === null ? "–" : p.cheat.k ? h("span.on", h("b", bad(p) + "%")) : "0%"}, {s: "Матчи", t: "Сыграно матчей", f: p => p.games}, {s: "Победы", t: "Выиграно матчей", f: p => p.wins}, {s: "Победы %", t: "Доля побед", f: part, v: p => part(p) + "%"}], d.players, {key: "top", again, cls: p => p.id === me ? "a" : "", who: p => h("div.placed", h("span", {class: "pl p" + p.place}, p.place), who(p, me))})];
}
const side = (l, m, i) => h("span", {class: "sd " + (m.won === i + 1 ? "w" : ""), title: l.join(", ")}, l[0] || "", l.length > 1 ? h("small", tr` и ещё ${l.length - 1}`) : null);
function played(d, names) {
  if (!d.matches.length) return [empty("Матчей пока нет")];
  return [table([names ? {s: "Режим", c: "md", v: m => modeName(m.mode)} : null, {s: "Команда 1", c: "t1", v: m => side(m.names?.[0] || [], m, 0)}, {s: "Счёт", c: "sco", v: m => h("span", h("b", {class: m.won === 1 ? "w" : ""}, m.score[0]), " : ", h("b", {class: m.won === 2 ? "w" : ""}, m.score[1]))}, {s: "Команда 2", c: "t2", v: m => side(m.names?.[1] || [], m, 1)}, d.matches.some(m => m.mine) ? {s: "Мой рейтинг", t: "Ваша оценка в этом матче, 1,12 это средняя", c: "mk", v: m => mark(m.mine)} : null, {s: "Когда", c: "dim wn", v: m => when(m.t)}, {s: "", c: "bd", v: m => m.phase === "void" ? h("span.badge.bad", {title: tr("Матч остановлен из-за читера")}, tr("отменён")) : m.phase === "bots" ? h("span.badge.bots", tr("без рейтинга")) : m.cheater ? h("span.badge.bad", tr("был читер")) : m.marked ? h("span.badge.sus", {title: tr("Так считает нейросеть, она может ошибаться")}, tr("с читером")) : h("span")}].filter(Boolean), d.matches, {key: "matches", look: "cards", first: "Карта", cls: () => "open", who: m => h("a.mp", {href: "#/match/" + m.id}, pic(m.map), h("b", mapName(m.map), names ? h("small.mob", modeName(m.mode)) : null))})];
}
