import { useEffect, useRef } from 'react';

// One audio instance survives view/inspection/dialogue changes. It is independent
// of all visual motion plates and only pauses when leaving the exterior context.
export default function ExteriorAmbience({ active, voicePlaying = false }) {
  const audio = useRef(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  const ramp = useRef(null);
  useEffect(() => {
    const sound = new Audio('/assets/audio/ambience/exterior-birds-distant-traffic.mp3');
    sound.loop = true;
    sound.preload = 'auto';
    sound.volume = 0;
    audio.current = sound;
    let failed = false;
    sound.onerror = () => { failed = true; };
    const start = () => {
      if (!activeRef.current || document.hidden || failed) return;
      if (sound.paused) sound.play().catch(() => {}); // Retry on a real user gesture if autoplay was denied.
    };
    const visibility = () => { if (document.hidden) sound.pause(); else start(); };
    window.addEventListener('pointerdown', start, { passive: true });
    window.addEventListener('keydown', start);
    document.addEventListener('visibilitychange', visibility);
    start();
    return () => {
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
      document.removeEventListener('visibilitychange', visibility);
      sound.onerror = null;
      sound.pause();
      sound.removeAttribute('src');
      sound.load();
      audio.current = null;
      cancelAnimationFrame(ramp.current);
    };
  }, []);
  useEffect(() => {
    const sound = audio.current;
    if (!sound) return;
    cancelAnimationFrame(ramp.current);
    if (!active) { sound.pause(); return; }
    if (!document.hidden && sound.paused) sound.play().catch(() => {});
    const initial = sound.volume;
    const target = voicePlaying ? .32 : .7;
    const start = performance.now();
    const duration = voicePlaying ? 200 : 400;
    const update = (now) => {
      const ratio = Math.max(0, Math.min(1, (now - start) / duration));
      sound.volume = initial + (target - initial) * ratio;
      if (ratio < 1) ramp.current = requestAnimationFrame(update);
    };
    ramp.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(ramp.current);
  }, [active, voicePlaying]);
  return null;
}
