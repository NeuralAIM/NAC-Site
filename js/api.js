// The service behind the site (hub/app.py): login, the state that every page shares, requests.
import {toast} from "./ui.js?4d570696";
import {tr, heard} from "./lang.js?4d570696";
const API = window.NAC_API, store = {get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } }}, hold = {get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { } }};
export {store, hold};
export const st = {S: null, info: null, token: store.get("nac"), off: false, at: 0};      // at: when S came, so that clocks run between two answers
const seen = new Set(); export const onState = f => seen.add(f); const tell = () => seen.forEach(f => f());
export async function api(path, body) {
  let r; const who = st.token; try { r = await fetch(API + "/api/" + path, {method: body === undefined ? "GET" : "POST", headers: {...(st.token && {Authorization: "Bearer " + st.token}), ...(body !== undefined && {"Content-Type": "application/json"})}, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(12000 + 1000 * (body?.wait || 0))}); }
  catch { throw Object.assign(new Error(tr("Площадка сейчас не отвечает")), {off: true}); }
  const d = await r.json().catch(() => ({})); if (r.status === 401 && st.token && st.token === who && !path.startsWith("auth")) { st.token = null; store.set("nac", null); st.S = null; ver = ""; from = 0; tell(); }
  if (!r.ok) throw Object.assign(new Error(typeof d.detail === "string" ? heard(d.detail) : tr("Не получилось. Попробуйте ещё раз")), {code: r.status}); return d;
}
export async function act(path, body = {}, said) { try { const d = await api(path, body); await poll(); if (said) toast(said); return d || true; } catch (e) { toast(e.message, true); return false; } }
const about = async () => { const i = await api("info"); for (const m of i.modes || []) m.name = heard(m.name); st.info = i; };
export async function info() { try { await about(); } catch { } return st.info; }

// The page has one question open, and the service answers when something has changed (api/src/hub.cpp, watch). A tab in the background that has nothing to wait for asks seldom, the first of them keeps its question open so that friends see him
let ver = "", from = 0, runs = false, wake = null, first = !navigator.locks; navigator.locks?.request("nac_state", () => { first = true; return new Promise(() => {}); });
async function ask(wait) {
  const who = st.token; let d; try { d = await api("state", {v: ver, wait}); st.off = false; } catch (e) { if (who === st.token) st.off = !!e.off; d = null; }
  if (who !== st.token) return null; if (d && !d.same && d.at >= from) { st.S = d; st.at = performance.now(); ver = d.v; from = d.at; } tell(); return d;
}
const rest = ms => new Promise(f => { const t = setTimeout(f, ms); wake = () => { clearTimeout(t); f(); }; });
async function run() {
  if (runs) return; runs = true; let bad = 0;
  while (st.token) {
    const busy = st.S?.room || st.S?.party?.since != null, held = first || !document.hidden || busy, t = performance.now(), d = await ask(held ? 120 : 0); bad = d ? 0 : bad + 1;
    if (!d) await rest(Math.min(15000, 1500 * bad)); else if (d.every) await rest(d.every * 1000); else if (!held) await rest(20000); else if (d.same && performance.now() - t < 1500) await rest(busy ? 1500 : 4000);
  }
  runs = false;
}
export function poll() { if (!st.token) { st.S = null; ver = ""; from = 0; tell(); return Promise.resolve(); } return ask(0).then(() => { run(); }); }
document.addEventListener("visibilitychange", () => { if (!document.hidden && st.token) { poll(); wake?.(); } });
export const passed = () => (performance.now() - st.at) / 1000;

export async function login(to) { if (!st.info || st.off) try { await about(); } catch (e) { if (e.off) return toast("Площадка сейчас недоступна. Попробуйте позже", true); }
  const me = new URLSearchParams(location.search).get("me"), s = [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, "0")).join(""); hold.set("nac_state", s); hold.set("nac_to", typeof to === "string" ? to : location.hash.length > 2 ? location.hash : "#/play"); location.href = `${API}/api/auth/steam?${new URLSearchParams({back: location.origin + location.pathname, state: s, ...(me && {me})})}`; }      // me: another invented player, only when the matches are invented
export async function back() {      // from Steam: #code=..&state=.. ; true = there was an answer
  const g = new URLSearchParams(location.hash.slice(1)); if (!g.has("code") && !g.has("login")) return false; const s = hold.get("nac_state"), to = hold.get("nac_to") || "#/play"; hold.set("nac_state", null); hold.set("nac_to", null); history.replaceState(null, "", location.pathname + to);
  if (!g.has("code") || !s || g.get("state") !== s) { toast("Войти не получилось. Попробуйте ещё раз", true); return true; } try { st.token = (await api("auth/token", {code: g.get("code")})).token; store.set("nac", st.token); } catch (e) { toast(e.message, true); } return true;
}
export async function logout() { try { await api("logout", {}); } catch { } st.token = null; store.set("nac", null); st.S = null; ver = ""; from = 0; location.hash = "#/"; tell(); }
