// What the pages share: answers of the service that are kept for a while, and the modes.
import {api, st} from "./api.js?3f7499e9";
import {en, heard} from "./lang.js?3f7499e9";
const kept = new Map();
// need("top?page=2", again) -> {d: answer or null, e: error or null}; `again` is called when something new has come. What was seen before is shown at once and renewed after `old` seconds
export function need(path, again, old = 20) {
  let c = kept.get(path); if (!c) { if (kept.size > 60) kept.delete(kept.keys().next().value); kept.set(path, c = {d: null, e: null, at: -Infinity, busy: false}); }
  if (!c.busy && performance.now() - c.at > old * 1000) { c.busy = true; api(path).then(d => { c.d = d; c.e = null; }, e => { c.e = e; }).then(() => { c.busy = false; c.at = performance.now(); again(); }); } return c;
}
export const forget = path => { for (const k of kept.keys()) if (k.startsWith(path)) kept.delete(k); };
const PLAIN = {id: "5v5", name: heard("5 на 5"), size: 5, bomb: true, win: 13, on: true, queue: 0, maps: []};
export const modes = () => st.info?.modes?.length ? st.info.modes : [{...PLAIN, maps: st.info?.maps || []}], modesOn = () => modes().filter(m => m.on), modeOf = id => modes().find(m => m.id === id) || modesOn()[0] || PLAIN, modeName = id => id ? modes().find(m => m.id === id)?.name || (en ? id : id.replace("v", " на ")) : "";
