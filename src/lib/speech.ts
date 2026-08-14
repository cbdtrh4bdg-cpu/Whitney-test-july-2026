// Thin wrapper around the browser's Web Speech (SpeechSynthesis) API.
//
// Provides an app-wide voiceover with a persisted mute preference. Everything
// degrades gracefully: on a browser (or sandboxed iframe) without working speech
// synthesis, speak() is a no-op and the on-screen key-point captions carry the
// content instead.
//
// Two real-world hurdles are handled here:
//   1. Browsers block speech until a genuine user gesture (a scroll does NOT
//      count). We hold the latest requested line as "pending" and flush it on
//      the first click / keypress / touch.
//   2. Voices load asynchronously; we cache them and refresh on `voiceschanged`.

const STORAGE_KEY = "ai-cost-infographic:muted";

type Listener = (muted: boolean) => void;
const listeners = new Set<Listener>();

let primed = false;
let pending: string | null = null;
let voices: SpeechSynthesisVoice[] = [];

function synth(): SpeechSynthesis | null {
  if (typeof window === "undefined") return null;
  return window.speechSynthesis ?? null;
}

export function isSupported(): boolean {
  return synth() !== null && typeof window.SpeechSynthesisUtterance !== "undefined";
}

export function isMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(muted));
  } catch {
    /* private mode etc. — mute still works in-session */
  }
  if (muted) {
    cancel();
    pending = null;
  }
  listeners.forEach((fn) => fn(muted));
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function refreshVoices() {
  const s = synth();
  if (s) voices = s.getVoices();
}

function pickVoice(): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  return (
    voices.find((v) => /en[-_]US/i.test(v.lang) && /Google|Samantha|Natural/i.test(v.name)) ??
    voices.find((v) => /en[-_]US/i.test(v.lang)) ??
    voices.find((v) => /^en/i.test(v.lang)) ??
    voices[0]
  );
}

export function cancel(): void {
  synth()?.cancel();
}

function reallySpeak(text: string): void {
  const s = synth();
  if (!s) return;
  s.cancel();
  // Chrome can leave synthesis in a paused state; nudge it.
  try {
    s.resume();
  } catch {
    /* ignore */
  }
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickVoice();
  if (voice) utterance.voice = voice;
  utterance.rate = 1;
  utterance.pitch = 1;
  s.speak(utterance);
}

/**
 * Request a line of narration. No-op when unsupported or muted. Before the first
 * user gesture the line is held as `pending` and spoken the moment the user
 * interacts (satisfying the browser's autoplay gate).
 */
export function speak(text: string): void {
  if (!isSupported() || isMuted() || !text) return;
  if (!primed) {
    pending = text;
    return;
  }
  reallySpeak(text);
}

// One-time setup: cache voices and arm the gesture primer.
if (isSupported()) {
  refreshVoices();
  const s = synth();
  if (s && typeof s.addEventListener === "function") {
    s.addEventListener("voiceschanged", refreshVoices);
  }
  const prime = () => {
    if (primed) return;
    primed = true;
    if (pending && !isMuted()) reallySpeak(pending);
    pending = null;
  };
  const opts = { once: true, capture: true } as const;
  window.addEventListener("pointerdown", prime, opts);
  window.addEventListener("keydown", prime, opts);
  window.addEventListener("touchstart", prime, opts);
}
