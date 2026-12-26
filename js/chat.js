// The chat of a room: to the own team or to everybody in the match. The messages come with the state of the room (r.chat), only those this player may read.
import {h, icon, choice, hour} from "./ui.js?08d91475";
import {act} from "./api.js?08d91475";
import {tr} from "./lang.js?08d91475";
let tab = "team", room = null, seen = {}, sending = false;
export function talk(r, mine, again) {
  const solo = r.size < 2, P = new Map(r.teams.flatMap((t, i) => t.map(p => [p.id, [p.name, i === mine]]))); if (room !== r.id) { room = r.id; tab = "team"; seen = {team: 0, all: 0}; }
  const now = solo ? "all" : tab, of = k => (r.chat || []).filter(m => m.team === (k === "team")), L = of(now), last = L.at(-1)?.t || 0, fresh = k => k !== now && (of(k).at(-1)?.t || 0) > seen[k];
  if (last > seen[now]) { const box = document.querySelector(".talk ol"), low = !box || box.scrollHeight - box.scrollTop - box.clientHeight < 60; seen[now] = last; if (low) setTimeout(down); }
  const send = async e => { e.preventDefault(); const f = e.target.elements.text, text = f.value.trim(); if (!text || sending) return; sending = true; if (await act("room/say", {text, team: now === "team"})) { f.value = ""; down(); } sending = false; f.focus(); };
  return h("section.talk", {"data-k": "talk", "aria-label": tr("Чат матча")}, h("header", h("h2", tr("Чат")), solo ? null : choice("Кому", [["team", [tr("Команде"), fresh("team") ? h("i.new", {"aria-label": tr("есть новые")}) : null]], ["all", [tr("Всем"), fresh("all") ? h("i.new", {"aria-label": tr("есть новые")}) : null]]], now, v => { tab = v; seen[v] = Math.max(seen[v], of(v).at(-1)?.t || 0); again(); setTimeout(down); })),
    h("ol", {"data-k": now, role: "log", tabindex: 0}, L.length ? L.map(m => { const [name, we] = P.get(m.who) || ["", false]; return h("li", {class: we ? "we" : "they"}, h("b", name), h("time", hour(m.t)), h("bdi", m.text)); }) : h("li.none", tr("Сообщений пока нет"))),
    h("form", {onsubmit: send}, h("input", {name: "text", maxlength: 200, autocomplete: "off", enterkeyhint: "send", "aria-label": tr("Сообщение"), placeholder: tr(solo ? "Сообщение сопернику" : now === "team" ? "Сообщение команде" : "Сообщение всем")}), h("button.btn.sq", {type: "submit", "aria-label": tr("Отправить")}, icon("send"))));
}
const down = () => { const box = document.querySelector(".talk ol"); if (box) box.scrollTop = box.scrollHeight; };