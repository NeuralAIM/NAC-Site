// Which page is shown: #/ first page, #/play, #/room (his match), #/match/m0123..,  #/player/7656.., #/top, #/matches, #/rules, #/start, #/party/CODE
import {st, back, info, poll, onState} from "./api.js?2529f66f";
import {land, enter} from "./land.js?2529f66f";
import "./bar.js?2529f66f";
const root = document.documentElement; let app = null, first = true;
async function route() {
  const path = location.hash.replace(/^#\/?/, "").split("?")[0].split("/").map(decodeURIComponent), name = path[0]; if (location.hash && !location.hash.startsWith("#/") && !first) return; first = false;
  const isLand = !name && !st.token || name === "about"; root.dataset.at = isLand ? "land" : "app"; document.getElementById("app").hidden = isLand; land(isLand); if (isLand) { document.title = "NAC. CS2, где читы теряют смысл"; app?.leave(); return; }
  if (!name) { history.replaceState(null, "", "#/play"); path[0] = "play"; } try { app = app || await import("./app.js?2529f66f"); app.show(path); } catch (e) { console.error(e); }
}
addEventListener("hashchange", () => { if (location.hash === "#main") return; scrollTo(0, 0); route(); }); onState(() => { if (root.dataset.at === "land") enter(); });
if (root.dataset.at !== "wait") (async () => { if (/^#(code|login)=/.test(location.hash)) await back(); info(); if (st.token) poll(); await route(); })();
