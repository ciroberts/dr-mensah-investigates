import { useEffect, useRef, useState } from 'react';

export default function FieldHud({ position, onPositionChange, onOpenOrganizer, unreadCount = 0 }) {
  const root = useRef(null);
  const gesture = useRef(null);
  const hold = useRef(null);
  const clearClick = useRef(null);
  const suppressClick = useRef(false);
  const [dragging, setDragging] = useState(false);
  useEffect(() => () => { clearTimeout(hold.current); clearTimeout(clearClick.current); }, []);
  const cancel = () => { clearTimeout(hold.current); gesture.current = null; setDragging(false); };
  const pointerDown = (event) => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    clearTimeout(clearClick.current);
    suppressClick.current = false;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, start: position, active: false };
    hold.current = setTimeout(() => {
      if (!gesture.current || !root.current) return;
      gesture.current.active = true;
      suppressClick.current = true;
      root.current.setPointerCapture(gesture.current.id);
      setDragging(true);
    }, 350);
  };
  const pointerMove = (event) => {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x, dy = event.clientY - current.y;
    if (!current.active) { if (Math.hypot(dx, dy) > 8) cancel(); return; }
    onPositionChange({ x: current.start.x + dx / window.innerWidth, y: current.start.y + dy / window.innerHeight });
  };
  const pointerUp = () => {
    cancel();
    // Click follows pointerup: keep a held gesture from opening the organiser.
    clearClick.current = setTimeout(() => { suppressClick.current = false; }, 100);
  };
  const moveByKey = (event) => {
    const direction = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[event.key];
    if (!direction) return;
    event.preventDefault();
    onPositionChange({ x: position.x + direction[0] / window.innerWidth, y: position.y + direction[1] / window.innerHeight });
  };
  return <div ref={root} className={`field-hud${dragging ? ' field-hud--dragging' : ''}`}
    style={{ left: `${position.x * 100}%`, top: `${position.y * 100}%` }} aria-label="Field controls"
    onContextMenu={(event) => event.preventDefault()} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
    onPointerCancel={() => { cancel(); suppressClick.current = false; }}
    onPointerLeave={() => { if (!gesture.current?.active) cancel(); }}
    onLostPointerCapture={cancel}
    onClickCapture={(event) => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); } }}>
    <button type="button" className="field-hud__drag-handle" aria-label="Move field controls"
      title="Hold and drag either icon to move. Arrow keys move this handle." onKeyDown={moveByKey}><span aria-hidden="true" /></button>
    <button type="button" className="field-hud__control field-hud__control--organizer"
      onClick={onOpenOrganizer} aria-label="Open field organizer" title="Open organizer · hold to move">
      <img src="/assets/organizer/organizer-icon.webp" alt="" draggable="false" />
      {unreadCount > 0 && <span className="field-hud__unread" aria-label={`${unreadCount} unseen updates`}>{unreadCount > 99 ? '99+' : unreadCount}</span>}
    </button>
    <button type="button" className="field-hud__control field-hud__control--inventory" aria-label="Inventory — coming soon" title="Inventory · hold to move">
      <span className="inventory-pouch" aria-hidden="true"><span className="inventory-pouch__flap" /><span className="inventory-pouch__stud" /></span>
    </button>
  </div>;
}
