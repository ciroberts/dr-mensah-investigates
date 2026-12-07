import { useEffect, useRef, useState } from 'react';
import FirmMark from '../components/branding/FirmMark';
import brief from '../cases/001-Scandbury/brief.js';
import '../styles/episode-opening.css';

export default function EpisodeOpening({ onBegin }) {
  const [phase, setPhase] = useState('logo');
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const timers = useRef([]);
  const impact = useRef(null);
  const starting = useRef(false);
  const begin = useRef(null);
  useEffect(() => {
    const sound = new Audio('/assets/audio/intro/case-title-thud.wav');
    sound.preload = 'auto'; sound.volume = .5; impact.current = sound;
    timers.current = [
      setTimeout(() => setPhase('desk'), reduced ? 400 : 2200),
      setTimeout(() => { setPhase('title'); sound.play().catch(() => {}); }, reduced ? 900 : 3600),
      setTimeout(() => setPhase('ready'), reduced ? 1100 : 4100),
    ];
    return () => { timers.current.forEach(clearTimeout); sound.pause(); impact.current = null; };
  }, [reduced]);
  useEffect(() => { if (phase === 'ready') begin.current?.focus({ preventScroll: true }); }, [phase]);
  const skip = () => {
    timers.current.forEach(clearTimeout);
    impact.current?.play().catch(() => {});
    setPhase('ready');
  };
  const start = () => {
    if (starting.current) return;
    starting.current = true;
    timers.current.forEach(clearTimeout);
    setPhase('leaving');
    timers.current.push(setTimeout(onBegin, reduced ? 0 : 180));
  };
  const titleVisible = ['title', 'ready'].includes(phase);
  return <section className={`episode-intro episode-intro--${phase}`} role="dialog" aria-modal="true" aria-label="Case opening">
    <div className="episode-black" aria-hidden="true" />
    <div className="episode-brand" aria-hidden={phase !== 'logo'}><FirmMark /><p>MENSAH INVESTIGATIONS</p></div>
    <div className={`episode-title-card${titleVisible ? ' episode-title-card--visible' : ''}`}>
      <h1>{brief.title}</h1>
      {phase === 'ready' && <button ref={begin} type="button" onClick={start}>Begin Investigation</button>}
    </div>
    {!['ready', 'leaving'].includes(phase) && <button type="button" className="episode-skip" onClick={skip}>Skip opening</button>}
  </section>;
}
