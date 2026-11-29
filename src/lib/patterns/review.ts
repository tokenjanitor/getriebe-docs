export const reviewKinds = [
  { id: 'budget', label: 'Budget' },
  { id: 'einkauf', label: 'Purchasing' },
  { id: 'compliance', label: 'Compliance' },
] as const;

export type ReviewMember = (typeof reviewKinds)[number] & {
  readonly vote: boolean | undefined;
};

export function startReview(size: 2 | 3): readonly ReviewMember[] {
  return reviewKinds.slice(0, size).map(item => ({ ...item, vote: undefined }));
}

export function recordVote(round: readonly ReviewMember[], id: string, vote: boolean): readonly ReviewMember[] {
  if (!round.some(member => member.id === id && member.vote === undefined)) return round;
  return round.map(member => member.id === id ? { ...member, vote } : member);
}

export function reviewResult(round: readonly ReviewMember[]) {
  const votes = round.flatMap(member => member.vote === undefined ? [] : [member.vote]);
  if (round.length === 0 || votes.length !== round.length) return;
  return { votes, route: votes.every(vote => vote) ? 'Confirm order' : 'Revise order' };
}
