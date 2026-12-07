import { useEffect, useState } from 'react';
import { photographMatrix } from './photographProjection.js';

export default function PhotographSurface({ photograph, width, height, focused }) {
  const [requested, setRequested] = useState(false);
  const [ready, setReady] = useState(false);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!focused) { setSettled(false); return; }
    setRequested(true);
    const timer = setTimeout(() => setSettled(true), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 520);
    return () => clearTimeout(timer);
  }, [focused]);
  const style = { width: 1000, height: 2000/3, transformOrigin: '0 0', transform: `matrix3d(${photographMatrix(photograph.corners, width, height).join(',')})` };
  return <div className="world-scene__photograph-plane" aria-hidden="true">
    <img src={photograph.low} alt="" draggable="false" style={style} />
    {requested && <img className="world-scene__photograph-sharp" src={photograph.high} alt="" draggable="false" onLoad={() => setReady(true)} onError={() => setReady(false)} style={{ ...style, opacity: ready && settled && focused ? 1 : 0 }} />}
  </div>;
}
