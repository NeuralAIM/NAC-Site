// The bar of the page: a thin line at the right edge instead of the one of the system. Touch screens keep their own.
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const root = document.documentElement, bar = document.createElement("div"), grip = document.createElement("i"); bar.id = "bar"; bar.setAttribute("aria-hidden", "true"); bar.append(grip); document.body.append(bar); root.classList.add("own-bar"); let from = null, raf = 0;
  const all = () => root.scrollHeight - innerHeight, high = () => Math.max(44, bar.clientHeight * innerHeight / root.scrollHeight), room = () => bar.clientHeight - high();
  const show = () => { raf = 0; const a = all(); bar.hidden = a < 2; if (a < 2) return; grip.style.height = high() + "px"; grip.style.transform = `translateY(${room() * Math.min(1, scrollY / a)}px)`; }, soon = () => { raf ||= requestAnimationFrame(show); };
  addEventListener("scroll", soon, {passive: true}); addEventListener("resize", soon); new ResizeObserver(soon).observe(document.body);
  const go = e => scrollTo({top: (e.clientY - bar.getBoundingClientRect().top - from) / room() * all(), behavior: "instant"}), end = () => { from = null; bar.classList.remove("held"); };
  bar.addEventListener("pointerdown", e => { if (e.button) return; e.preventDefault(); const t = grip.getBoundingClientRect(), on = e.clientY >= t.top && e.clientY <= t.bottom; from = on ? e.clientY - t.top : t.height / 2; bar.setPointerCapture(e.pointerId); bar.classList.add("held"); if (!on) go(e); });
  bar.addEventListener("pointermove", e => { if (from !== null) go(e); }); bar.addEventListener("pointerup", end); bar.addEventListener("pointercancel", end); show();
}
