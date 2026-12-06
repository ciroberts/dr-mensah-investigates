import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import MeaningfulAudioIndicator from '../MeaningfulAudioIndicator';
import '../../styles/dialogue.css';

export default function ConversationDialog({ definition, active, busy = false, notice = "", onPlaybackChange, onAdvance, onComplete }) {
  const dialog = useRef(null);
  const focusTarget = useRef(null);
  const audio = useRef(null);
  const [connected, setConnected] = useState(!definition.connectionDelayMs || ![definition.start, ...definition.repeatStarts].includes(active.nodeId));
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [needsPlay, setNeedsPlay] = useState(false);
  const reportPlayback = useCallback((value) => { setPlaying(value); onPlaybackChange?.(value); }, [onPlaybackChange]);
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
    setNeedsPlay(false);
    if (!connected || !node.audio || muted) { reportPlayback(false); return; }
    const sound = new Audio(node.audio);
    sound.preload = 'auto';
    sound.volume = .85;
    audio.current = sound;
    const stopped = () => { if (audio.current === sound) reportPlayback(false); };
    sound.onplaying = () => { if (audio.current === sound) { setNeedsPlay(false); reportPlayback(true); } };
    sound.onended = stopped;
    sound.onpause = stopped;
    sound.onwaiting = stopped;
    sound.onerror = stopped;
    sound.play().catch(() => { if (audio.current === sound) { reportPlayback(false); setNeedsPlay(true); } });
    return () => {
      sound.onplaying = sound.onended = sound.onpause = sound.onwaiting = sound.onerror = null;
      sound.pause();
      audio.current = null;
      reportPlayback(false);
    };
  }, [node.audio, active.nodeId, muted, connected, reportPlayback]);
  const replay = () => {
    const sound = audio.current;
    if (!sound || muted) return;
    sound.currentTime = 0;
    sound.play().catch(() => { reportPlayback(false); setNeedsPlay(true); });
  };
  const proceed = (choice) => { audio.current?.pause(); reportPlayback(false); onAdvance(active.nodeId, choice); };
  const previousLine = active.transcript.findLast((line) => line.speaker !== "Investigator")?.text;
  const choices = node.choices?.filter((choice) => !active.visitedChoices.includes(choice.id));
  return <dialog ref={dialog} className="conversation-dialog" aria-label={definition.title}
    onCancel={(event) => event.preventDefault()}>
    <section className="conversation-card" aria-labelledby="conversation-title">
      <header><span>{definition.channel || "Conversation"}</span><h2 id="conversation-title">{connected ? node.speaker || definition.speaker : definition.channel || "Conversation"}</h2>
        {connected && node.audio && <MeaningfulAudioIndicator active={playing} inline />}
        {connected && node.audio && <button type="button" disabled={muted} onClick={replay}>{needsPlay ? 'Play voice' : 'Replay voice'}</button>}
        {connected && node.audio && <button type="button" onClick={() => setMuted(!muted)} aria-pressed={muted}>{muted ? 'Unmute voice' : 'Mute voice'}</button>}
      </header>
      <div className="conversation-line" aria-live="polite" aria-atomic="true">{connected ? node.text || previousLine || 'Your response' : 'Calling Scandbury Residence…'}</div>
      {notice && <p role="alert">{notice}</p>}

      <div className="conversation-choices" role="group" aria-label="Your response">
        {!connected ? null : choices ? choices.map((choice, index) => <button ref={index === 0 ? focusTarget : undefined} key={choice.id} type="button" onClick={() => proceed(choice.id)}><span aria-hidden="true">{index + 1}</span>{choice.text}</button>) :
          <button ref={focusTarget} type="button" disabled={busy} onClick={() => { audio.current?.pause(); reportPlayback(false); if (node.outcome) onComplete(active.nodeId); else proceed(); }}>{busy ? 'Please wait…' : node.outcome ? 'End conversation' : 'Continue'}</button>}
      </div>
    </section>
  </dialog>;
}
