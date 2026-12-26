// The login: how the others see a player. Asked once, after the first login through Steam; changed later in the profile.
import {h, dialog, many, toast} from "./ui.js?4d570696";
import {st, api, poll} from "./api.js?4d570696";
import {tr, heard} from "./lang.js?4d570696";
const HINT = tr("От 3 до 16 символов: буквы, цифры, _ - .");
function form(d, done, ...more) {      // d: the answer of api/login
  let timer, last = 0; const note = h("p.note", {id: "nick-note", role: "status"}, HINT), say = (t, c = "") => { note.textContent = t; note.className = "note " + c; go.disabled = c === "bad"; }, value = () => input.value.trim().normalize("NFC");
  const go = h("button.btn.go.big", {type: "submit"}, tr(d.login ? "Сохранить" : "Продолжить")), input = h("input", {name: "nickname", value: d.suggest, maxlength: 16, required: true, autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": tr("Ваш логин на площадке"), "aria-describedby": "nick-note", oninput: () => { last++; clearTimeout(timer); say(HINT); if (value()) timer = setTimeout(look, 300); }});
  async function look() { const v = value(), n = ++last; if (v === d.login) return; try { const r = await api("login/check?v=" + encodeURIComponent(v)); if (n === last) say(r.ok ? tr("Свободен") : heard(r.why), r.ok ? "ok" : "bad"); } catch (e) { if (n === last) say(e.message); } }
  const e = h("form", {onsubmit: async x => { x.preventDefault(); clearTimeout(timer); last++; go.disabled = true; try { await api("login", {v: value()}); await done(); } catch (y) { say(y.message, y.code === 400 ? "bad" : ""); } }}, input, note, h("div.acts", go, ...more)); if (!d.login && d.suggest) look();
  if (matchMedia("(pointer: fine)").matches) setTimeout(() => { input.focus(); input.select(); }, 50); return e;
}

// the question at the first visit; the page that was wanted comes after it
let shown = null, whose = "", busy = false;
export function view(path, again) {
  const id = st.S.me.id; if (shown && whose === id) return ["Логин", shown];
  if (!busy) { busy = true; const gone = async () => { await poll(true); shown = null; again(); }; api("login").then(d => { whose = id; shown = h("section.nick", {"data-k": "nick", "data-keep": ""}, h("h1", tr("Придумайте логин")), form(d, gone, h("button.btn.big.quiet", {type: "button", onclick: async () => { try { await api("login/skip", {}); await gone(); } catch (e) { toast(e.message, true); } }}, tr("Оставить имя из Steam")))); }, () => { }).then(() => { busy = false; if (shown) again(); }); }
  return ["Логин", h("div.wait", {"data-k": "wait"})];
}
export async function change(done) {
  let d; try { d = await api("login"); } catch (e) { return toast(e.message, true); } const days = Math.ceil(d.left / 86400); if (d.left) return toast(tr`Логин можно менять раз в 30 дней. Следующий раз через ${many(days, "день", "дня", "дней")}`);
  dialog("nick", d.login ? "Сменить логин" : "Придумайте логин", close => [h("h2", tr(d.login ? "Сменить логин" : "Придумайте логин")), h("p.sub", tr("Менять можно раз в 30 дней")), form(d, async () => { await poll(true); close(); toast("Логин изменён"); done(); }, h("button.btn.big.quiet", {type: "button", onclick: close}, tr("Отмена")))]);
}
