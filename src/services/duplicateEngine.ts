import { ComplaintDraft, ComplaintTicket, DuplicateMatch } from '../types/complaint';
import { extractBuildingPrefix, normalizeLocation } from '../utils/formatters';

const STOP_WORDS = new Set([
  'the',
  'is',
  'are',
  'was',
  'were',
  'a',
  'an',
  'and',
  'or',
  'in',
  'on',
  'at',
  'to',
  'for',
  'of',
  'with',
  'from',
  'by',
  'this',
  'that',
  'it',
  'not',
  'has',
  'have',
  'been',
  'very',
  'please',
  'fix',
  'issue',
  'problem',
  'near',
  'hall',
  'block',
  'floor',
  'room',
]);

export function tokenizeText(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  return new Set(words);
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function findPotentialDuplicates(
  draft: Pick<ComplaintDraft, 'title' | 'description' | 'category' | 'location'>,
  existingTickets: ComplaintTicket[]
): DuplicateMatch[] {
  const draftTitle = draft.title.trim();
  const draftDesc = draft.description.trim();
  if (draftTitle.length < 3 && draftDesc.length < 5) return [];

  const draftTokens = tokenizeText(`${draftTitle} ${draftDesc}`);
  const draftLoc = normalizeLocation(draft.location);
  const draftBuilding = extractBuildingPrefix(draft.location);

  const unresolved = existingTickets.filter((t) => t.status !== 'Resolved');
  const matches: DuplicateMatch[] = [];

  for (const ticket of unresolved) {
    const reasons: string[] = [];
    const sameCategory = ticket.category === draft.category;
    const categoryScore = sameCategory ? 0.35 : 0;
    if (sameCategory) reasons.push(`Same category (${ticket.category})`);

    const ticketLoc = normalizeLocation(ticket.location);
    const ticketBuilding = extractBuildingPrefix(ticket.location);
    let locationScore = 0;
    if (draftLoc && ticketLoc === draftLoc) {
      locationScore = 0.30;
      reasons.push('Exact campus location match');
    } else if (draftBuilding.length >= 4 && draftBuilding === ticketBuilding) {
      locationScore = 0.20;
      reasons.push('Same building / zone');
    }

    const ticketTokens = tokenizeText(`${ticket.title} ${ticket.description}`);
    const textSim = jaccardSimilarity(draftTokens, ticketTokens);
    const textScore = textSim * 0.35;

    if (textSim >= 0.25) {
      reasons.push(`${Math.round(textSim * 100)}% description keyword overlap`);
    }

    const combined = Number((categoryScore + locationScore + textScore).toFixed(2));

    const passesThreshold =
      (sameCategory && locationScore >= 0.2 && textSim >= 0.14) ||
      (sameCategory && textSim >= 0.32) ||
      combined >= 0.58;

    if (passesThreshold) {
      matches.push({
        ticket,
        similarityScore: Math.min(0.99, combined),
        reasons,
      });
    }
  }

  return matches.sort((a, b) => b.similarityScore - a.similarityScore).slice(0, 3);
}
