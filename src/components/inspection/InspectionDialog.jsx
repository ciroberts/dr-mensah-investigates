import { useLayoutEffect, useRef, useState } from "react";
import "../../styles/item-inspection.css";

export const INSPECTION_DURATION_MS = 340;

// Standard examination for readable documents and authored detail photographs.
// Reverse the SAME animation objects on dismissal, including mid-entry.
export default function InspectionDialog({ title, closeLabel, motion = true, onCloseStart, onClose, children }) {
  const dialog = useRef(null);
  const content = useRef(null);
  const toolbar = useRef(null);
  const end = useRef(null);
  const animations = useRef([]);
  const closing = useRef(false);
  const alive = useRef(false);
  const [phase, setPhase] = useState("opening");

  useLayoutEffect(() => {
    alive.current = true;
    let active = true;
    const previous = document.activeElement;
    const restoreFocus = previous?.matches(":focus-visible");
    const node = dialog.current;
    const overflow = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = "hidden";
    if (motion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const options = { duration: INSPECTION_DURATION_MS, easing: "cubic-bezier(.3, .05, .25, 1)", fill: "both" };
      animations.current = [
        node.animate([{ opacity: 0 }, { opacity: 1 }], options),
        content.current.animate([
          { transform: "translateY(12px) scale(.84)", filter: "blur(8px)" },
          { transform: "translateY(0) scale(1)", filter: "blur(0)" },
        ], options),
        ...[toolbar.current, end.current].map((element) => element.animate([
          { opacity: 0, offset: 0 }, { opacity: 0, offset: .65 }, { opacity: 1, offset: 1 },
        ], { ...options, easing: "linear" })),
      ];
      Promise.all(animations.current.map((animation) => animation.finished.catch(() => {}))).then(() => {
        if (active && !closing.current) setPhase("open");
      });
    } else {
      animations.current = [];
      setPhase("open");
    }
    return () => {
      active = false;
      alive.current = false;
      animations.current.forEach((animation) => animation.cancel());
      animations.current = [];
      node.close();
      document.body.style.overflow = overflow;
      if (restoreFocus && previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [motion]);

  const requestClose = async () => {
    if (closing.current) return;
    closing.current = true;
    setPhase("closing");
    onCloseStart?.();
    const active = animations.current;
    active.forEach((animation) => animation.reverse());
    await Promise.all(active.map((animation) => animation.finished.catch(() => {})));
    if (alive.current) onClose();
  };

  return <dialog ref={dialog} className="item-inspection" aria-label={title} data-phase={phase}
    onCancel={(event) => { event.preventDefault(); requestClose(); }}>
    <div ref={toolbar} className="item-inspection__toolbar"><span>{title}</span><button type="button" onClick={requestClose} disabled={phase === "closing"} autoFocus>{closeLabel}</button></div>
    <div ref={content} className="item-inspection__content">{children}</div>
    <div ref={end} className="item-inspection__end"><button type="button" onClick={requestClose} disabled={phase === "closing"}>{closeLabel}</button></div>
  </dialog>;
}
