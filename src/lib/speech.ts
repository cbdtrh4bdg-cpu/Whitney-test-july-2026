// Thin wrapper around the browser's Web Speech (SpeechSynthesis) API.
//
// Provides an app-wide voiceover with a persisted mute preference. Every guard
// degrades gracefully: on a browser without speech synthesis, isSupported()
// returns false and speak() is a no-op, so the on-screen narration line remains
// the fallback.

const STORAGE_KEY = "ai-cost-infographic:muted";

type Listener = (muted: boolean) => void;

const listeners = new Set<Listener>();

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
    // localStorage can be absent or throw on access in sandboxed contexts.
    return false;
  }
}

export function setMuted(muted: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(muted));
  } catch {
    // Ignore storage failures (private mode, etc.) — mute still works in-session.
  }
  if (muted) cancel();
  listeners.forEach((fn) => fn(muted));
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Pick a pleasant English voice if one is available. */
function pickVoice(s: SpeechSynthesis): SpeechSynthesisVoice | null {
  const voices = s.getVoices();
  if (!voices.length) return null;
  const preferred =
    voices.find((v) => /en[-_]US/i.test(v.lang) && /Google|Samantha|Natural/i.test(v.name)) ??
    voices.find((v) => /en[-_]US/i.test(v.lang)) ??
    voices.find((v) => /^en/i.test(v.lang));
  return preferred ?? voices[0];
}

/** Cancel any in-progress narration. */
export function cancel(): void {
  synth()?.cancel();
}

/**
 * Speak a line of narration. No-op when unsupported or muted. Any currently
 * playing line is cancelled first so sections don't talk over each other.
 */
export function speak(text: string): void {
  const s = synth();
  if (!s || isMuted() || !text) return;
  s.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(s);
  if (voice) utterance.voice = voice;
  utterance.rate = 1;
  utterance.pitch = 1;
  s.speak(utterance);
}
