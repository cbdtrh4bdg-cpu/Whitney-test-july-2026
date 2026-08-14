import { useEffect, useState } from "react";
import { isMuted, isSupported, setMuted, subscribe } from "../lib/speech";

/**
 * The global voiceover toggle. Reflects and controls the shared muted flag
 * (persisted to localStorage). Hidden entirely when the browser has no speech
 * synthesis — the on-screen narration text remains the fallback.
 */
export function VoiceoverControl() {
  const [muted, setMutedState] = useState(isMuted());
  const [supported] = useState(isSupported());

  useEffect(() => subscribe(setMutedState), []);

  if (!supported) return null;

  return (
    <button
      type="button"
      className="voice-toggle"
      aria-pressed={!muted}
      onClick={() => setMuted(!muted)}
      title={muted ? "Turn on narration" : "Mute narration"}
    >
      <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
      <span className="voice-toggle-label">
        {muted ? "Narration off" : "Narration on"}
      </span>
    </button>
  );
}
