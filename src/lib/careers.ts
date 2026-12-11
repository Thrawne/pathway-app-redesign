import type { ArtName } from '@/ui/art-data';
import type { Stage } from './store';

/**
 * Career catalogue. Names, one-liners, tags and the Frontend-style detail come from the Figma
 * "Explore careers" and "Career detail" screens. Detail copy for careers the Figma doesn't
 * show is DRAFT and should be replaced with reviewed content.
 */

export type Level = 'Beginner' | 'Intermediate' | 'Advanced';

export type Activity = { level: Level; title: string; body: string; tools: string; tracks: string };

export type Career = {
  id: string;
  name: string;
  blurb: string;
  level: Level;
  tags: [string, string];
  icon: ArtName;
  /** Track-icon tile colour from Figma; also tints the detail hero. */
  tint: string;
  bestFor: Stage[];
  overview: string;
  activities: Activity[];
  skills: string[];
};

export const careers: Career[] = [
  {
    id: 'full-stack-developer',
    name: 'Full Stack Developer',
    blurb: 'Build complete web applications, front to back.',
    level: 'Beginner',
    tags: ['Frontend', 'Backend'],
    icon: 'trackFullStack',
    tint: '#FAE0D1',
    bestFor: ['student', 'graduate'],
    overview:
      'Full stack developers build both the parts of a product people see and the services behind them. They write interface code, design APIs and databases, and ship features from first idea to production.',
    activities: [
      {
        level: 'Beginner',
        title: 'Accessible Form UI',
        body: 'Create an accessible form UI using HTML and CSS.',
        tools: 'HTML · CSS · Layouts · +2',
        tracks: 'Frontend · Full Stack',
      },
      {
        level: 'Intermediate',
        title: 'Automated DB Backups',
        body: 'Setup a scheduled workflow to backup a Database every 12 hours',
        tools: 'bash · DevOps',
        tracks: 'DevOps',
      },
      {
        level: 'Advanced',
        title: '24hr Story Feature',
        body: 'Create a client-side instagram stories feature clone.',
        tools: 'JavaScript · Storage · Timeouts',
        tracks: 'Frontend · Javascript',
      },
    ],
    skills: ['HTML', 'CSS', 'JavaScript', 'Git', 'SQL', 'APIs', 'Testing'],
  },
  {
    id: 'product-designer',
    name: 'Product Designer',
    blurb: 'Design digital products that solve real user problems.',
    level: 'Beginner',
    tags: ['UI/UX', 'UX research'],
    icon: 'trackProduct',
    tint: '#F8D7D3',
    bestFor: ['student', 'graduate'],
    overview:
      'Product designers work out what a product should do and how it should feel. They research user needs, sketch and prototype flows, and work with engineers to ship interfaces that are clear and accessible.',
    activities: [
      {
        level: 'Beginner',
        title: 'Redesign a sign-up flow',
        body: 'Map an existing sign-up flow and remove one unnecessary step.',
        tools: 'Figma · User flows',
        tracks: 'UI/UX',
      },
      {
        level: 'Intermediate',
        title: 'Usability test',
        body: 'Run five short usability sessions and write up what you found.',
        tools: 'Interviews · Synthesis',
        tracks: 'UX research',
      },
    ],
    skills: ['Figma', 'Prototyping', 'User research', 'Visual design', 'Accessibility'],
  },
  {
    id: 'data-analyst',
    name: 'Data Analyst',
    blurb: 'Turn data into insights that guide decisions.',
    level: 'Beginner',
    tags: ['SQL', 'Visualisation'],
    icon: 'trackData',
    tint: '#FBF0D0',
    bestFor: ['graduate', 'professional'],
    overview:
      'Data analysts collect, clean and query data to answer business questions. They build dashboards and reports, and explain what the numbers mean to the people making decisions.',
    activities: [
      {
        level: 'Beginner',
        title: 'Sales dashboard',
        body: 'Query a sample sales table and chart revenue by month.',
        tools: 'SQL · Charts',
        tracks: 'Visualisation',
      },
    ],
    skills: ['SQL', 'Spreadsheets', 'Statistics', 'Data visualisation', 'Python'],
  },
  {
    id: 'product-manager',
    name: 'Product Manager',
    blurb: 'Guide products from idea to launch and beyond.',
    level: 'Beginner',
    tags: ['Strategy', 'Prioritisation'],
    icon: 'trackPM',
    tint: '#D7F4EE',
    bestFor: ['professional'],
    overview:
      'Product managers decide what a team builds next and why. They talk to users, weigh trade-offs, write clear briefs and keep design, engineering and the business moving in the same direction.',
    activities: [
      {
        level: 'Beginner',
        title: 'Write a one-page brief',
        body: 'Pick a feature you use daily and write the problem, goal and success measure.',
        tools: 'Writing · Strategy',
        tracks: 'Strategy',
      },
    ],
    skills: ['Prioritisation', 'Communication', 'User research', 'Roadmapping', 'Analytics'],
  },
  {
    id: 'ux-researcher',
    name: 'UX Researcher',
    blurb: 'Understand users and uncover what they really need.',
    level: 'Beginner',
    tags: ['Interviews', 'Usability'],
    icon: 'trackUX',
    tint: '#E9F3D8',
    bestFor: ['student', 'graduate'],
    overview:
      'UX researchers find out how people really use a product. They plan studies, run interviews and usability tests, and turn what they hear into findings the team can act on.',
    activities: [
      {
        level: 'Beginner',
        title: 'Interview guide',
        body: 'Write a 10-question interview guide for a study app.',
        tools: 'Interviews · Planning',
        tracks: 'Interviews',
      },
    ],
    skills: ['Interviewing', 'Usability testing', 'Synthesis', 'Survey design', 'Storytelling'],
  },
];

export const careerById = (id: string) => careers.find((c) => c.id === id);

export const stageLabel: Record<Stage, string> = {
  student: 'University student',
  graduate: 'Recent graduate',
  professional: 'Early career professional',
};
