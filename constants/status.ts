// Client lifecycle status + its display metadata. UI-only (not seed data), so
// it lives here rather than in the database.
export type ClientStatus = 'on' | 'review' | 'new' | 'attention';

export type StatusTone = 'good' | 'warn' | 'info' | 'bad';

export const statusMeta: Record<ClientStatus, { label: string; tone: StatusTone }> = {
  on: { label: 'On track', tone: 'good' },
  review: { label: 'To review', tone: 'warn' },
  new: { label: 'New', tone: 'info' },
  attention: { label: 'Needs help', tone: 'bad' },
};
