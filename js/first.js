// Before anything is drawn: is this the first page or the platform itself, and in which language?
(() => {
  const root = document.documentElement, get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  // the answer of Steam comes to this page, the service checks it
  if (/[?&]openid\.mode=/.test(location.search)) { const q = new URLSearchParams(location.search), s = q.get("steam") || ""; q.delete("steam"); q.set("back", location.origin + location.pathname); q.set("state", s); root.dataset.at = "wait"; location.replace(window.NAC_API + "/api/auth/back?" + q); return; }
  const t = get("nac"), g = location.hash, land = /^#?\/?$|^#\/about|^#(?!\/)(?!code=|login=)/.test(g); root.dataset.at = /^#(code|login)=/.test(g) || land && t && !/about/.test(g) ? "app" : land ? "land" : "app";
  // Russian for the CIS (a language of the browser or the time zone), English for all others; the button .lang wins over that (lang.js)
  let l = get("nac_lang"); if (l !== "ru" && l !== "en") {
    let zone = ""; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { }
    l = (navigator.languages || [navigator.language || ""]).some(x => /^(ru|be|kk|ky|uz|tg|tk|hy|az)\b/i.test(x)) || /^W-SU$|\/(Kaliningrad|Moscow|Simferopol|Kirov|Volgograd|Astrakhan|Saratov|Ulyanovsk|Samara|Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Novokuznetsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Khandyga|Vladivostok|Ust-Nera|Magadan|Sakhalin|Srednekolymsk|Kamchatka|Anadyr|Minsk|Almaty|[QK]yzylorda|Qostanay|Aqtobe|Aqtau|Atyrau|Oral|Bishkek|Tashkent|Samarkand|Dushanbe|Yerevan|Baku|Ashgabat|Ashkhabad|Chisinau|Tiraspol)$/.test(zone) ? "ru" : "en";
  }
  // the words come before the page: written like this, the script is waited for, so nothing is seen in the wrong language
  root.lang = l; if (l === "en") document.write(`<script src="js/en.js${new URL(document.currentScript.src).search}"></script>`);
})();
