export function validConversation(active, definition) {
  return Boolean(active && active.id === definition.id && Number.isInteger(active.run) && active.run >= 0 &&
    Object.hasOwn(definition.nodes, active.nodeId) && Array.isArray(active.transcript) &&
    active.transcript.every((line) => line && typeof line.speaker === 'string' && typeof line.text === 'string') &&
    Array.isArray(active.visitedChoices) && active.visitedChoices.every((id) => typeof id === 'string'));
}

// Pure, authored state transitions. Stable IDs survive reloads and repeated input.
export function beginConversation(progress, definition) {
  if (validConversation(progress.activeConversation, definition)) return progress;
  const completed = progress.conversations?.[definition.id]?.completedRuns;
  const run = Number.isSafeInteger(completed) && completed >= 0 ? completed : 0;
  return { ...progress, activeConversation: { id: definition.id, run,
    nodeId: run ? definition.repeatStarts[(run - 1) % definition.repeatStarts.length] : definition.start,
    transcript: [], visitedChoices: [] } };
}

export function advanceConversation(progress, definition, expectedNodeId, choiceId) {
  const active = progress.activeConversation;
  if (!validConversation(active, definition) || active.nodeId !== expectedNodeId) return progress;
  const node = definition.nodes[active.nodeId];
  if (!node || node.outcome) return progress;
  const choice = node.choices?.find((item) => item.id === choiceId && !active.visitedChoices.includes(item.id));
  if (node.choices && !choice) return progress;
  const next = choice?.next ?? node.next;
  if (!definition.nodes[next]) return progress;
  return { ...progress, activeConversation: { ...active, nodeId: next,
    visitedChoices: choice ? [...active.visitedChoices, choice.id] : active.visitedChoices,
    transcript: [...active.transcript, ...(node.text ? [{ speaker: node.speaker || definition.speaker, text: node.text, nodeId: active.nodeId }] : []),
      ...(choice ? [{ speaker: 'Investigator', text: choice.text, choiceId: choice.id }] : [])] } };
}

export function completeConversation(progress, definition, expectedNodeId) {
  const active = progress.activeConversation;
  if (!validConversation(active, definition) || active.nodeId !== expectedNodeId) return progress;
  const node = definition.nodes[active.nodeId];
  if (!node?.outcome) return progress;
  const eventId = `${definition.id}:completed:${active.run}:v1`;
  const existing = progress.conversationNotes ?? [];
  const outcome = definition.outcomes[node.outcome];
  if (!outcome) return progress;
  const note = { id: eventId, title: definition.title, outcome: node.outcome,
    summary: outcome.summary,
    transcript: [...active.transcript, { speaker: node.speaker || definition.speaker, text: node.text, nodeId: active.nodeId }] };
  return { ...progress, activeConversation: null,
    events: [...new Set([...progress.events, eventId])],
    flags: { ...progress.flags, ...outcome.flags },
    conversations: { ...progress.conversations, [definition.id]: { completedRuns: active.run + 1, lastOutcome: node.outcome } },
    conversationNotes: existing.some((item) => item.id === eventId) ? existing : [...existing, note] };
}
