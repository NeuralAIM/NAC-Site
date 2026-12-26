// The platform itself: the rail, the friends, the question "accept the match?" and the page in the middle.
import {h, kids, icon, mark, ava, level, choice, clock, copy, ring, empty, toast, sign, LEVELS} from "./ui.js?d02a2183";
import {st, api, act, onState, passed, login, info, store} from "./api.js?d02a2183";
import {modeName, modeOf, need, forget} from "./data.js?d02a2183";
import {settings} from "./nick.js?d02a2183";
import "./card.js?d02a2183";
import {tr, heard} from "./lang.js?d02a2183";
const PAGES = {play: "play", room: "play", match: "match", player: "player", me: "player", top: "lists", matches: "lists", rules: "text", start: "text", about: "play"}, LOADED = {}, LOAD = {play: () => import("./play.js?d02a2183"), match: () => import("./match.js?d02a2183"), player: () => import("./player.js?d02a2183"), lists: () => import("./lists.js?d02a2183"), text: () => import("./text.js?d02a2183"), nick: () => import("./nick.js?d02a2183")};
const LINKS = [["play", "play", "Играть"], ["top", "top", "Рейтинг"], ["matches", "matches", "Матчи"], ["rules", "rules", "Правила"]];
let led = null, over = null, was = null;      // the match he has been led to; the one that has just ended; the one that was on
let root = null, path = ["play"], on = false, title = "", ticking = 0, asking = 0, drawer = false, found = null, word = "";
const $ = q => root.querySelector(q);

export function show(p) {
  if (!root) build(); on = true; if (p[0] === "party") { join(p[1]); return; } path = PAGES[p[0]] ? p : ["play"]; drawer = false; draw(); const m = $("#page"); if (document.activeElement && document.activeElement !== document.body && !m.contains(document.activeElement)) m.focus({preventScroll: true});
  if (!st.info) info().then(draw); fresh(); clearInterval(asking); asking = setInterval(() => { if (on && !document.hidden && path[0] === "play") info().then(draw); }, st.token ? 60000 : 30000); clearInterval(ticking); ticking = setInterval(() => { if (on && !document.hidden && (st.S?.room || st.S?.me.ban?.left || since() !== null)) draw(); }, 500);
}
// a page that has been open for long is an old one: when he goes to another page, a newer site is loaded
let looked = Date.now(); const stamp = s => /js\/main\.js\?(\w+)/.exec(s)?.[1];
async function fresh() {
  const mine = stamp(document.querySelector('script[src*="js/main.js"]')?.src || ""); if (!mine || Date.now() - looked < 60000) return; looked = Date.now();
  try { const r = await fetch(location.pathname, {cache: "no-store"}), now = r.ok && stamp(await r.text()); if (now && now !== mine && st.S?.room?.phase !== "accept" && !document.querySelector("dialog[open]")) location.reload(); } catch { }
}
export function leave() { on = false; clearInterval(ticking); clearInterval(asking); }
async function join(code) {      // a link of a party: first the login, then in
  if (!st.token) { path = ["play"]; history.replaceState(null, "", "#/party/" + encodeURIComponent(code)); draw(); return; } history.replaceState(null, "", "#/play"); path = ["play"]; draw(); await act("party/join", {v: code}, "Вы в группе"); draw();
}
export const since = () => st.S?.party && st.S.party.since !== null && st.S.party.since !== undefined ? st.S.party.since + passed() : null, left = r => Math.max(0, r.left - passed());

const langs = () => h("button.lang", {type: "button", "data-k": "lang", "aria-label": "RU / EN"}, h("span", "RU"), h("span", "EN"));      // the click: lang.js
function build() {
  root = document.getElementById("app"); root.append(h("a.bar-logo", {href: "#/play", "aria-label": "NAC"}, mark(), h("b", "NAC")), langs(), h("button.bar-gear", {type: "button", "aria-label": tr("Настройки"), onclick: () => settings(draw)}, icon("gear")), h("nav#rail", {"aria-label": tr("Разделы")}), h("main#page", {tabindex: -1}), h("aside#side", {"aria-label": tr("Друзья")}), h("div#now")); onState(draw);
  addEventListener("keydown", e => { if (e.key === "Escape" && drawer) { drawer = false; draw(); } });
}
export function friends(x = true) { drawer = x; draw(); if (x) $("#side input")?.focus({preventScroll: true}); }

export function draw() {
  if (!root || !on) return; if (ended() || lead()) return; const S = st.S, here = path[0], mine = here === "me" || here === "player" && path[1] === S?.me.id, news = S ? S.asks.length + S.invites.length : 0;
  kids($("#rail"), [h("a.logo", {href: st.token ? "#/play" : "#/", "aria-label": tr("NAC, на первую страницу")}, mark()), ...LINKS.map(([k, i, t]) => h("a", {href: "#/" + k, "data-k": k, "aria-current": k === (here === "room" ? "play" : here) ? "page" : null}, icon(i), h("span", tr(t)))),
    st.token ? h("button.pals", {type: "button", "data-k": "pals", "aria-expanded": String(drawer), onclick: () => friends(!drawer)}, icon("friends"), h("span", tr("Друзья")), news ? h("i.dot", {role: "img", "aria-label": tr`Новых: ${news}`}, news) : null) : null, st.token ? h("button.gear", {type: "button", "data-k": "gear", onclick: () => settings(draw)}, icon("gear"), h("span", tr("Настройки"))) : langs(),
    st.token ? S ? self(S, mine) : null : h("button.in", {type: "button", "data-k": "in", onclick: login}, icon("person"), h("span", tr("Войти")))]);
  root.classList.toggle("drawer", drawer); root.classList.toggle("guest", !st.token);
  const naming = !!S?.me.ask && !S.room, n = naming ? "nick" : PAGES[here], m = LOADED[n]; root.classList.toggle("naming", naming);      // the first visit: how the others will see him, then the page he wanted
  if (m) { const [t, ...body] = [m.view(path, draw)].flat(1); kids($("#page"), body); $("#page").dataset.at = naming ? n : here; title = here === "player" || here === "me" ? t : tr(t); } else { kids($("#page"), [h("div.wait", {"data-k": "wait"})]); LOAD[n]().then(x => { LOADED[n] = x; draw(); }, e => { console.error(e); kids($("#page"), [empty("Страница не открылась", "Проверьте интернет и обновите её.")]); }); }
  side(); now(); asked(); document.title = (S?.room?.phase === "accept" && !S.room.me ? tr("Матч найден! ") : "") + (title ? title + ", NAC" : "NAC");
}

// himself at the foot of the rail: the rating of the mode he plays now, what the last match has changed and how far the next level is
function self(S, here) {
  const m = store.get("nac_mode"), M = S.me.modes?.[m] || S.me, id = S.last?.id || "", key = "player/" + encodeURIComponent(S.me.id) + (S.me.modes?.[m] ? "?mode=" + m : ""); if (id !== self.last) { self.last = id; forget("player/" + encodeURIComponent(S.me.id)); } const g = need(key, draw, 900).d?.games.find(x => x.phase === "done"), a = LEVELS[M.level - 1], b = LEVELS[M.level];
  return h("a.self", {"data-k": "self", "data-me": "", href: "#/me", "aria-current": here ? "page" : null, "aria-label": tr("Профиль") + ", " + S.me.name}, h("span.ph", ava(S.me), level(M)), M.cal ? h("span.rt.c", M.cal.join(tr(" из "))) : h("span.rt", M.rating), !M.cal && typeof g?.delta === "number" ? h("span", {class: "delta " + (g.delta > 0 ? "up" : g.delta < 0 ? "down" : ""), title: tr("Последний матч")}, sign(g.delta)) : null, h("i.up1", {style: {"--v": M.cal ? M.cal[0] / M.cal[1] : b ? (M.rating - a) / (b - a) : 1}, title: !M.cal && b ? tr`до уровня ${M.level + 1} ещё ${b - M.rating}` : null}));
}

// his match has a page of its own: he gets there once by himself, afterwards "play" is open to him as always
function lead() {
  const r = st.S?.room, on = r && r.phase !== "accept"; if (path[0] === "room" && st.S && !on) { led = null; history.replaceState(null, "", "#/play"); path = ["play"]; return false; }
  if (!on || path[0] !== "play" || led === r.id) { if (on && path[0] === "room") led = r.id; return false; } led = r.id; location.hash = "#/room"; return true;
}

// a match that has ended shows its results at once; who is on another page gets a line that leads there
function ended() {
  const S = st.S, r = S?.room; if (!S) return false; if (r) { was = r.phase === "live" ? r.id : was; over = null; return false; } if (was === null || S.last?.id !== was) return false; const id = was; was = null; if (S.last.phase !== "done" && S.last.phase !== "void") return false;
  if (path[0] === "room") { location.hash = "#/match/" + id; return true; } if (path[0] !== "match" || path[1] !== String(id)) over = path[0] === "play" ? null : id; return false;
}

// ---------- what goes on while another page is open ----------
function now() {
  const r = st.S?.room, t = since(), there = path[0] === (r ? "room" : "play"); kids($("#now"), [st.off ? h("p.off", {"data-k": "off", role: "status"}, tr("Нет связи с площадкой. Пробуем снова")) : null, over && !r ? h("a.go-on", {"data-k": "over", href: "#/match/" + over, onclick: () => { over = null; }}, icon("flag"), h("span", tr("Матч окончен, посмотреть итоги")), icon("right")) : null, there || !(r && r.phase !== "accept" || t !== null) ? null : h("a.go-on", {"data-k": "on", href: r ? "#/room" : "#/play"}, h("i.live"), r ? h("span", {veto: tr("Идёт выбор карты"), start: tr("Сервер готовится"), live: tr`Ваш матч, ${r.score.join(":")}`}[r.phase] || tr("Ваш матч")) : h("span", tr`Ищем матч, ${clock(t)}`), icon("right"))]);
}

// ---------- the match is found ----------
let ask = null, sound = null, tune = null, rang = 0; const speaker = () => { sound = sound || new AudioContext(); tune = tune || fetch("a/found.mp3?2").then(r => r.arrayBuffer()).then(b => sound.decodeAudioData(b)); tune.catch(() => { tune = null; }); return tune; };      // tools/site_assets/found.py
// one sound at a time and in one window only. Before the first click the browser holds sounds back and would then play all of them at once: such a one is left out
const bell = async (loud = .5, key = "nac-rang") => { try { const b = await speaker(); if (sound.state !== "running" || Math.abs(Date.now() - (+localStorage.getItem(key) || 0)) < 7000) return; localStorage.setItem(key, Date.now()); const s = sound.createBufferSource(), g = sound.createGain(); g.gain.value = loud; s.buffer = b; s.connect(g).connect(sound.destination); s.start(); } catch { } };
addEventListener("pointerdown", () => { try { speaker(); sound.resume(); } catch { } }, {once: true});
let mine = false; const turned = () => { const r = st.S?.room, on = r?.phase === "veto" && r.cap[r.turn] === st.S.me.id; if (on && !mine) bell(.3, "nac-turn"); mine = on; };      // his turn to take a map away
function asked() {
  turned(); const r = st.S?.room; if (!r || r.phase !== "accept") { if (ask) { ask.close(); ask.remove(); ask = null; } return; }
  if (!ask) { ask = h("dialog.found", {"aria-label": tr("Матч найден"), oncancel: e => e.preventDefault()}); document.body.append(ask); ask.showModal(); rang = 0; } if (!r.me && performance.now() - rang > 10000) { rang = performance.now(); bell(); }
  const s = left(r), all = r.size ? r.size * 2 : 10; kids(ask, [h("h2", tr("Матч найден")), h("p", modeName(r.mode)), ring(s / 30, h("b", Math.ceil(s)), s < 8 ? "hurry" : ""), h("div.yes", {role: "img", "aria-label": tr`Приняли ${r.yes} из ${all}`}, Array.from({length: all}, (_, i) => h("i", {class: i < r.yes ? "on" : ""}))), r.me ? h("p.ok", icon("check"), tr("Ждём остальных")) : r.auto && st.S.client?.on ? h("p.ok", tr("Принимаем автоматически")) : st.S.client?.must && !st.S.client.on && !st.info?.demo ? h("p.bad", tr(st.S.client.old ? "Обновите NAC Client" : "Для игры на наших серверах нужен NAC Client")) : h("button.btn.go.big", {type: "button", autofocus: true, onclick: () => act("room/accept")}, tr("Принять"))]);
}

// ---------- friends ----------
let hunt = 0; function search(v) { word = v; clearTimeout(hunt); if (v.trim().length < 2) { found = null; return draw(); } hunt = setTimeout(async () => { try { const d = await api("find?v=" + encodeURIComponent(v.trim())); if (word === v) found = d.players; } catch (e) { found = []; toast(e.message, true); } draw(); }, 280); }
const man = (p, note, ...b) => h("div.man", {"data-k": p.id, class: p.on === false ? "gone" : ""}, h("a", {href: "#/player/" + p.id}, ava(p), h("span", h("b", p.name), note ? h("small", {class: p.on && !p.busy ? "here" : ""}, note) : null)), ...b), quick = (i, t, f, go) => h("button", {type: "button", class: "btn sq min" + (go ? " go" : ""), title: tr(t), "aria-label": tr(t), onclick: f}, icon(i));
function side() {
  const S = st.S, e = $("#side"); if (!S) return kids(e, []); const solo = modeOf(S.party.mode).size === 1; const inside = new Set(S.party.who.map(p => p.id)), on = S.friends.filter(p => p.on), off = S.friends.filter(p => !p.on);
  kids(e, [h("header", h("h2", tr("Друзья")), h("button.btn.sq.quiet.shut", {type: "button", "aria-label": tr("Закрыть"), onclick: () => friends(false)}, icon("x"))), h("label.search", icon("search"), h("input", {type: "search", placeholder: tr("Найти игрока"), "aria-label": tr("Найти игрока по имени"), maxlength: 40, oninput: e => search(e.target.value)})),
    found ? h("section", {"data-k": "found"}, h("h3", tr("Нашлось")), found.length ? found.map(p => man(p, null, p.id !== S.me.id && !S.friends.some(f => f.id === p.id) ? quick("plus", "Добавить в друзья", () => act("friend/add", {v: p.id}, "Запрос отправлен")) : null)) : h("p.none", tr("Такого имени нет"))) : null,
    S.invites.length ? h("section", {"data-k": "inv"}, h("h3", tr("Зовут играть")), S.invites.map(p => man({...p, on: true}, tr`ждёт ${Math.ceil(Math.max(0, p.left - passed()))} с`, quick("check", "Пойти", () => act("friend/come", {v: p.id}, "Вы в группе"), true), quick("x", "Отказаться", () => act("friend/stay", {v: p.id}))))) : null,
    S.asks.length ? h("section", {"data-k": "asks"}, h("h3", tr("Хотят дружить")), S.asks.map(p => man(p, null, quick("check", "Принять", () => act("friend/add", {v: p.id}, "Теперь вы друзья"), true), quick("x", "Отклонить", () => act("friend/remove", {v: p.id}))))) : null,
    on.length ? h("section", {"data-k": "on"}, h("h3", tr`В сети, ${on.length}`), on.map(p => man(p, inside.has(p.id) ? tr("в вашей группе") : heard(p.busy) || tr("в сети"), solo || inside.has(p.id) || p.busy === "в матче" ? null : quick("mail", "Позвать в группу", () => act("friend/invite", {v: p.id}, "Приглашение отправлено"))))) : null,
    off.length ? h("section", {"data-k": "off"}, h("h3", tr("Не в сети")), off.map(p => man(p, null))) : null,
    solo ? null : h("button.btn.line.wide", {type: "button", "data-k": "link", onclick: () => copy(`${location.origin}${location.pathname}#/party/${S.party.code}`, "Ссылка на группу скопирована")}, icon("link"), tr("Ссылка на группу"))]);
}
