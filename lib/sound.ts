const KEY = "bdfillion.sound";
const listeners = new Set<() => void>();
let context: AudioContext | null = null;
let muted: boolean | null = null;

export function isMuted() {
  if (muted === null) {
    try {
      muted = localStorage.getItem(KEY) === "off";
    } catch {
      muted = false;
    }
  }
  return muted;
}

export function setMuted(next: boolean) {
  muted = next;
  try {
    localStorage.setItem(KEY, next ? "off" : "on");
  } catch {}
  listeners.forEach((listener) => listener());
}

export function onMuted(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function note(
  from: number,
  to: number,
  seconds: number,
  delay = 0,
  type: OscillatorType = "square",
  volume = 0.05,
) {
  if (isMuted()) return;
  context ??= new AudioContext();
  void context.resume();
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + seconds);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds);
}

const SCALE = [262, 330, 392, 523, 659];

export const sounds = {
  press: () => note(300, 480, 0.09, 0, "square", 0.04),
  crash: () => {
    note(620, 80, 0.35, 0, "triangle", 0.14);
    note(240, 60, 0.5, 0.05, "sine", 0.12);
  },
  reject: () => note(170, 110, 0.16),
  count: (left: number) =>
    note(
      left ? 440 : 880,
      left ? 430 : 870,
      left ? 0.08 : 0.22,
      0,
      "square",
      0.04,
    ),
  tick: () => note(880, 860, 0.05, 0, "square", 0.03),
  drop: () => note(520, 130, 0.45, 0, "sine", 0.12),
  pass: (index: number) =>
    note(SCALE[index] ?? 660, SCALE[index] ?? 660, 0.12, 0, "square", 0.035),
  miss: () =>
    [0, 1].forEach((i) => note(220 - i * 50, 200 - i * 50, 0.2, i * 0.18)),
  land: (tier: number) => {
    note(110, 45, 0.35, 0, "triangle", 0.18);
    SCALE.slice(0, tier + 1).forEach((pitch, i) =>
      note(pitch, pitch, 0.18, 0.08 + i * 0.08),
    );
  },
};
