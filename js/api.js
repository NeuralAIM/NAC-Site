// The service behind the site (hub/app.py): login, the state that every page shares, requests.
import {toast} from "./ui.js?05771e7a";
const API = window.NAC_API, store = {get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } }}, hold = {get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { } }};
export {store, hold};
export const st = {S: null, info: null, token: store.get("nac"), off: false, at: 0};      // at: when S came, so that clocks run between two answers
const seen = new Set(); export const onState = f => seen.add(f); const tell = () => seen.forEach(f => f());
export async function api(path, body) {
  let r; try { r = await fetch(API + "/api/" + path, {method: body === undefined ? "GET" : "POST", headers: {...(st.token && {Authorization: "Bearer " + st.token}), ...(body !== undefined && {"Content-Type": "application/json"})}, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(12000)}); }
  catch { throw Object.assign(new Error("Площадка сейчас не отвечает"), {off: true}); }
  const d = await r.json().catch(() => ({})); if (r.status === 401 && st.token && !path.startsWith("auth")) { st.token = null; store.set("nac", null); st.S = null; tell(); }
  if (!r.ok) throw Object.assign(new Error(typeof d.detail === "string" ? d.detail : "Не получилось. Попробуйте ещё раз"), {code: r.status}); return d;
}
export async function act(path, body = {}, said) { try { const d = await api(path, body); await poll(true); if (said) toast(said); return d || true; } catch (e) { toast(e.message, true); return false; } }
export async function info() { try { st.info = await api("info"); } catch { } return st.info; }

// one question at a time; a found match is asked about more often
let timer, busy = null; export function poll(now) {
  clearTimeout(timer); if (busy) return now ? busy.then(() => poll()) : busy; if (!st.token) { st.S = null; tell(); return Promise.resolve(); }
  busy = api("state").then(d => { st.S = d; st.at = performance.now(); st.off = false; }, e => { st.off = !!e.off; }).then(() => { busy = null; tell(); const s = st.S; clearTimeout(timer); if (st.token) timer = setTimeout(poll, s?.room ? 1200 : s?.party.since !== null && s?.party.since !== undefined ? 1600 : document.hidden ? 12000 : 4000); }); return busy;
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && st.token) poll(); });
export const passed = () => (performance.now() - st.at) / 1000;

export async function login(to) { if (!st.info || st.off) try { st.info = await api("info"); } catch (e) { if (e.off) return toast("Площадка сейчас недоступна. Попробуйте позже", true); }
  const me = new URLSearchParams(location.search).get("me"), s = [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, "0")).join(""); hold.set("nac_state", s); hold.set("nac_to", typeof to === "string" ? to : location.hash.length > 2 ? location.hash : "#/play"); location.href = `${API}/api/auth/steam?${new URLSearchParams({back: location.origin + location.pathname, state: s, ...(me && {me})})}`; }      // me: another invented player, only when the matches are invented
export async function back() {      // from Steam: #code=..&state=.. ; true = there was an answer
  const g = new URLSearchParams(location.hash.slice(1)); if (!g.has("code") && !g.has("login")) return false; const s = hold.get("nac_state"), to = hold.get("nac_to") || "#/play"; hold.set("nac_state", null); hold.set("nac_to", null); history.replaceState(null, "", location.pathname + to);
  if (!g.has("code") || !s || g.get("state") !== s) { toast("Войти не получилось. Попробуйте ещё раз", true); return true; } try { st.token = (await api("auth/token", {code: g.get("code")})).token; store.set("nac", st.token); } catch (e) { toast(e.message, true); } return true;
}
export async function logout() { try { await api("logout", {}); } catch { } st.token = null; store.set("nac", null); st.S = null; location.hash = "#/"; tell(); }
