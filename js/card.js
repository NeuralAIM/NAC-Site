// A short card of a player beside the pointer: wherever a link leads to a player. Only for a mouse; the link itself works as always.
import {h, kids, ava, level, num, calib, trust} from "./ui.js?08d91475";
import {need, modeName} from "./data.js?08d91475";
import {st} from "./api.js?08d91475";
import {five} from "./table.js?08d91475";
import {tr, heard, high} from "./lang.js?08d91475";
let box = null, on = null, soon = 0;
const hide = () => { clearTimeout(soon); on = null; try { box?.hidePopover(); } catch { } };
function draw() {
  if (!on?.isConnected) return hide(); const id = on.dataset.me !== undefined ? st.S?.me.id : decodeURIComponent(on.hash.split("/")[2]); if (!id) return; const d = need("player/" + encodeURIComponent(id), draw, 120).d; if (!d) return; const p = d.player, t = d.total;
  if (!box) { box = h("div#who", {popover: "manual"}); document.getElementById("app").append(box); }
  kids(box, [h("header", ava(p), h("span", h("b", p.name, trust(p)), h("small", {class: "net" + (p.on ? " on" : "")}, p.on ? p.busy ? high(heard(p.busy)) : tr("В сети") : tr("Не в сети"))), h("span.r", level(p), p.cal ? null : p.rating)), h("p.m", modeName(d.mode), p.cal ? ", " : null, p.cal ? calib(p.cal) : null),
    t ? h("dl", [["Победы", Math.round(100 * p.wins / Math.max(1, p.games)) + "%"], ["У/С", num(t.kd)], ["СУ/Р", t.adr], ["ХШ", t.hs + "%"]].map(([a, b]) => h("div", h("dt", tr(a)), h("dd", b)))) : h("small", tr("Ещё не играл")), d.games.length ? h("div", five(d.games.filter(g => g.phase === "done").slice(0, 8).map(g => +g.win))) : null]);
  try { if (!box.matches(":popover-open")) box.showPopover(); } catch { return; } const a = on.getBoundingClientRect(), b = box.getBoundingClientRect(), x = Math.min(Math.max(12, a.left + Math.min(a.width / 2, 120) - b.width / 2), innerWidth - b.width - 12), under = a.bottom + 10 + b.height < innerHeight; box.style.left = x + "px"; box.style.top = (under ? a.bottom + 10 : Math.max(8, a.top - 10 - b.height)) + "px";
}
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  addEventListener("pointerover", e => { const a = e.pointerType === "mouse" && e.target.closest?.('#app a[href^="#/player/"], #app a[data-me]'); if (a === on || !a && !on) return; hide(); if (a) { on = a; soon = setTimeout(draw, 320); } });
  addEventListener("pointerdown", hide, true); addEventListener("scroll", hide, {passive: true, capture: true}); addEventListener("hashchange", hide);
}
