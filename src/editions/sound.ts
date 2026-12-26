/**
 * The paper's sounds, made on the spot from noise and a few tones: no files, no download.
 * Nothing sounds until the reader does something, and one switch turns all of it off for good.
 */
const KEY = "aib-sound-v1";
let ac: AudioContext | null = null, noise: AudioBuffer | null = null;

export const soundOn = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
export const setSound = (on: boolean) => { try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* lasts for this page */ } if (!on) stopAll(); };

function ctx(): AudioContext | null {
  if (!soundOn()) return null;
  try {
    const A = globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!A) return null;
    ac ??= new A();
    if (ac.state === "suspended") void ac.resume();
    if (!noise) {
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return ac;
  } catch { return null; }
}

/** A short burst of filtered noise. */
function puff(a: AudioContext, t: number, freq: number, q: number, len: number, vol: number, type: BiquadFilterType = "bandpass") {
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(a.destination); s.start(t, Math.random()); s.stop(t + len + 0.02);
}
function tone(a: AudioContext, t: number, from: number, to: number, len: number, vol: number, type: OscillatorType = "sine") {
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.04, len / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + 0.02);
}

export type Hit = "on" | "off" | "pick" | "drop" | "note" | "tick" | "hum" | "knock" | "creak";
export function hit(name: Hit): void {
  const a = ctx();
  if (!a) return;
  const t = a.currentTime + 0.005;
  if (name === "off" || name === "on") { // the two clicks of a pull switch
    puff(a, t, name === "on" ? 3400 : 2600, 2.2, 0.018, 0.5); tone(a, t, name === "on" ? 1500 : 1000, 500, 0.03, 0.12, "triangle");
    puff(a, t + 0.075, name === "on" ? 4200 : 1900, 2.2, 0.026, 0.42); tone(a, t + 0.075, name === "on" ? 2000 : 760, 380, 0.05, 0.12, "triangle");
  } else if (name === "tick") puff(a, t, 5200, 5, 0.012, 0.1);
  else if (name === "pick") { puff(a, t, 2200, 1.4, 0.03, 0.22); tone(a, t, 520, 780, 0.05, 0.05, "triangle"); }
  else if (name === "drop") { puff(a, t, 900, 1.2, 0.05, 0.25); puff(a, t + 0.06, 1300, 1.4, 0.03, 0.12); }
  else if (name === "note") { puff(a, t, 1500, 0.7, 0.16, 0.12, "highpass"); }
  else if (name === "hum") { tone(a, t, 150, 142, 0.2, 0.16, "triangle"); tone(a, t, 300, 284, 0.2, 0.05); tone(a, t + 0.24, 176, 198, 0.3, 0.18, "triangle"); tone(a, t + 0.24, 352, 396, 0.3, 0.05); }
  else if (name === "knock") for (const d of [0, 0.15, 0.3]) { tone(a, t + d, 190, 88, 0.09, 0.34); puff(a, t + d, 700, 1.1, 0.035, 0.3); }
  else if (name === "creak") tone(a, t, 240, 520, 0.5, 0.04, "sawtooth");
}

/** A pen on paper: starts silent, gets louder with speed. */
export type Rub = { move: (pixelsPerMs: number) => void; stop: () => void };
const live = new Set<Rub>();
export function rub(kind: "mark" | "pen" | "rub"): Rub {
  const a = ctx();
  if (!a) return { move() {}, stop() {} };
  const s = a.createBufferSource(), f = a.createBiquadFilter(), f2 = a.createBiquadFilter(), g = a.createGain();
  s.buffer = noise; s.loop = true;
  // felt: a dull hiss with a squeak in it. nib: thin and dry. rubber: low.
  f.type = "bandpass"; f.frequency.value = kind === "mark" ? 1700 : kind === "pen" ? 4600 : 620; f.Q.value = kind === "mark" ? 1.1 : kind === "pen" ? 0.9 : 0.8;
  f2.type = "peaking"; f2.frequency.value = kind === "mark" ? 2900 : 3300; f2.Q.value = 9; f2.gain.value = kind === "mark" ? 15 : kind === "pen" ? 5 : 0;
  g.gain.value = 0;
  s.connect(f).connect(f2).connect(g).connect(a.destination); s.start(0, Math.random());
  const top = kind === "mark" ? 0.16 : kind === "pen" ? 0.12 : 0.3;
  let idle = 0 as unknown as ReturnType<typeof setTimeout>;
  const r: Rub = {
    move(v) {
      const n = Math.min(1, v / 1.6);
      g.gain.setTargetAtTime(top * n, a.currentTime, 0.02);
      f2.frequency.setTargetAtTime((kind === "mark" ? 2500 : 3000) + n * 900 + Math.random() * 260, a.currentTime, 0.03);
      clearTimeout(idle);
      idle = setTimeout(() => g.gain.setTargetAtTime(0, a.currentTime, 0.04), 60);
    },
    stop() { clearTimeout(idle); live.delete(r); g.gain.setTargetAtTime(0, a.currentTime, 0.03); try { s.stop(a.currentTime + 0.2); } catch { /* already stopped */ } },
  };
  live.add(r);
  return r;
}
function stopAll() { [...live].forEach(r => r.stop()); }
