# Intercom dialogue authoring

`src/cases/001-Scandbury/intercomDialogue.js` defines the first exchange. It is an initial authored script for tuning, not a new source of historical case facts. The player is an investigator with Mensah Investigations, never Dr Mensah. The speaker is an unnamed butler. The selected working ending grants entry after the closing line is acknowledged; polite deferral is also a complete exchange.

`ConversationDialog` supplies the reusable bottom-of-screen dialogue card, native modal focus containment, default-visible subtitles, text choices, optional recorded NPC voice and mute control. The case supplies its `channel`, `speaker`, `connectionDelayMs`, node text/choices and outcome summaries/flags. Future cases can supply another definition without changing the surface. Every node must have either `next`, selectable `choices`, or an authored `outcome`; choice IDs must be stable and unique within a definition. Used topic choices are omitted for the current exchange. A player may end through an authored farewell; Escape, backdrop clicks, scene movement, inspections, organiser and map travel cannot abandon an active exchange. No browser-close protection is attempted; reload restores its saved node and transcript.

`conversationProgress.js` owns pure transitions. The expected node ID rejects stale/double input. Active run/node/transcript/choice IDs live in the existing local autosave. Completion records a stable event (`definition ID:completed:run:v1`), an ordered immutable conversation note, completion count and authored flags. Notes appear in Pear Files, separately from the original intake record. They are not recorded partway through a conversation. Repeated calls use different opening lines and append separate notes rather than resetting investigation progress or repeating the identical first greeting.

The buzzer is `public/assets/audio/intercom/call-buzzer.wav`: a procedural, low-pass electronic cue, mono 44.1kHz/16-bit/0.72s. Reproduce it with `python scripts/generate_intercom_buzzer.py`. It plays from the button gesture, followed by a short connection pause. Audio failure never blocks the dialogue.

## Voice recording handoff

No generated/recorded butler voice is included yet. The working conversation is subtitled. Add an approved MP3/WAV path as `audio` on each NPC node; the existing renderer plays it after connection, stops it on advancing/dismissal, exposes mute and leaves subtitles visible even if playback fails. No missing-file URL is shipped, and no device speech voice is enabled automatically. Player replies remain text choices.

Use a calm, courteous adult British butler delivery, restrained and slightly muffled as heard through an intercom. Do not add a name, biography or ad-libbed case details. Record these as separate files so branching remains authored:

| Node/file stem | Exact line |
| --- | --- |
| greeting | Good day. Scandbury Residence. How may I assist you? |
| returning | Scandbury Residence. Yes, how may I help you? |
| returning-again | Yes? Is there something further I can help you with? |
| contact | Thank you. Please tell me the purpose of your visit. |
| acknowledgement | I understand. Thank you for introducing yourself. |
| guidance | I can assist you with access. Any further enquiries are best discussed in person. |
| permission | Very well. Please come through. I’ll release the entrance gate for you. |
| farewell | Of course. Good day. |

## Gate outcome

The entry flag is committed only on explicit completion. A fade through black (220ms out, 300ms black hold, 320ms in; reduced-motion alternative) returns from the close-up to the existing authored `front-open` plate. Its persistent entry dot leads to the existing inside-gate scene and Central Palm route. Permission is retained on subsequent calls, left/right turns, map arrivals and reload. The old open-gate artwork differs from the newer closed-gate/perspective set; matching artwork remains a separate visual pass. Background environmental audio is not restarted by this dialogue flow.
