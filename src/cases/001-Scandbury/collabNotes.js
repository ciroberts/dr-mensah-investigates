import { PUBLIC_CASE_REFERENCE } from './caseIdentity.js';
import { paginateNotebook } from '../../notes/investigationNotebook.js';
export const AMARA_HANDLE = 'MaraMara09';
export const initialCollabNotes = [{
  id: 'case-001-briefing', locationId: 'case-overview', locationLabel: 'Case', areaId: 'overview', areaLabel: 'Overview',
  createdBy: 'Amara Okoye', username: AMARA_HANDLE, sharedWith: `Case ${PUBLIC_CASE_REFERENCE} team`, time: 'Initial briefing',
  title: 'The Vanishing of Edward Scandbury', subtitle: 'Initial Case Briefing',
  content: ['Edward Scandbury, 67, disappeared from his estate four days ago.',
    'No signs of forced entry have been reported.',
    'No ransom demand has been received and there are no confirmed sightings.',
    "Scandbury Mansion is the primary known location and Edward’s last known location."], amaraNote: true,
}];

export function buildCaseNotebook(records = []) {
  const interactions = [];
  const seen = new Set();
  for (const record of Array.isArray(records) ? records : []) {
    if (!record?.id || seen.has(record.id)) continue;
    seen.add(record.id);
    const introduced = Array.isArray(record.transcript) && record.transcript.some((line) => ['identify', 'request-contact', 'state-purpose'].includes(line?.choiceId));
    const content = ['Spoke to a man answering the entrance intercom.'];
    if (introduced) content.push('Identified myself as an investigator with Mensah Investigations.');
    content.push(record.outcome === 'entry' ? 'Permission to enter the grounds was granted.' : 'No new entry arrangement was made during this exchange.');
    interactions.push({ id: record.id, locationId: 'scandbury-mansion', locationLabel: 'Scandbury Mansion', areaId: 'arrival', areaLabel: 'Arrival',
      createdBy: 'Investigator', username: 'Investigator', sharedWith: `Dr. Kofi Mensah · Amara Okoye · Case ${PUBLIC_CASE_REFERENCE}`,
      title: interactions.length ? `Entrance intercom · follow-up ${interactions.length}` : 'Entrance intercom · first contact',
      time: `Arrival · entry ${interactions.length + 1}`, content });
  }
  return paginateNotebook([...initialCollabNotes, ...interactions]);
}

export function createInvestigatorLogEntry({ id, playerHandle, time, title, subtitle, content }) {
  return { id, createdBy: 'Investigator', username: playerHandle, sharedWith: `${AMARA_HANDLE} · Case ${PUBLIC_CASE_REFERENCE} team`, time, title, subtitle, content };
}
