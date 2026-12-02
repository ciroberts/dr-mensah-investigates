import { useEffect, useRef, useState } from "react";
import { actionDotKind, actionDotPersistent, actionDotVisible, withinActionRadius } from "../interaction/actionDots";

export default function SceneMarker({ marker, discovered, onDiscover, onActivate }) {
  const markerRef = useRef(null);
  const [nearby, setNearby] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const kind = actionDotKind(marker);
  const persistent = actionDotPersistent(kind, discovered);

  useEffect(() => {
    if (persistent) return;
    const checkPointer = (event) => {
      const rect = markerRef.current?.getBoundingClientRect();
      if (!rect) return;
      setKeyboardFocused(false);
      setNearby(withinActionRadius({ x: event.clientX, y: event.clientY },
        { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, marker.radius));
    };
    const keyboardInput = (event) => { if (event.key === "Tab") setNearby(false); };
    const clear = () => { setNearby(false); setKeyboardFocused(false); };
    const leave = (event) => { if (!event.relatedTarget) clear(); };
    window.addEventListener("pointermove", checkPointer, { passive: true });
    window.addEventListener("pointerdown", checkPointer, { passive: true });
    window.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("blur", clear);
    window.addEventListener("keydown", keyboardInput);
    return () => {
      window.removeEventListener("pointermove", checkPointer);
      window.removeEventListener("pointerdown", checkPointer);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", clear);
      window.removeEventListener("keydown", keyboardInput);
    };
  }, [persistent, marker.id, marker.radius]);

  const visible = actionDotVisible(kind, nearby, keyboardFocused, discovered);
  const handleClick = (event) => {
    const keyboardActivation = event.detail === 0 && event.currentTarget === document.activeElement;
    if (!visible && !keyboardActivation) return;
    if (kind !== "persistent" && !discovered) onDiscover?.(marker.id);
    onActivate?.(marker);
  };

  return <div ref={markerRef} data-action-dot={kind} data-action-dot-state={persistent ? "persistent" : "proximity"}
    className={`scene-marker-anchor${visible ? " scene-marker-anchor--visible" : ""}`}
    style={{ left: `${marker.x}%`, top: `${marker.y}%` }}>
    <button type="button" className="scene-marker" aria-label={marker.label}
      onFocus={(event) => {
        const keyboard = event.currentTarget.matches(":focus-visible");
        if (keyboard) setNearby(false);
        setKeyboardFocused(keyboard);
      }}
      onBlur={() => setKeyboardFocused(false)}
      onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { setNearby(false); setKeyboardFocused(true); } }}
      onClick={handleClick}>
      <span className="scene-marker__pulse" aria-hidden="true" />
      <span className="scene-marker__dot" aria-hidden="true" />
      <span className="scene-marker__label">{marker.label}</span>
    </button>
  </div>;
}
