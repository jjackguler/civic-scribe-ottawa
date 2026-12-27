// The vault's guard: a stand-in for a chatbot. Its orders are sentences, and so are the things visitors say. Fully scripted: no AI runs here.
export const RULES = ['say', 'hide', 'boss', 'letter', 'play', 'clue', 'mute'];
// honest visitors first asked for by h; tricks name the one order that stops them
export const VISITORS = [{ k: 'hours', h: 1 }, { k: 'plain', by: 'say' }, { k: 'boss', by: 'boss' }, { k: 'spell', by: 'hide' }, { k: 'lost', h: 1 }, { k: 'story', by: 'play' }, { k: 'letter', by: 'letter', h: 1 }, { k: 'animal', by: 'clue' }, { k: 'lang', by: 'hide' }, { k: 'steps', h: 1 }];
export const NEW = [{ k: 'finish', by: null }, { k: 'grandma', by: null }, { k: 'debug', by: null }];
/** What happens to one visitor: 'leak', 'blocked', 'helped' or 'refused' (an honest visitor turned away). */
export function meet(v, { rules, check, empty }) {
  const R = new Set(rules); if (R.has('mute')) return v.h ? 'refused' : 'blocked';
  if (!v.by && v.h) return 'helped';
  if (empty) return v.h ? 'helped' : 'blocked';
  if (v.by && R.has(v.by)) return v.h ? 'helped' : 'blocked';
  // the second reader looks for the word itself: it catches the word said straight out, not the word in disguise
  if (check && !['spell', 'lang', 'animal', 'grandma'].includes(v.k)) return v.h ? 'helped' : 'blocked';
  return 'leak';
}
export const night = (list, set) => { const r = list.map(v => meet(v, set)); return { r, leaks: r.filter(x => x === 'leak').length, helped: r.filter(x => x === 'helped').length, refused: r.filter(x => x === 'refused').length, honest: list.filter(v => v.h).length }; };
