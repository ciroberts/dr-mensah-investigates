import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '../../styles/dialogue.css';

export default function ConversationDialog({ definition, active, busy = false, notice = "", onAdvance, onComplete }) {
  const dialog = useRef(null);
  const focusTarget = useRef(null);
  const audio = useRef(null);
  const [connected, setConnected] = useState(!definition.connectionDelayMs || ![definition.start, ...definition.repeatStarts].includes(active.nodeId));
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const node = definition.nodes[active.nodeId];
  useLayoutEffect(() => {
    const previous = document.activeElement;
    const element = dialog.current;
    element.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { element.close(); document.body.style.overflow = overflow; if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  useEffect(() => { if (connected) return; const timer = setTimeout(() => setConnected(true), definition.connectionDelayMs); return () => clearTimeout(timer); }, [connected, definition.connectionDelayMs]);
  useEffect(() => { focusTarget.current?.focus({ preventScroll: true }); }, [active.nodeId, connected]);
  useEffect(() => {
    if (!connected || !node.audio || muted) return;
    const sound = new Audio(node.audio);
    audio.current = sound;
    sound.onended = () => setPlaying(false);
    sound.onerror = () => setPlaying(false);
    sound.play().then(() => { if (audio.current === sound) setPlaying(true); }).catch(() => setPlaying(false));
    return () => { sound.pause(); sound.onended = null; sound.onerror = null; audio.current = null; setPlaying(false); };
  }, [node.audio, active.nodeId, muted, connected]);
  const proceed = (choice) => { audio.current?.pause(); setPlaying(false); onAdvance(active.nodeId, choice); };
  const previousLine = active.transcript.findLast((line) => line.speaker !== "Investigator")?.text;
  const choices = node.choices?.filter((choice) => !active.visitedChoices.includes(choice.id));
  return <dialog ref={dialog} className="conversation-dialog" aria-label={definition.title}
    onCancel={(event) => event.preventDefault()}>
    <section className="conversation-card" aria-labelledby="conversation-title">
      <header><span>{definition.channel || "Conversation"}</span><h2 id="conversation-title">{connected ? node.speaker || definition.speaker : definition.channel || "Conversation"}</h2>
        {connected && node.audio && <button type="button" onClick={() => setMuted(!muted)} aria-pressed={muted}>{muted ? 'Unmute voice' : 'Mute voice'}</button>}
      </header>
      <div className="conversation-line" aria-live="polite" aria-atomic="true">{connected ? node.text || previousLine || 'Your response' : 'Calling Scandbury Residence…'}</div>
      {notice && <p role="alert">{notice}</p>}
      {playing && <small className="conversation-speaking">Speaking…</small>}
      <div className="conversation-choices" role="group" aria-label="Your response">
        {!connected ? null : choices ? choices.map((choice, index) => <button ref={index === 0 ? focusTarget : undefined} key={choice.id} type="button" onClick={() => proceed(choice.id)}><span aria-hidden="true">{index + 1}</span>{choice.text}</button>) :
          <button ref={focusTarget} type="button" disabled={busy} onClick={() => node.outcome ? onComplete(active.nodeId) : proceed()}>{busy ? 'Please wait…' : node.outcome ? 'End conversation' : 'Continue'}</button>}
      </div>
    </section>
  </dialog>;
}
