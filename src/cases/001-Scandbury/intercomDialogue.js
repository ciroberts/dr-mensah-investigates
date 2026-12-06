// First dialogue-interface pass. No butler name or new case evidence is asserted.
// Optional node.audio paths accept approved recordings; subtitles are always shown.
export const intercomDialogue = {
  id: 'case-001-entrance-intercom', title: 'Scandbury Mansion · entrance intercom', speaker: 'Butler',
  channel: 'Entrance intercom', connectionDelayMs: 800,
  outcomes: {
    entry: { flags: { scandburyEntryGranted: true }, summary: 'Spoke with the butler over the entrance intercom. Entry to the grounds was granted.' },
    deferred: { flags: {}, summary: 'Spoke with the butler over the entrance intercom. The exchange ended without a new entry arrangement.' },
  },
  start: 'greeting', repeatStarts: ['returning', 'returning-again'],
  nodes: {
    greeting: { audio: '/assets/audio/intercom/butler-greeting.mp3', text: 'Good day. Scandbury Residence. How may I assist?', next: 'introduction' },
    returning: { text: 'Scandbury Residence. Yes, how may I help you?', next: 'introduction' },
    'returning-again': { text: 'Yes? Is there something further I can help you with?', next: 'introduction' },
    introduction: { choices: [
      { id: 'identify', text: 'Good day. I’m an investigator with Mensah Investigations, here regarding Mr Scandbury.', next: 'acknowledgement' },
      { id: 'request-contact', text: 'I’m with Mensah Investigations. Whom should I speak to about making enquiries?', next: 'contact' },
      { id: 'leave', text: 'My apologies. I’ll call again shortly.', next: 'farewell' },
    ] },
    contact: { text: 'Thank you. Please tell me the purpose of your visit.', next: 'purpose' },
    purpose: { choices: [
      { id: 'state-purpose', text: 'I’ve been assigned to make preliminary enquiries concerning Mr Scandbury’s disappearance.', next: 'acknowledgement' },
      { id: 'defer-purpose', text: 'I’ll return when I’m ready to discuss it. Thank you.', next: 'farewell' },
    ] },
    acknowledgement: { text: 'I understand. Thank you for introducing yourself.', next: 'enquiries' },
    enquiries: { choices: [
      { id: 'entry', text: 'May I come through to begin my enquiries?', next: 'permission' },
      { id: 'ask-guidance', text: 'Is there anything I should know before I come in?', next: 'guidance' },
      { id: 'return-later', text: 'Thank you. I’ll finish looking around outside first.', next: 'farewell' },
    ] },
    guidance: { text: 'I can assist you with access. Any further enquiries are best discussed in person.', next: 'enquiries' },
    permission: { text: 'Very well. Please come through. I’ll release the entrance gate for you.', outcome: 'entry' },
    farewell: { text: 'Of course. Good day.', outcome: 'deferred' },
  },
};
