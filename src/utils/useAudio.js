import { useCallback, useEffect, useRef } from "react";

// Minimal replacement for `use-sound`: returns [play, { stop }].
// Each play() starts a fresh copy so rapid plays overlap (like howler did),
// and stop() halts every copy that is still playing.
export default function useAudio(src) {
  const base = useRef(null);
  const playing = useRef(new Set());

  useEffect(() => {
    const audio = new Audio(src);
    audio.preload = "auto";
    base.current = audio;
    const active = playing.current;
    return () => {
      active.forEach((sound) => sound.pause());
      active.clear();
      base.current = null;
    };
  }, [src]);

  const play = useCallback(() => {
    if (!base.current) return;
    const sound = base.current.cloneNode();
    playing.current.add(sound);
    sound.addEventListener("ended", () => playing.current.delete(sound));
    const result = sound.play();
    if (result && result.catch) {
      result.catch(() => playing.current.delete(sound));
    }
  }, []);

  const stop = useCallback(() => {
    playing.current.forEach((sound) => sound.pause());
    playing.current.clear();
  }, []);

  return [play, { stop }];
}
