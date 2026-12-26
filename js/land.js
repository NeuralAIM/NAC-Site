// The first page: one flight through one round. The camera follows the scroll, every stop shows one thing that an ordinary server does not have.
import {h, kids, choice, icon, steamIcon} from "./ui.js?464d1c00";
import {login, st} from "./api.js?464d1c00";
import {file, progress} from "./files.js?464d1c00";
import {tr, en} from "./lang.js?464d1c00";
const $ = q => document.querySelector(q), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = x => (x = clamp(x)) * x * (3 - 2 * x);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, small = matchMedia("(max-width: 700px), (max-height: 500px) and (pointer: coarse)").matches || (navigator.deviceMemory || 8) <= 2;
let W = null, on = false, built = false, keys = [], loop = 0; const TALL = matchMedia("(max-width: 700px), (max-width: 1100px) and (orientation: portrait)");

export function land(show) {
  on = show; if (!show) { W?.run(false); clearInterval(loop); return; }
  if (!built) build(); enter(); measure(); scroll(); W?.run(true); clearInterval(loop); loop = setInterval(tick, 250);
}
// who has already logged in is offered to play instead
export function enter() { for (const b of document.querySelectorAll(".enter")) { b.onclick = () => st.token ? location.hash = "#/play" : login("#/play"); kids(b, st.token ? [tr("Играть")] : [steamIcon(), h("span", tr("Войти"), h("span.long", tr(" через Steam")))]); } }

const list = (e, l) => $(e).append(...l.map(([i, t]) => h("li", icon(i), h("span", tr(t)))));
function build() {
  built = true; list("#plus", [["hidden", "Туман войны"], ["shield", "Античит на компьютере не обязателен"], ["os", "Любая ОС"], ["ban", "Видно, кто был с читом"]]); list("#open", [["shield", "Без драйвера в ядре"], ["hidden", "Не видит экран, файлы и переписку"], ["os", "Весит полмегабайта, в игру не вмешивается"], ["code", "Открытый исходный код"]]);
  document.querySelectorAll("[data-jump]").forEach(a => a.onclick = e => { e.preventDefault(); glide($(a.getAttribute("href"))); });
  slider(); $("#tags").append(cross, ring); eyes(false); trust(); addEventListener("scroll", scroll, {passive: true}); addEventListener("resize", () => { measure(); scroll(); }); new ResizeObserver(() => { measure(); scroll(); }).observe($("#main"));
  // with the keyboard: a button of a stop that is not reached yet brings the page there
  $("#main").addEventListener("focusin", e => { const k = keys.find(k => k.e.contains(e.target)); if (k && k.stage && (scrollY < k.a - 4 || scrollY > k.b + 4) && e.target.matches(":focus-visible")) scrollTo({top: k.a + 2}); });
  // The files start at once, the words are painted next, and only then the picture opens: to start the graphics alone can take the browser a third of a second
  const flat = () => $("#land").classList.add("flat"), painted = new Promise(f => { requestAnimationFrame(() => setTimeout(f)); setTimeout(f, 400); }), go = async () => {
    const e = small ? "_s.bin" : ".bin"; file("a/mirage1" + e); file("a/round.bin"); file("a/asks.bin"); file("a/crew" + e, "a/mirage1" + e); file("a/mirage2" + e, "a/crew" + e); progress(x => { $("#load b").textContent = Math.floor(x * 99) + " %"; $("#load").style.setProperty("--k", x); }); $("#load").classList.add("on");
    try { const m = await import("./world.js?464d1c00"); await painted; const w = W = await m.world($("#world"), {small, still, ready: () => { $("#land").classList.add("mapped"); $("#sky").classList.add("on"); setTimeout(() => $("#land").classList.add("hint"), 3000); }, moved: labels, held: x => $("#land").classList.toggle("held", x), lost: flat}); if (!w) return flat(); W.run(on); W.cut(cutAt / 100); reel(); scroll(); } catch (e) { console.warn(e); flat(); } };
  if (navigator.connection?.saveData) flat(); else go();
}
const css = (e, n, v) => { const o = e.was ||= {}; if (o[n] !== v) { o[n] = v; e.style.setProperty(n, v); } }, say = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const glide = s => { const k = keys.find(k => k.e === s); scrollTo({top: k ? k.a + 2 : s.offsetTop, behavior: still ? "auto" : "smooth"}); };

// ---------- scroll: a stop holds the camera from a to b, between two stops it flies ----------
let SW = 1, SH = 1; function measure() {
  if (!on) return; const v = innerHeight, sky = $("#sky"); SW = sky.clientWidth; SH = sky.clientHeight; for (const e of spots.values()) e.wide = 0; keys = [...document.querySelectorAll("[data-cam]")].map(e => { const t = e.offsetTop, stage = e.classList.contains("stage"); return {e, stage, cam: e.dataset.cam, a: e.id === "hero" ? 0 : stage ? t + v * .12 : t - v * .12, b: e.id === "hero" ? 0 : stage ? t + e.offsetHeight - v * 1.12 : Math.max(t, document.documentElement.scrollHeight - v)}; });
}
const auto = {eyes: true};
function scroll() {
  if (!on || !keys.length) return; const y = scrollY, v = innerHeight; let i = keys.findIndex(k => y < k.a); if (i < 0) i = keys.length; const a = keys[Math.max(0, i - 1)], b = keys[Math.min(keys.length - 1, i)]; let k = a === b ? 0 : clamp((y - a.b) / Math.max(1, b.a - a.b)); if (still && k) W?.go((k < .5 ? a : b).cam, 0, 0); else W?.go(a.cam, clamp((y - a.a) / Math.max(1, a.b - a.a)), k);
  for (const s of keys) if (s.stage) { const o = Math.min(smooth((y - s.a + v * .34) / (v * .3)), 1 - smooth((y - s.b - v * .04) / (v * .3))); s.o = o; css(s.e, "--in", o.toFixed(3)); s.e.classList.toggle("shown", o > .5); }
  // the button of the header is orange only while the big one is not on the screen
  if (y > 40) $("#land").classList.add("went"); $("#head").classList.toggle("past", y > v * .5 && y < keys.at(-1).a - v * .4);
  // what darkens the picture under the words: one layer over the whole window, so no edge of it ever moves through the picture
  const S = {l: 0, d: 0, t: 0}, tall = TALL.matches; for (const s of keys) { const o = s.cam === "hero" ? 1 - smooth(y / (v * .55)) : s.stage ? s.o : smooth((y - s.a + v * .42) / (v * .4)); for (const k of tall ? s.stage || s.cam === "hero" ? ["d"] : ["d", "t"] : s.cam === "eye" ? ["d"] : s.cam === "plan" ? ["t"] : s.cam === "hunt" ? ["l", "d"] : ["l"]) S[k] = Math.max(S[k], o * (k === "d" && s.cam === "hunt" && !tall ? .8 : 1)); } const sky = $("#sky"); for (const k in S) css(sky, "--" + k, S[k].toFixed(3));
  const part = n => { const s = keys.find(k => k.cam === n); return clamp((y - s.a) / (s.b - s.a)); }; if (auto.eyes && !still) eyes(part("hunt") > .55);
  const r = keys.find(k => k.cam === "plan"); W?.sight(y > r.a - v * .5 && y < r.b + v * .45 ? 1 : 0);
}
function tick() {
  if (st.info?.modes && !$("#modes").firstChild) { const l = st.info.modes.filter(m => m.on).map(m => m.name || (en ? m.id : m.id.replace("v", " на "))); if (l.length) $("#modes").append(tr("Сейчас играют: ") + l.join(", ")); }
  if (!W || document.hidden) return; const t = Math.floor(W.time); say($("#clock"), `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`); const f = W.foes, [a, b] = W.alive; say($("#all"), f ? tr`чит видит ${W.all} из ${f}` : tr("раунд закончился")); say($("#few"), f ? tr`чит видит ${W.knows} из ${f}` : tr("раунд закончился")); say($("#left-t"), String(a)); say($("#left-ct"), String(b));
}

// ---------- words that stand beside people ----------
const round = $("#round"), spots = new Map(), SURE = [1, 1, 2, 1, 1, 3, 1, 1, 2, 97]; let head = null, chase = {a: 0, b: 1};
const cross = h("i.cross"), ring = h("i.kick"), WORDS = {jump: () => [tr("Подозрительный момент"), "hot"], came: () => [tr("Вышел из-за стены, сервер его прислал"), "small"], me1: () => [tr("Вы"), "small"], cheat: () => [tr("Читер"), "small"], prey: () => [tr("Ваш напарник"), "small"], you: () => [tr("Вы"), "small"], youb: () => [tr("Вы"), "small"], star: () => [tr("С читом: 97 %"), "hot"]};
function labels(near, tags, key, split) {
  const seen = new Set(), w = SW, v = SH; let aim = false, kick = false; css(round, "--split", split.toFixed(3));
  const text1 = key === "back" ? $("#back .say")?.getBoundingClientRect() : null;      // no percent under the words of the scene
  for (const t of tags) {
    if (t.id === "cross") { aim = true; css(cross, "transform", `translate(${(t.x * w).toFixed(1)}px, ${(t.y * v).toFixed(1)}px)`); continue; }
    if (t.id === "kick") { kick = true; css(ring, "transform", `translate(${(t.x * w).toFixed(1)}px, ${(t.y * v).toFixed(1)}px)`); continue; }
    if (t.id === "mark") { if (key === "eye") { const s = keys.find(k => k.cam === "eye"), x = clamp(t.x * 100 + 30 * (.5 - smooth((scrollY - s.a) / (s.b - s.a) * 1.5 - .25)), 8, 92); const d = Math.abs(x - cutAt); setCut(cutAt + (x - cutAt) * (d > 25 || d < .01 || still ? 1 : .12)); } continue; }
    const p = /^p\d$/.test(t.id) ? SURE[+t.id[1]] : -1; if (t.x < .02 || t.x > .98 || t.y < .08 || t.y > .97 || text1 && p >= 0 && t.x * w > text1.left - 40 && t.x * w < text1.right + 40 && t.y * v > text1.top - 8 && t.y * v < text1.bottom + 44) continue; seen.add(t.id); let e = spots.get(t.id); if (!e) { e = h("span"); $("#tags").append(e); spots.set(t.id, e); }
    const [text, c] = p >= 0 ? [p + (en ? "%" : " %"), p > 89 ? "sum hot" : "sum"] : WORDS[t.id](t); if (e.textContent !== text || e.className !== c) { e.textContent = text; e.className = c; e.wide = 0; } if (t.id === "hit") { const left = t.x > .7; css(e, "transform", `translate(${(t.x * w + (left ? -46 : 46)).toFixed(1)}px, ${(t.y * v).toFixed(1)}px) translate(${left ? -100 : 0}%, -50%)`); css(e, "opacity", 1); continue; } const half = (e.wide ||= e.offsetWidth) / 2 + 12; css(e, "transform", `translate(${clamp(t.x * w, half, w - half).toFixed(1)}px, ${Math.max(t.y * v, 108).toFixed(1)}px) translate(-50%, -100%)`); css(e, "opacity", 1);
  }
  hud(key); css(cross, "opacity", aim ? 1 : 0); css(ring, "opacity", kick ? 1 : 0); for (const [k, e] of spots) if (!seen.has(k)) css(e, "opacity", 0); if (head && W) css(head, "--t", clamp((W.time - chase.a) / (chase.b - chase.a)) * 100 + "%");
}

// what the game shows by itself: who is left and how long the bomb still ticks
let told = "", foes = 9; function hud(key) {
  if (!W) return; const e = $("#hud"), on = key === "hero" || key === "win", [a, b] = W.alive, s = W.bomb; e.classList.toggle("on", on); if (!on) return;
  const planted = key !== "hero", n = planted ? Math.ceil(s) : 115 - Math.floor(W.time), now = `${n}|${b}|${a}`; if (now === told) return; told = now; if (a < foes && key === "hero") e.children[2].animate?.([{transform: "scale(1.7)", color: "#fff"}, {transform: "none"}], {duration: 420, easing: "cubic-bezier(.2, .8, .3, 1)"}); foes = a; e.children[0].textContent = b; e.children[1].textContent = `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`; e.children[2].textContent = a; e.classList.toggle("late", planted && s < 20);
}

// ---------- the stops ----------
let cutAt = NaN; function setCut(x) { if (x === cutAt) return; cutAt = x; const c = $("#cmp"); c.style.setProperty("--x", x + "%"); c.dataset.l = x > 22 ? "1" : ""; c.dataset.r = x < 80 ? "1" : ""; W?.cut(x / 100); }
function slider() {
  const c = $("#cmp"); let at = null, smoke = false, fire = 0;      // the line belongs to the page: it goes over the enemy while the page is scrolled (labels)
  const shot = () => W?.shoot(at.clientX / $('#sky').clientWidth, at.clientY / $("#sky").clientHeight), end = () => clearInterval(fire);
  // near the line the hand moves it, in the smoke it shoots
  c.onpointerdown = e => { if (e.button || !smoke) return; at = e; c.setPointerCapture(e.pointerId); shot(); end(); fire = setInterval(shot, 100); };
  c.onpointermove = e => { at = e; }; c.onpointerup = c.onpointercancel = c.onlostpointercapture = end;
  const draw = () => kids($("#tools"), [h("button", {type: "button", class: "btn" + (smoke ? " light" : ""), "aria-pressed": String(smoke), onclick: () => { smoke = !smoke; W?.smoke(smoke); c.classList.toggle("fire", smoke); draw(); }}, icon("smoke"), tr(smoke ? "Убрать дым" : "Поставить дым")), smoke ? h("button.btn", {type: "button", onclick: () => W?.shoot(.5, .46, true)}, tr("Взорвать HE")) : null, smoke ? h("span.hint", tr("Стреляйте прямо в дым")) : null]); draw(); setCut(88);
}
let eyesOn = null; function eyes(x) { if (x === eyesOn) return; eyesOn = x; W?.eyes(x); kids($("#view"), [choice("Откуда смотреть", [[false, "Со стороны"], [true, "Его глазами"]], x, v => { auto.eyes = false; eyes(v); })]); }
// the speed of his aim over time: the peaks no hand makes
function reel() {
  chase = W.chase; const m = Math.max(...chase.v), d = chase.v.map((v, i) => `${i ? "L" : "M"}${((i + .5) / chase.v.length * 1000).toFixed(1)} ${(58 - 54 * (v / m) ** .8).toFixed(1)}`).join(""), T = t => (t - chase.a) / (chase.b - chase.a) * 100; head = h("i.now");
  $("#reel").append(h("span", tr("Скорость прицела")), h("div", h("svg", {viewBox: "0 0 1000 60", preserveAspectRatio: "none"}, h("path", {d})), chase.hits.map(t => h("i.jump", {style: {"--t": T(t) + "%"}})), head)); W.eyes(eyesOn);
}

function trust() { const draw = v => { W?.trust(v); kids($("#trust"), [choice("Античит на компьютере", [[false, "Без него"], [true, "С ним"]], v, draw), h("p.meter", {"data-on": v ? "1" : "0", role: "status"}, h("span", tr("Доверие")), h("i"), h("i"), h("i"), h("b", tr(v ? "выше" : "обычное")))]); }; draw(false); }
