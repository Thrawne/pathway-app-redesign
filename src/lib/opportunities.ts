import type { Answer, Pathway } from './store';
import { allSteps, pathFor, progressOf } from './paths';

/**
 * Opportunity listings. SAMPLE DATA taken from the Figma "Mobile · Opportunities" frames:
 * there is no listings backend yet. Replace with verified listings before launch.
 * Skill names match the skill check (src/lib/paths.ts) so matches can be worked out.
 */

export type OppKind = 'Internship' | 'Fellowship' | 'Hackathon';

export type Opportunity = {
  id: string;
  kind: OppKind;
  title: string;
  org: string;
  place: string;
  length: string;
  pay: string;
  /** Last day to apply (or start day for events), local date YYYY-MM-DD. */
  closes: string;
  careerId: string;
  asks: string[];
  about: string;
  checkedOn: string;
};

export const opportunities: Opportunity[] = [
  {
    id: 'kuda-ux-intern',
    kind: 'Internship',
    title: 'UX Design Intern',
    org: 'Kuda',
    place: 'Lagos · Hybrid',
    length: '6 months',
    pay: 'Paid, amount on their site',
    closes: '2026-12-16',
    careerId: 'product-designer',
    asks: ['Figma', 'User research', 'Wireframing', 'Usability testing', 'Visual design'],
    about:
      'Work with the design team on the savings and cards features. You will run small research sessions and turn findings into screens.',
    checkedOn: '2026-12-08',
  },
  {
    id: 'andela-design-fellowship',
    kind: 'Fellowship',
    title: 'Product Design Fellowship',
    org: 'Andela',
    place: 'Remote',
    length: '12 weeks',
    pay: 'Stipend, amount on their site',
    closes: '2026-12-30',
    careerId: 'product-designer',
    asks: ['Figma', 'Visual design', 'User research', 'Wireframing', 'Prototyping', 'Usability testing'],
    about: 'A guided programme where fellows ship two product design projects with mentor reviews every week.',
    checkedOn: '2026-12-08',
  },
  {
    id: 'paystack-hackathon',
    kind: 'Hackathon',
    title: 'Fintech for All Hackathon',
    org: 'Paystack',
    place: 'Lagos',
    length: '2 days',
    pay: 'Prizes, details on their site',
    closes: '2027-01-14',
    careerId: 'full-stack-developer',
    asks: ['JavaScript fundamentals', 'APIs', 'Git'],
    about: 'Teams build a payments idea in two days and demo it to a panel on the second evening.',
    checkedOn: '2026-12-08',
  },
  {
    id: 'kuda-ux-intern-2026',
    kind: 'Internship',
    title: 'UX Design Intern',
    org: 'Kuda',
    place: 'Lagos · Hybrid',
    length: '6 months',
    pay: 'Paid, amount on their site',
    closes: '2026-10-30',
    careerId: 'product-designer',
    asks: ['Figma', 'User research', 'Wireframing', 'Usability testing', 'Visual design'],
    about:
      'Work with the design team on the savings and cards features. You will run small research sessions and turn findings into screens.',
    checkedOn: '2026-10-28',
  },
];

export const oppById = (id: string) => opportunities.find((o) => o.id === id);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const parse = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day);
};
export const longDate = (d: string) => {
  const x = parse(d);
  return `${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}`;
};
const shortDate = (d: string) => {
  const x = parse(d);
  return `${x.getDate()} ${MONTHS[x.getMonth()]}`;
};

/** Whole days from today until the date (negative once it has passed). */
export function daysLeft(d: string, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((parse(d).getTime() - today.getTime()) / 86400000);
}

export const isClosed = (o: Opportunity) => daysLeft(o.closes) < 0;

/** "Closes in 5 days" / "Closes 30 Dec" / "Starts 14 Jan" / "Closed". */
export function deadline(o: Opportunity) {
  const n = daysLeft(o.closes);
  if (n < 0) return { label: 'Closed', urgent: false };
  if (o.kind === 'Hackathon') return { label: `Starts ${shortDate(o.closes)}`, urgent: false };
  if (n === 0) return { label: 'Closes today', urgent: true };
  if (n <= 7) return { label: `Closes in ${n} day${n === 1 ? '' : 's'}`, urgent: true };
  return { label: `Closes ${shortDate(o.closes)}`, urgent: false };
}

export type SkillMatch = 'have' | 'progress' | 'notyet';

/**
 * Compares what a listing asks for with what the user told us: skill check answers,
 * plus steps they marked complete on their pathway. Self-reported, never a test.
 */
export function matchOf(o: Opportunity, skillChecks: Record<string, Record<string, Answer>>, pathway?: Pathway) {
  const path = pathFor(o.careerId);
  const answers = skillChecks[o.careerId] ?? {};
  const onThisPath = pathway?.careerId === o.careerId;
  const steps = path ? allSteps(path) : [];
  const next = path && onThisPath ? progressOf(path, pathway!.done, pathway!.startStep).next : undefined;
  const rows = o.asks.map((name) => {
    const skill = path?.skills.flatMap((g) => g.skills).find((sk) => sk.name === name);
    const step = skill ? steps.find((st) => st.n === skill.step) : undefined;
    let status: SkillMatch = 'notyet';
    if (answers[name] === 'have' || (onThisPath && step && pathway!.done.includes(step.id))) status = 'have';
    else if (onThisPath && step && next?.id === step.id) status = 'progress';
    return { name, status };
  });
  return { rows, have: rows.filter((r) => r.status === 'have').length, total: rows.length };
}
