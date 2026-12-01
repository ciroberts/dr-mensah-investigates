import { useEffect, useRef, useState } from "react";
import { actionDotKind, actionDotVisible, withinActionRadius } from "../interaction/actionDots";

export default function SceneMarker({ marker, discovered, onDiscover, onActivate }) {
  const markerRef = useRef(null);
  const [nearby, setNearby] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const kind = actionDotKind(marker);

  useEffect(() => {
    if (kind !== "proximity") return;
    const checkPointer = (event) => {
      const rect = markerRef.current?.getBoundingClientRect();
      if (!rect) return;
      setKeyboardFocused(false);
      setNearby(withinActionRadius({ x: event.clientX, y: event.clientY },
        { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, marker.radius));
    };
    const clear = () => { setNearby(false); setKeyboardFocused(false); };
    const leave = (event) => { if (!event.relatedTarget) clear(); };
    window.addEventListener("pointermove", checkPointer, { passive: true });
    window.addEventListener("pointerdown", checkPointer, { passive: true });
    window.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("pointermove", checkPointer);
      window.removeEventListener("pointerdown", checkPointer);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", clear);
    };
  }, [kind, marker.id, marker.radius]);

  const visible = actionDotVisible(kind, nearby, keyboardFocused);
  const handleClick = (event) => {
    const keyboardActivation = event.detail === 0 && event.currentTarget === document.activeElement;
    if (!visible && !keyboardActivation) return;
    if (kind === "proximity" && !discovered) onDiscover?.(marker.id);
    onActivate?.(marker);
  };

  return <div ref={markerRef} data-action-dot={kind}
    className={`scene-marker-anchor${visible ? " scene-marker-anchor--visible" : ""}`}
    style={{ left: `${marker.x}%`, top: `${marker.y}%` }}>
    <button type="button" className="scene-marker" aria-label={marker.label}
      onFocus={(event) => setKeyboardFocused(event.currentTarget.matches(":focus-visible"))}
      onBlur={() => setKeyboardFocused(false)}
      onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setKeyboardFocused(true); }}
      onClick={handleClick}>
      <span className="scene-marker__pulse" aria-hidden="true" />
      <span className="scene-marker__dot" aria-hidden="true" />
      <span className="scene-marker__label">{marker.label}</span>
    </button>
  </div>;
}
