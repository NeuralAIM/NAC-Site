// Before anything is drawn: is this the first page or the platform itself?
(() => { let t = null; try { t = localStorage.getItem("nac"); } catch { } const g = location.hash, land = /^#?\/?$|^#\/about|^#(?!\/)(?!code=|login=)/.test(g); document.documentElement.dataset.at = /^#(code|login)=/.test(g) || land && t && !/about/.test(g) ? "app" : land ? "land" : "app"; })();
