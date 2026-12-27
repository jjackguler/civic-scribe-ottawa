// Small pieces that every bench's panel is built from.
export function kit(C) {
  const { $, el, btn, t, live } = C;
  const det = (h, ...c) => { const d = el('details'); d.append(el('summary', '', h), ...c); return d; };
  const list = (items, cls = '') => { const u = el('ul', cls); u.append(...items.map(x => el('li', '', x))); return u; };
  return {
    ...C, det, list,
    grp: (h, ...c) => { const d = el('div', 'grp'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', h); d.append(el('h3', '', h), ...c); return d; },
    /** Two or more buttons of which one is down. */
    seg: (lab, opts, get, set) => { const d = el('div', 'seg'); if (lab) d.append(el('span', '', lab)); for (const [v, tx] of opts) { const b = btn(tx, () => { set(v); [...d.querySelectorAll('button')].forEach((q, i) => q.setAttribute('aria-pressed', opts[i][0] === get())); }, ''); b.setAttribute('aria-pressed', get() === v); d.append(b); } return d; },
    /** The black line that says what is happening. */
    voice(id, first) { let f = first, c = ''; return { say(g, cls = '') { f = g; c = cls; const e = $('#say'); if (e && live(id)) { e.textContent = f(); e.className = c; } }, node() { const e = el('p', c, f()); e.id = 'say'; e.setAttribute('role', 'status'); return e; } }; },
    /** The same three drawers close every bench: the idea, the lesson, the kitchen table. */
    drawers: k => [det(t('idea_h'), el('p', '', t(k + '_idea'))), det(t('te_h'), list(t(k + '_te'))), det(t('fa_h'), el('p', '', t(k + '_fa')))],
    box(id, cls = '') { const d = el('div', cls); d.id = id; return d; },
    put(id, ...kids) { const e = $('#' + id); if (!e) return null; const had = e.contains(document.activeElement) ? [...e.querySelectorAll('button,input')].indexOf(document.activeElement) : -1; e.replaceChildren(...kids); if (had >= 0) { const b = [...e.querySelectorAll('button:not([disabled]),input')]; (b[had] || b[0])?.focus({ preventScroll: true }); } return e; },
    two: (...b) => { const d = el('div', 'two'); d.append(...b); return d; },
    wide: (tx, fn, cls = 'big sun') => btn(tx, fn, cls + ' wide'),
    bars(rows) { const d = el('div', 'bars'); d.append(...rows.map(([n, v, tx, c]) => { const r = el('div'), i = el('i'), s = el('s'); s.style.width = Math.max(1, Math.min(100, v * 100)) + '%'; if (c) s.style.background = c; i.append(s); r.append(el('span', '', n), i, el('b', '', tx)); return r; })); return d; },
    wait: ms => new Promise(r => setTimeout(r, C.calm() ? Math.min(ms, 300) : ms)),
  };
}
export const rng = (s = 1) => () => ((s = (s * 48271) % 2147483647) / 2147483647);
export const pick = (a, r = Math.random) => a[r() * a.length | 0];
export const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const gauss = (r = Math.random) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
