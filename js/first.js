// Before anything is drawn: is this the first page or the platform itself?
(() => {
  // the answer of Steam comes to this page, the service checks it
  if (/[?&]openid\.mode=/.test(location.search)) { const q = new URLSearchParams(location.search), s = q.get("steam") || ""; q.delete("steam"); q.set("back", location.origin + location.pathname); q.set("state", s); document.documentElement.dataset.at = "wait"; location.replace(window.NAC_API + "/api/auth/back?" + q); return; }
  let t = null; try { t = localStorage.getItem("nac"); } catch { } const g = location.hash, land = /^#?\/?$|^#\/about|^#(?!\/)(?!code=|login=)/.test(g); document.documentElement.dataset.at = /^#(code|login)=/.test(g) || land && t && !/about/.test(g) ? "app" : land ? "land" : "app"; })();
