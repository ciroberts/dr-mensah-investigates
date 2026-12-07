// Public filing reference is independent of the stable internal case/save IDs.
export const PUBLIC_CASE_REFERENCE = '576';
export const INTAKE_DOCUMENT_ID = 'case-001-intake-original';
export const PERSONAL_LETTER_ID = 'case-001-mensah-personal-letter';
export function visibleIntake(report) {
  if (report?.id !== INTAKE_DOCUMENT_ID || report.caseReference === PUBLIC_CASE_REFERENCE) return report;
  return { ...report, caseReference: PUBLIC_CASE_REFERENCE };
}
