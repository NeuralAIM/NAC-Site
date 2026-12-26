// The search for a party: the parties that still look for people, and one's own among them.
import {h, icon, ava, level, dialog, copy} from "./ui.js?3f7499e9";
import {st, act, store} from "./api.js?3f7499e9";
import {need, forget} from "./data.js?3f7499e9";
import {tr, heard} from "./lang.js?3f7499e9";
const EVERY = 5; let timer = 0;
const range = ([a, b]) => a === 1 && b === 10 ? tr("Любой уровень") : a === b ? tr`Уровень ${a}` : tr`Уровень ${a}–${b}`;
const heads = (who, size) => h("span.heads", {"aria-hidden": "true"}, who.map(p => ava(p)), Array.from({length: Math.max(0, size - who.length)}, () => h("i.seat0")));
export function find(M, again) {
  const S = st.S, P = S.party; if (M.size < 2 || P.since != null || S.room || S.me.ban) return null;
  const chief = P.who[0].id === S.me.id, alone = P.who.length === 1, full = P.who.length >= M.size, path = "parties?mode=" + M.id;
  if (!alone && !chief) return null; const L = alone ? need(path, again, EVERY - 1).d?.parties.toSorted((a, b) => !!a.no - !!b.no) || [] : [];
  clearTimeout(timer); if (alone) timer = setTimeout(() => { if (!document.hidden && document.querySelector("[data-k=find]")) again(); }, EVERY * 1000);
  const go = async (p, e) => { e.currentTarget.disabled = true; await act("party/enter", {v: p.code}, "Вы в группе"); forget("parties"); again(); };
  return h("section.find", {"data-k": "find"}, h("header", h("h2", tr("Поиск группы")), P.open || full ? null : h("button.btn", {type: "button", onclick: () => open(M)}, icon("plus"), tr("Создать"))),
    P.open ? h("div.pty.own", {"data-k": "own"}, heads(P.who, M.size), h("div", h("b", tr("Ваша группа")), h("small", range(P.open))), h("button.btn.min", {type: "button", onclick: () => act("party/shut")}, tr("Закрыть"))) : null,
    L.map(p => h("div.pty", {"data-k": p.code, class: p.no ? "nofit" : ""}, heads(p.who, p.size), h("div", h("b", p.who.map((w, i) => [i ? ", " : "", h("a", {href: "#/player/" + w.id}, w.name)])), h("small", range(p.level))), h("span.lvls", p.who.map(w => level(w, "min"))),
      p.no ? h("small.why", heard(p.no)) : h("button.btn.go.min", {type: "button", onclick: e => go(p, e)}, tr("Вступить")))),
    alone && !L.length && !P.open ? h("p.none", tr("Пока никто не собирает группу")) : null);
}
// who may come: the first press on a level sets the nearer end of the range
function open(M) {
  let [a, b] = (store.get("nac_open") || "1-10").split("-").map(Number); if (!(a >= 1 && b >= a && b <= 10)) [a, b] = [1, 10];
  dialog("prefs open", "Новая группа", close => {
    const said = h("p.rng", {role: "status"}), row = h("div.ten", {role: "group", "aria-label": tr("Уровень игроков")}, Array.from({length: 10}, (_, i) => h("button", {type: "button", onclick: () => { const l = i + 1; if (a === 1 && b === 10) a = b = l; else if (a === b && l === a) [a, b] = [1, 10]; else if (l < a) a = l; else if (l > b) b = l; else if (l - a < b - l) a = l; else b = l; show(); }}, level(i + 1))));
    const show = () => { said.textContent = range([a, b]); [...row.children].forEach((e, i) => e.setAttribute("aria-pressed", String(i + 1 >= a && i + 1 <= b))); }; show();
    return [h("h2", tr("Новая группа")), h("p.sub.small", M.name), row, said, h("div.acts", h("button.btn.go", {type: "button", onclick: async () => { store.set("nac_open", a + "-" + b); if (await act("party/open", {v: a + "-" + b})) close(); }}, tr("Создать")), h("button.btn.quiet", {type: "button", onclick: close}, tr("Отмена")))];
  });
}
