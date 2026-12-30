// One match. Two teams face each other everywhere: his own (or the first) is always on the left and has colour a, the other one is on the right and has colour b. The recording is only for those who were in it.
import {h, icon, reading, readFor, ava, trust, level, levelOf, VOID, choice, mapName, pic, sign, num, empty, when, dialog, toast, many} from "./ui.js?e8570322";
import {st, api, login} from "./api.js?e8570322";
import {need, forget, modeName, modes, modeOf} from "./data.js?e8570322";
import {players, lately, tabsOf, mark, change} from "./table.js?e8570322";
import {duels, rounds, duo, sum} from "./fights.js?e8570322";
import {tr, heard} from "./lang.js?e8570322";
let tab = "over", sub = "all", by = "team", side = 0, at = "", soon = 0, waited = "";      // waited: the match whose percentages were not there yet when he looked at it
const HOW = {1: ["bomb", "бомба взорвалась"], 7: ["kit", "бомбу обезвредили"], 8: ["skull", "все соперники убиты"], 9: ["skull", "все соперники убиты"], 12: ["time", "вышло время"]};
export const how = r => HOW[r[2]] || HOW[8];

export function view(path, again) {
  const id = path[1]; if (at !== path[1]) { at = path[1]; tab = "over"; sub = "all"; side = 0; rounds.at = null; duels.pair = null; duels.what = 0; } if (!id) return ["Матч", empty("Такого матча нет")]; const c = need("match/" + id, again, 1e9), m = c.d; const fresh = m?.phase === "live" ? 4 : m?.check === "wait" ? readFor(id) < 60 ? 2 : 8 : m?.check === "none" && Date.now() / 1000 - m.ended < 6 * 3600 ? 60 : 0; if (m?.check === "wait") waited = path[1]; clearTimeout(soon); if (fresh) { need("match/" + id, again, fresh); soon = setTimeout(again, fresh * 1000 + 300); }      // the match goes on, or the network has not read its recording yet
  if (!m) return ["Матч", c.e ? empty("Матч не открылся", c.e.message, h("a.btn", {href: "#/matches"}, tr("Матчи"))) : h("div.wait")]; const live = m.phase === "live", bots = m.bots || m.phase === "bots"; if (bots) { for (const p of m.teams.flat()) { p.void = true; p.rating = null; } } const size = Math.max(...m.teams.map(t => t.length)), me = st.S?.me.id, mine = m.teams.findIndex(t => t.some(p => p.id === me)), all = m.teams.flat(), full = !live && all.every(p => p.n), left = mine === 1 ? 1 : 0, T = [left, 1 - left];
  const name = i => size === 1 ? m.teams[i][0]?.name : i === mine ? tr("Ваша команда") : mine >= 0 ? tr("Соперники") : tr`Команда ${head(m, i)?.name}`, o = {m, T, name, size, me, again, mine, full, live};
  return [`${mapName(m.map)} ${m.score.join(":")}`, h("div.match", {"data-k": "m" + id, class: "s" + size + (m.rounds?.length ? " " + wing(m.rounds[0], T) : "")}, cover(o, id), read(m, id), full ? body(o) : [boards(m, T, name, size, i => lately(i === null ? T.flatMap(j => m.teams[j]) : m.teams[i], {key: "live" + i, again, me, size, cap: m.cap, live: live ? m.live?.players || {} : null, away: live ? m.live?.away : null, check: live ? null : m.check, came: waited === path[1], cls: p => tint(m, T, p)})), m.rounds?.length ? h("section.how", {"data-k": "how"}, h("h2", tr("Раунды")), line(m, T, name)) : null],
    live || m.check !== "none" ? null : h("p.opinion", {"data-k": "opinion", role: "status"}, tr("Не удалось проанализировать")))];
}
// under the score: the network is reading the recording, and in the same place what it has found, if he has waited for it
function read(m, id) {
  if (m.check === "wait") return h("p.read", {"data-k": "read", role: "status"}, reading(id, m.wait?.ago ?? 0, m.wait?.all ?? 13)); if (m.check !== "done" || waited !== id) return null;
  const all = m.teams.flat(), bad = all.filter(p => p.marked); return h("p.read", {"data-k": "read", role: "status", class: bad.length ? "on" : ""}, h("span.reading.ready", h("b", tr("Анализ готов")), h("i", {style: {"--v": 1}}), h("small", bad.length ? tr`С читом: ${bad.map(p => p.name).join(", ")}` : all.some(p => typeof p.pct === "number") ? tr("Читеров не найдено") : tr("Мало данных для оценки"))));
}
const won = (m, i) => m.won === i + 1 ? "w" : m.won ? "l" : "", head = (m, i) => m.teams[i].find(p => p.id === m.cap?.[i]) || m.teams[i][0], tint = (m, T, p) => m.teams[T[0]].some(q => q.id === p.id) ? "a" : "b";
const mean = l => l.some(p => typeof p.rating !== "number") ? null : Math.round(l.reduce((a, p) => a + p.rating, 0) / l.length);

// the two teams left and right of the score
function cover({m, T, name, size, me, again, mine, live}, id) {
  const own = m.teams.flat().find(p => p.id === me), all = m.teams.flat();
  const camp = (i, c) => { const l = m.teams[i], r = size === 1 ? null : mean(l), p = l[0]; return h("div.camp", {class: c + " " + won(m, i)}, size === 1 ? h("a", {href: "#/player/" + p.id}, ava(p, "big")) : h("span.pile", l.map(p => h("a", {href: "#/player/" + p.id, "aria-label": p.name}, ava(p)))), h("div", h("b.tn", size === 1 ? h("a", {href: "#/player/" + p.id}, p.name, trust(p)) : name(i)), h("p", size === 1 ? typeof p.rating === "number" ? [level(p, "min"), h("b", p.rating)] : null : r ? [level(levelOf(r), "min"), h("b", r), h("span.word", tr("в среднем"))] : null, typeof m.chance === "number" ? h("span.word", tr`шанс был ${i ? 100 - m.chance : m.chance}%`) : null))); };
  return h("header.cover", {"data-k": "cover"}, pic(m.map, false),
    h("div.line", camp(T[0], "a"), h("div.mid", h("p.sco2", h("b", {class: won(m, T[0])}, m.score[T[0]]), h("i", ":"), h("b", {class: won(m, T[1])}, m.score[T[1]])), h("p", live ? h("span.livet", h("i.live"), tr("Идёт сейчас")) : null, [mapName(m.map), modes().length > 1 && m.mode ? modeName(m.mode) : null, m.bots || m.phase === "bots" ? tr("без рейтинга") : null].filter(Boolean).join(", ")), h("p.dim", [when(m.t), m.ended && m.begun ? many(Math.max(1, Math.round((m.ended - m.begun) / 60)), "минута", "минуты", "минут") : null].filter(Boolean).join(", "))), camp(T[1], "b")),
    mine >= 0 && !live && m.won ? h("p.mine", h("b", {class: m.won - 1 === mine ? "w" : "l"}, tr(m.won - 1 === mine ? "Победа" : "Поражение")), own?.void ? h("span", VOID) : typeof own?.delta === "number" ? h("span", {class: "delta " + (own.delta > 0 ? "up" : own.delta < 0 ? "down" : "")}, tr`${sign(own.delta)} к рейтингу`) : null) : null, m.cheater ? h("p.bad", tr("В матче играл читер, очки проигравшим вернулись")) : m.phase === "void" ? h("p.bad", tr("Матч отменён. ") + heard(m.note)) : m.note ? h("p", heard(m.note)) : null,
    h("div.acts", mine >= 0 && !live && st.S?.last?.id === id && !st.S.room ? h("a.btn.go", {href: "#/play"}, icon("play"), tr("Играть ещё")) : null, m.demo ? h("button.btn", {type: "button", onclick: () => demo(id)}, icon("down"), tr("Скачать запись")) : null, m.blame?.length ? h("button.btn", {type: "button", onclick: () => report(id, all.filter(p => m.blame.includes(p.id)), () => { forget("match/" + id); again(); })}, icon("flag"), tr("Пожаловаться")) : null));
}

function body(o) {
  const {m, T, again} = o, all = m.teams.flat(), tabs = [["over", "Обзор"], ["stats", "Статистика"], ["duels", "Дуэли"], all.every(p => p.n.g) && ["nades", "Гранаты"], m.rounds?.length && ["rounds", "Раунды"]].filter(Boolean); if (!tabs.some(([k]) => k === tab)) tab = "over";
  const go = k => { tab = k; again(); };
  return [h("div.tabs.main", {"data-k": "tabs"}, h("div.tabl", {role: "tablist", "aria-label": tr("Матч")}, tabs.map(([k, t]) => h("button", {type: "button", role: "tab", "aria-selected": String(k === tab), onclick: () => go(k)}, tr(t))))),
    tab === "over" ? over(o, i => { rounds.at = i; go("rounds"); }) : tab === "stats" ? stats(o) : tab === "duels" ? duels(o) : tab === "nades" ? nades(o) : rounds(o)];
}

// ---------- the overview: both teams face each other, between them the map and what each has done ----------
function over({m, T, name, size, me}, go) {
  const all = m.teams.flat(), best = size > 1 ? all.reduce((a, p) => p.n.form > a.n.form ? p : a).id : null, S = T.map(i => sum(m.teams[i])), R = (m.rounds || []), wins = (i, s) => R.filter(r => r[0] === i + 1 && r[1] === s).length;
  const col = (i, c) => h("section.camp2", {class: c, "data-k": "c" + i}, size > 1 ? h("header", h("h2", name(i)), m.won === i + 1 ? h("span.wins", tr("Победа")) : null) : null, [...m.teams[i]].sort((a, b) => b.n.form - a.n.form).map(p => face(p, me, best, m.check, size)));
  return h("div.over", {"data-k": "over"}, col(T[0], "a"),
    h("section.between", {"data-k": "mid"}, h("div.mapc", pic(m.map, false), h("b", mapName(m.map))),
      duo([["Убийства", S[0].k, S[1].k], ["Урон за раунд", S[0].adr, S[1].adr], size > 1 && ["Первые убийства", S[0].ek, S[1].ek], size > 1 && ["Отомстили за своих", S[0].tk, S[1].tk], size > 1 && ["Один против всех", S[0].cl, S[1].cl], S[0].g && ["Урон гранатами", S[0].g.dmg, S[1].g.dmg], R.length ? ["Раунды за T", wins(T[0], 2), wins(T[1], 2)] : null, R.length ? ["Раунды за CT", wins(T[0], 3), wins(T[1], 3)] : null]),
      m.gone?.length ? h("div.gone", h("small", tr("Убрали карты")), h("div", m.gone.map(([k, i]) => h("span", {class: i === T[0] ? "a" : "b", title: name(i)}, mapName(k))))) : null),
    col(T[1], "b"), R.length ? h("section.how", {"data-k": "how"}, h("h2", tr("Раунды")), line(m, T, name, m.log ? go : null)) : null);
}
function face(p, me, best, check, size) {
  const n = p.n; return h("a.pc", {href: "#/player/" + p.id, "data-k": p.id, class: p.id === me ? "me" : ""}, ava(p), h("span.nm", h("b", h("span", p.name), trust(p), p.id === best ? h("i.star", {title: tr("Лучший в матче"), role: "img", "aria-label": tr("Лучший в матче")}, "★") : null), h("small", p.void ? VOID : [level(p, "min"), h("b", p.rating)], change(p))),
    h("span.kda", h("b", size > 1 ? `${n.k} / ${n.d} / ${n.a}` : `${n.k} / ${n.d}`), h("small", tr(size > 1 ? "У / С / А" : "У / С"))), h("span.fm", mark(n), p.marked ? h("small.cz", {title: tr("Оценка нейросети: насколько похоже на игру с читом. Она может ошибаться")}, tr("С читом") + " " + p.pct + "%") : h("small", {title: tr("Оценка нейросети: насколько похоже на игру с читом. Она может ошибаться")}, typeof p.pct === "number" ? tr`чит ${p.pct}%` : check === "wait" ? h("span.thinks", {role: "img", "aria-label": tr("Анализируем")}) : "")));
}

// ---------- the numbers of everybody ----------
function stats({m, T, name, size, me, again}) {
  const TB = tabsOf(size), all = T.flatMap(i => m.teams[i]), apart = all.every(p => p.n.side) && sub !== "guns", one = by === "all" || size === 1; if (!TB.some(([k]) => k === sub)) sub = "all";
  return [h("div.tabs", {"data-k": "subs"}, choice("Что показать", TB, sub, v => { sub = v; again(); }, "roll"), h("span.grow"), size > 1 ? choice("Как показать", [["team", "По командам"], ["all", "Все вместе"]], by, v => { by = v; again(); }) : null, apart ? sides(again) : null), boards(m, T, name, size, sheet({m, T, size, me, again}, sub, apart ? side : 0), one)];
}
const sides = again => choice("Сторона", [[0, "Все"], [2, "CT"], [1, "T"]], side, v => { side = v; again(); });
const sheet = ({m, T, size, me, again}, tab, s) => { const all = m.teams.flat(), best = size > 1 ? all.reduce((a, p) => p.n.form > a.n.form ? p : a).id : null; return i => players(i === null ? T.flatMap(j => m.teams[j]) : m.teams[i], {key: "end" + i, tab, size, side: s, again, me, best, check: m.check, came: waited === at, cls: p => tint(m, T, p)}); };
function nades(o) {
  const {m, T, name, size, again} = o, apart = m.teams.flat().every(p => p.n.side), S = T.map(i => sum(m.teams[i], apart ? side : 0).g);
  return [apart ? h("div.tabs", {"data-k": "subs"}, h("span.grow"), sides(again)) : null, h("section.pair", {"data-k": "versus"}, h("header", h("b.a", name(T[0])), h("b.b", name(T[1]))), duo([["Брошено гранат", S[0].t, S[1].t], ["Не использовано", S[0].u, S[1].u, null, true], ["Урон взрывом", S[0].he, S[1].he], ["Урон огнём", S[0].fire, S[1].fire], ["Ослепили соперников", S[0].foes, S[1].foes], ["Сколько секунд они были слепыми", S[0].foe_s, S[1].foe_s, x => num(x, 0)], size > 1 && ["Ослепили своих", S[0].mates, S[1].mates, null, true], size > 1 && ["Урон по своим", S[0].mate, S[1].mate, null, true]])), boards(m, T, name, size, sheet(o, "nades", apart ? side : 0), size === 1)];
}

// one table for each team, or one for everybody
const boards = (m, T, name, size, show, one = size === 1) => h("div.tables", {"data-k": "tables" + one}, one ? show(null) : T.map((i, k) => h("section", {"data-k": "t" + i, class: "ab"[k]}, teamHead(m, i, name(i)), show(i))));
export function teamHead(m, i, name) {
  const H = modeOf(m.mode).win - 1, R = (m.rounds || []).map(r => r[0] === i + 1), part = (a, b) => R.slice(a, b).filter(Boolean).length, r = mean(m.teams[i]);
  return h("header.th", m.phase === "veto" || m.phase === "start" ? null : h("b.sc", {class: won(m, i)}, m.score[i]), ava(head(m, i)), h("h2", name), h("span.grow"), r ? h("span.avg", tr("Среднее команды"), level(levelOf(r)), h("b", r)) : null, m.chance !== null && m.chance !== undefined ? h("span", tr("Шанс до матча "), h("b", (i ? 100 - m.chance : m.chance) + "%")) : null, R.length ? h("span", tr("Первая половина "), h("b", part(0, H))) : null, R.length > H ? h("span", tr("Вторая "), h("b", part(H, 2 * H))) : null, R.length > 2 * H ? h("span", tr("Дополнительные "), h("b", part(2 * H))) : null);
}
// every round: whose it was and how it ended; a new block begins when the teams change sides. go: a click opens the round
export function line(m, T, name, go, now) {
  const half = modeOf(m.mode).win - 1, L = m.rounds, own = r => r[0] - 1 === T[0] ? r[1] : 5 - r[1], B = []; L.forEach((r, i) => { const s = own(r); if (!i || s !== B.at(-1).s || i === 2 * half) B.push({s, l: []}); B.at(-1).l.push([r, i]); });
  const chip = s => h("b", {class: s === 2 ? "t" : "ct"}, s === 2 ? "T" : "CT"), ways = [...new Set(L.map(r => how(r)[0]))];
  return h("div.rounds", {"data-k": "rounds"}, h("div.rnames", T.map((i, k) => h("b", {class: "ab"[k]}, h("span", name(i)), h("em", m.score[i])))), h("div.rlist", {role: go ? "group" : "img", "aria-label": tr`Счёт по раундам: ${m.score.join(":")}`}, B.map(b => h("div.hf", {class: b.s === 2 ? "lt" : "lct"}, h("span.sides", chip(b.s), chip(5 - b.s)), b.l.map(([r, i]) => { const [ic, t] = how(r), a = r[0] - 1 === T[0], c = h("i", {class: a ? "a" : "b"}, icon(ic)), say = tr`Раунд ${i + 1}: ${name(r[0] - 1)}, ${r[1] === 2 ? "T" : "CT"}, ${tr(t)}`, in1 = [a ? c : h("i"), a ? h("i") : c, h("small", i + 1)]; return go ? h("button.rd", {type: "button", title: say, "aria-label": say, "aria-pressed": String(i === now), onclick: () => go(i)}, in1) : h("div.rd", {title: say}, in1); })))),
    h("p.legend", ways.map(k => h("span", icon(k), tr({bomb: "взрыв бомбы", kit: "обезвредили бомбу", skull: "убили всех", time: "вышло время"}[k])))));
}

async function demo(id) { if (!st.token) return login(); try { const d = await api(`match/${id}/demo`, {}); toast(tr`Запись ${Math.round(d.size / 1048576)} МБ загружается`); location.href = d.url; } catch (e) { toast(e.message, true); } }
// which side the left team was on in this round, as a class for the colours
export const wing = (r, T) => (r[0] - 1 === T[0] ? r[1] : 5 - r[1]) === 2 ? "lt" : "lct";
// l: the players he may complain about
export function report(match, l, done) { let who = "", why = ""; dialog("report", "Пожаловаться", close => { const pick = (n, list, set) => h("fieldset", h("legend", n), list.map(([v, t]) => h("label", h("input", {type: "radio", name: n, value: v, required: true, onchange: () => set(v)}), h("span", t)))); if (l.length === 1) who = l[0].id;
  return h("form", {onsubmit: async e => { e.preventDefault(); try { await api("report", {match, about: who, why, comment: e.target.elements.comment.value}); close(); toast("Жалоба отправлена"); done?.(); } catch (x) { toast(x.message, true); } }}, h("h2", l.length === 1 ? tr`Жалоба: ${l[0].name}` : tr("Пожаловаться")), l.length > 1 ? pick(tr("На кого"), l.map(p => [p.id, p.name]), v => who = v) : null, pick(tr("Причина"), [["aim", tr("Чит")], ["grief", tr("Мешает своей команде")], ["abuse", tr("Оскорбления")]], v => why = v), h("label.text", tr("Что заметили"), h("textarea", {name: "comment", maxlength: 300, rows: 3, placeholder: tr("Например, раунд 7: прицел сам прыгнул на голову")})), h("div.acts", h("button.btn.go", {type: "submit"}, tr("Отправить")), h("button.btn.quiet", {type: "button", onclick: close}, tr("Отмена")))); }); }
