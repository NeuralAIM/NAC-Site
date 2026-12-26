// The login: how the others see a player. Asked once, after the first login through Steam; changed later in the profile.
import {h, icon, choice, dialog, many, toast} from "./ui.js?a9f6ec57";
import {st, api, poll, logout} from "./api.js?a9f6ec57";
import {tr, heard, en} from "./lang.js?a9f6ec57";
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
// what the program does for him by itself
const does = (k, t, now) => { const b = h("button.sw", {type: "button", role: "switch", "aria-checked": String(!!now), "aria-label": tr(t), onclick: async () => { const on = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", String(on)); try { await api("auto", {v: k, on}); poll(); } catch (e) { b.setAttribute("aria-checked", String(!on)); toast(e.message, true); } }}, h("i")); return h("div.row", h("span", h("b", tr(t))), b); };
// everything about the account that is not the game itself
export function settings(done) {
  const c = st.S?.client; dialog("prefs", "Настройки", close => [h("h2", tr("Настройки")),
    st.S ? h("div.row", h("span", h("small", tr("Логин")), h("b", st.S.me.name)), h("button.btn.min", {type: "button", onclick: () => { close(); change(done); }}, tr("Сменить"))) : null,
    h("div.row", h("span", h("b", tr("Язык"))), h("button.lang", {type: "button", "aria-label": "RU / EN"}, h("span", "RU"), h("span", "EN"))),
    c?.link ? h("div.row", h("span", h("b", "NAC Client"), h("small", tr(c.on ? "запущен" : c.old ? "нужно обновить" : "не запущен"))), h("a.btn.min", {href: "#/start", onclick: close}, tr("Открыть"))) : null, ...(c?.link ? [does("accept", "Принимать матч автоматически", st.S.me.auto?.accept), does("join", "Заходить на сервер автоматически", st.S.me.auto?.join)] : []),
    h("div.acts", h("button.btn", {type: "button", onclick: () => { close(); logout(); }}, icon("out"), tr("Выйти из аккаунта")), h("button.btn.quiet", {type: "button", onclick: close}, tr("Закрыть")))]);
}
