// Playing: the choice of the mode, the party, one big button; then the choice of the map, the server and the running match in the same place.
import {h, icon, ava, trust, level, calib, choice, clock, copy, mapName, pic, empty, many, when} from "./ui.js?96a68e07";
import {st, api, act, login, passed, store} from "./api.js?96a68e07";
import {friends, since, left} from "./app.js?96a68e07";
import {modes, modesOn, modeOf, modeName} from "./data.js?96a68e07";
import {line, teamHead, report} from "./match.js?96a68e07";
import {lately} from "./table.js?96a68e07";
import {talk} from "./chat.js?96a68e07";
let mode = store.get("nac_mode"), told = "";
export const must = () => st.S?.client?.must ?? st.info?.must, program = (sys = "") => sys ? "get/NAC.Client-" + sys : /^https?:\/\//.test(st.info?.client || "") ? st.info.client : "get/NAC.Client.exe", lacks = () => { const c = st.S?.client; return !!(c?.must && c.link && !c.on); }, aged = () => !!st.S?.client?.old, renew = () => act("program/update", {}, "Окно обновления открылось на вашем компьютере");      // nobody plays without the program for now; where to get it; his does not work
// how many people of the whole platform look for a match and play now; an older service tells only the matches
const crowd = () => { const I = st.info || {}, S = st.S || {}, q = S.queue ?? I.queue, p = S.playing ?? I.playing ?? (I.live || []).reduce((n, m) => n + 2 * modeOf(m.mode).size, 0); return q === undefined ? null : h("p.crowd", {"data-k": "crowd"}, h("span", h("b", q), " в поиске"), h("span", h("b", p), p % 10 === 1 && p % 100 !== 11 ? " играет" : " играют")); };
// why the server has sent him away, and what to do. Only he gets this from the hub
const OUT = {mouse: ["Похоже, NAC Client запущен не на том компьютере, с которого вы играете.", ""], slow: ["Мышь работает меньше чем на 1000 Гц.", "Поставьте 1000 Гц в программе мыши."], gaps: ["Данные NAC Client приходили с перебоями.", "Проверьте интернет."]};

// the maps as tall pictures side by side; during the choice they are the buttons
function maps(list, o = {}) { return h("div", {class: "maps " + (o.c || ""), "data-k": "maps", role: o.pick ? "group" : null, "aria-label": o.pick ? "Выбор карты" : null}, list.map((m, i) => { const gone = o.gone?.find(g => g[0] === m), t = [pic(m, false), h("span", mapName(m)), gone ? h("small", o.by?.(gone[1])) : null], c = {class: "map" + (gone ? " gone" : "") + (o.chosen === m ? " chosen" : ""), "data-k": m, style: {"--i": i}}; return o.pick && !gone ? h("button", {...c, type: "button", "aria-label": "Убрать " + mapName(m), onclick: () => act("room/ban", {map: m})}, t) : h("div", c, t); })); }

export function view(path, again) {
  if (!st.token) return guest(again);
  const S = st.S; if (!S) return ["Играть", st.off ? empty("Площадка не отвечает") : h("div.wait")]; const r = S.room; const busy = r && r.phase !== "accept"; if (busy && path[0] === "room") return room(S, r, again); if (S.me.ban) return banned(S.me.ban, S.me.id);
  const P = S.party, on = modesOn(), t = since(), chief = P.who[0].id === S.me.id; let M = modeOf(t !== null || !chief ? P.mode : on.some(m => m.id === mode) ? mode : on[0]?.id); const over = P.who.length > M.size, why = over ? `Группа не соответствует требованиям: в режиме ${M.name || modeName(M.id)} ` + (M.size === 1 ? "играют поодиночке" : `в ней может быть не больше ${M.size} человек`) : S.why;
  const now = P.code + M.id; if (chief && !busy && t === null && P.mode !== M.id && now !== told) { told = now; api("party/mode", {v: M.id}).catch(() => { }); }      // the others in the party see the same mode
  const pick = v => { mode = v; store.set("nac_mode", v); again(); }, seat = i => { const p = P.who[i]; if (!p) return h("button.seat.free", {type: "button", "data-k": "free" + i, onclick: () => friends(true)}, icon("plus"), h("span", "Позвать")); const ok = P.ok[i], q = p.id === S.me.id && S.me.modes?.[M.id] || p; return h("div", {class: "seat" + (ok ? "" : " no"), "data-k": p.id}, ava(p), h("div", h("b", p.name, trust(p)), h("small", q.cal ? calib(q.cal) : q.rating)), level(q), chief && i && t === null ? h("button.btn.quiet.sq.min", {type: "button", "aria-label": "Убрать из группы: " + p.name, onclick: () => act("party/kick", {v: p.id})}, icon("x")) : null); };
  return ["Играть",
    h("div.stagep", {"data-k": "stage", class: t !== null ? "seeking" : ""}, maps(M.maps, {c: "pool"}),
      h("div.lead", h("div", on.length > 1 && t === null && chief ? choice("Режим", on.map(m => [m.id, m.name || modeName(m.id)]), M.id, pick, "modes") : null, h("h1", t !== null ? "Ищем матч" : M.name || modeName(M.id)), rule(M), crowd())),
      h("div.dock", h("div.seats", {class: "n" + Math.max(M.size, P.who.length)}, Array.from({length: Math.max(M.size, P.who.length)}, (_, i) => seat(i)), M.size === 1 && P.who.length === 1 ? [h("i.vs", {"aria-hidden": "true"}), h("div.seat.any", h("span.ava.q", "?"), h("div", h("b", "Соперник")))] : null),
        over ? h("p.halt", {"data-k": "over", role: "alert"}, icon("friends"), h("span", why)) : null,
        t !== null ? h("button.btn.play.stop", {type: "button", "data-k": "go", onclick: () => act("queue/leave")}, h("span", "Остановить поиск"), h("b", clock(t))) : busy ? h("button.btn.go.play", {type: "button", "data-k": "go", disabled: true}, "Вы в матче") : chief && lacks() && !st.info?.demo && !S.fine ? aged() ? h("button.btn.go.play", {type: "button", "data-k": "renew", onclick: renew}, "Обновить NAC") : h("a.btn.go.play", {"data-k": "need", href: "#/start"}, "Запустите NAC") : chief ? h("button.btn.go.play", {type: "button", "data-k": "go", disabled: !!why, onclick: () => act("queue/join?mode=" + M.id)}, "Найти матч") : h("div.follow", {"data-k": "go"}, h("p", "Поиск начинает ", h("b", P.who[0].name)), h("button.btn", {type: "button", onclick: () => act("party/leave")}, "Выйти из группы")))),
    notes(S, P, over || lacks() && why === S.why && /NAC/.test(why) ? "" : why, chief), lacks() ? h("section.getnac", {"data-k": "getnac"}, icon("shield"), h("div", h("h2", aged() ? "Вышла новая версия NAC Client" : "Для игры на наших серверах нужен NAC Client")), h("div.acts", aged() ? h("button.btn.go", {type: "button", onclick: renew}, "Обновить") : program() ? h("a.btn.go", {href: program(), rel: "noopener"}, icon("down"), "Скачать") : null, aged() ? program() ? h("a.btn", {href: program(), rel: "noopener"}, icon("down"), "Скачать") : null : h("a.btn", {href: "#/start"}, "Как подключить"))) : null,
    h("div.under", {"data-k": "under"}, last(S), S.client?.link && !S.client.must && !S.me.trust ? h("a.last", {"data-k": "raise", href: "#/start"}, icon("shield"), h("span", h("b", "Повысить доверие")), icon("right")) : null, running(), me(S, M))];
}
const rule = M => h("p", `До ${M.win} выигранных раундов`);
// before the login: the same place with one button
function guest(again) {
  const on = modesOn(), M = modeOf(on.some(m => m.id === mode) ? mode : on[0]?.id);
  return ["Играть", h("div.stagep", {"data-k": "stage"}, maps(M.maps, {c: "pool"}),
    h("div.lead", h("div", on.length > 1 ? choice("Режим", on.map(m => [m.id, m.name || modeName(m.id)]), M.id, v => { mode = v; store.set("nac_mode", v); again(); }, "modes") : null, h("h1", M.name || modeName(M.id)), rule(M), crowd())),
    h("div.dock.guest", h("button.btn.go.play", {type: "button", onclick: login}, "Войти через Steam"))), running()];
}
function notes(S, P, why, chief) {
  const o = []; if (S.fine) o.push(["clock", `Поиск закрыт ещё на ${clock(Math.max(0, S.fine.left - passed()))}. Причина: ${S.fine.why}`]); else if (why) o.push(["shield", why[0].toUpperCase() + why.slice(1)]);
  if (P.note) o.push(["undo", P.note]); if (P.who.length > 1 && chief) o.push(["friends", many(P.who.length, "человек", "человека", "человек") + " в группе", h("button.btn.min", {type: "button", onclick: () => act("party/leave")}, "Выйти из группы")]);
  return o.length ? h("ul.notes", {"data-k": "notes", role: "status"}, o.map(([i, t, b]) => h("li", icon(i), h("span", t), b))) : h("div", {"data-k": "nonotes", hidden: true});
}
const last = S => S.last ? h("a.last", {"data-k": "last", href: S.last.phase === "done" || S.last.phase === "void" ? "#/match/" + S.last.id : null}, icon(S.last.phase === "done" ? "flag" : "undo"), h("span", h("b", S.last.phase === "done" ? "Матч окончен" : "Матч отменён"), S.last.phase !== "done" && S.last.note && !/перезапуск/.test(S.last.note) ? h("small", S.last.note) : null), S.last.phase === "done" || S.last.phase === "void" ? icon("right") : null) : null;
const running = () => { const l = (st.info?.live || []).slice(0, 4); return l.length ? h("section.nowon", {"data-k": "live"}, h("h2", "Идут сейчас"), l.map(m => h("a", {href: "#/match/" + m.id}, pic(m.map), h("span", h("b", mapName(m.map)), modes().length > 1 && m.mode ? h("small", modeName(m.mode)) : null), h("b.sc", m.score.join(":"))))) : null; };
const me = (S, M) => { const m = S.me.modes?.[M.id] || S.me; return h("section.meline", {"data-k": "me"}, h("a", {href: "#/me"}, level(m, "big"), h("span", h("b.big", m.cal ? "Калибровка" : m.rating), h("small", m.cal ? `${m.cal[0]} из ${m.cal[1]} матчей` : many(m.games, "матч", "матча", "матчей") + `, побед ${Math.round(100 * m.wins / Math.max(1, m.games))}%`)), S.five?.length ? h("span.five", {role: "img", "aria-label": "Последние матчи"}, [...S.five].reverse().map(w => h("i", {class: w ? "w" : "l"}))) : null)); };

// ---------- the account is banned: for what, what is closed, how to object ----------
function banned(b, me) {
  const a = b.appeal, again = a?.state === 1 && Date.now() / 1000 >= a.again, form = !a || again;
  return ["Аккаунт заблокирован", h("div.ban", {"data-k": "ban"}, h("header", icon("ban"), h("h1", "Аккаунт заблокирован"), h("p", "Искать матчи и играть на площадке нельзя.")),
    h("dl", h("div", h("dt", "Причина"), h("dd", b.why)), h("div", h("dt", "Когда"), h("dd", when(b.t))), h("div", h("dt", "Срок"), h("dd", typeof b.left === "number" ? "Ещё " + clock(Math.max(0, b.left - passed())) : "Бессрочно"))),
    b.matches.length ? h("section", h("h2", b.matches.length > 1 ? "Матчи, за которые бан" : "Матч, за который бан"), h("div.why", b.matches.map(m => h("a", {href: "#/match/" + m.id}, pic(m.map), h("span", h("b", mapName(m.map)), h("small", when(m.t))), h("b.sc", m.score.join(":")), icon("right"))))) : null,
    h("section.appeal", h("h2", "Апелляция"), a && !again ? h("div", {class: "said s" + a.state}, h("p.state", icon(a.state ? "x" : "clock"), h("b", a.state ? "Отклонена" : "На рассмотрении"), h("small", when(a.state ? a.done : a.t))), a.state && a.answer ? h("blockquote", a.answer) : null, h("p.mine", h("small", "Вы написали"), a.text), h("p.none", a.state ? `Ещё раз можно написать ${when(a.again).split(",")[0].toLowerCase()}.` : "Ответ появится здесь.")) : null,
      form ? h("form", {onsubmit: async e => { e.preventDefault(); await act("appeal", {text: e.target.elements.text.value}, "Апелляция отправлена"); }}, h("textarea", {name: "text", required: true, minlength: 20, maxlength: 1000, rows: 5, "aria-label": "Текст апелляции", placeholder: "Что было в этих матчах, чем вы управляете прицелом, менялась ли чувствительность"}), h("button.btn.go.big", {type: "submit"}, "Отправить")) : null),
    h("section.left", h("div.acts", h("a.btn", {href: "#/me"}, "Мой профиль"), h("a.btn.quiet", {href: "#/rules/ban"}, "Правила о блокировке"))))];
}

// ---------- one room for the choice of the map, the start of the server and the match ----------
function room(S, r, again) {
  const M = modeOf(r.mode), mine = r.teams[0]?.some(p => p.id === S.me.id) ? 0 : 1, turn = r.cap[r.turn] === S.me.id, s = left(r), name = i => M.size === 1 ? r.teams[i][0].name : i === mine ? "Ваша команда" : "Соперники";
  const sheet = i => lately(i === null ? T.flatMap(j => r.teams[j]) : r.teams[i], {key: "room" + i, again, me: S.me.id, size: M.size, cap: r.cap, live: r.phase === "live" ? r.live?.players || {} : null, away: r.live?.away, cls: p => r.teams[mine].includes(p) ? "a" : "b"});
  const off = lacks() && !st.info?.demo, out = OUT[r.kick], stop = out || off ? h("p.halt", {"data-k": "halt", role: "alert"}, icon("shield"), h("span", out && !off ? [h("b", out[0] + " "), out[1]] : "Для игры на наших серверах нужен NAC Client."), off ? h("a.btn.min", {href: "#/start"}, "Как подключить") : null) : null;
  const tables = () => h("div.tables", {"data-k": "tables"}, M.size === 1 ? sheet(null) : T.map(i => h("section", {"data-k": "t" + i}, teamHead(r, i, name(i)), sheet(i))));
  const veto = r.phase === "veto", live = r.phase === "live", T = [mine, 1 - mine], x = /^(?:password (\S+); )?connect (\S+)/.exec(r.connect || "");
  if (veto) return [turn ? "Ваш ход" : "Выбор карты", h("div.room", {"data-k": "room" + r.id, class: "s" + M.size + " veto"}, h("div.top", {"data-k": "top", class: turn ? "turn" : ""}, h("small", turn ? "Ваш ход" : modeName(r.mode)), turn ? h("h1", {"data-k": "h" + r.gone.length, role: "status"}, "Уберите карту") : h("h1", {"data-k": "wait"}, "Выбирает соперник"), h("p.count", {class: s < 6 ? "hurry" : ""}, Math.ceil(s))), stop,
    h("div.beside", {"data-k": "beside"}, maps([...r.maps, ...r.gone.map(g => g[0])].sort(order(M)), {c: "veto" + (turn ? " your" : ""), pick: turn, gone: r.gone, by: i => i === mine ? (M.size === 1 ? "убрали вы" : "убрали мы") : "убрал соперник"}), talk(r, mine, again)), tables())];
  // the match: the two sides left and right of the score, below them the rounds and who is stronger
  const a = r.score[mine], b = r.score[1 - mine], solo = M.size === 1, k = p => r.live?.players?.[p.id];
  const rival = i => { const p = r.teams[i][0], [K, D] = k(p) || []; return solo ? h("a.rival", {href: "#/player/" + p.id, target: "_blank", class: i === mine ? "we" : "they"}, ava(p, "big"), h("span", h("b", p.name, trust(p)), h("small", level(p), p.cal ? h("span", h("span.word", "Калибровка, "), p.cal.join(" из ")) : p.rating), live && K !== undefined ? h("em", many(K, "убийство", "убийства", "убийств")) : null)) : h("div.rival", {class: i === mine ? "we" : "they"}, h("span.pile", r.teams[i].map(p => ava(p))), h("b", i === mine ? "Ваша команда" : "Соперники")); };
  return ["Ваш матч", h("div.room", {"data-k": "room" + r.id, class: "s" + M.size + " " + r.phase}, h("div.scene-pic", {"data-k": "pic"}, pic(r.map, false)),
    h("div.board", {"data-k": "board"}, rival(mine), h("div.top", h("small", `${modeName(r.mode)}, ${mapName(r.map)}`), live ? h("p.score", h("b", a), h("i", ":"), h("b", b)) : [h("h1", {"data-k": "prep"}, "Готовим сервер"), h("div.wait", {"data-k": "wait", role: "status", "aria-label": "Загрузка"})], h("p", !live ? null : r.live?.why || (r.live?.round ? `Раунд ${r.live.round}` : s > 0 ? "Зайти нужно за " + clock(s) : ""))), rival(1 - mine)), stop,
    live ? h("div.enter-game", {"data-k": "enter"}, x ? h("a.btn.go.big", {href: `steam://connect/${x[2]}${x[1] ? "/" + x[1] : ""}`}, icon("server"), "Зайти на сервер") : null, r.connect ? h("button.btn.big", {type: "button", onclick: () => copy(r.connect, "Скопировано. Вставьте в консоль игры")}, icon("copy"), "Команда для консоли") : null, r.blame?.length ? h("button.btn.quiet", {type: "button", onclick: () => report(r.id, r.teams.flat().filter(p => r.blame.includes(p.id)))}, icon("flag"), "Пожаловаться") : null) : null,
    h("div.beside", {"data-k": "beside"}, tables(), talk(r, mine, again)), r.rounds?.length ? h("section.how", {"data-k": "how"}, h("h2", "Раунды"), line(r, T, name)) : null)];
}
const order = M => (a, b) => { const l = M.maps; return l.indexOf(a) - l.indexOf(b); };
