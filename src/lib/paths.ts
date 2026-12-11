/**
 * Roadmaps, skill checks and compare facts per career.
 *
 * The Product Designer stage names come from the Figma "Pathway overview" screen and the
 * Full Stack skill list from the Figma "Skill check" screens. Everything else here is DRAFT
 * copy written to fill the screens; replace it with reviewed content before launch.
 * Pay figures are deliberately missing: we show "not available yet" rather than guess.
 */

export type Step = { n: number; id: string; title: string; summary: string; task: string };
export type Stage = { title: string; summary: string; steps: Step[] };
export type Skill = { name: string; desc: string; why: string; step: number };
export type SkillGroup = { title: string; skills: Skill[] };
export type Facts = { group: string; what: string; focus: string; projects: string; fit: string; firstStep: string };
export type Path = { stages: Stage[]; skills: SkillGroup[]; facts: Facts };

type RawStage = [title: string, summary: string, steps: [title: string, summary: string, task: string][]];

function build(id: string, raw: RawStage[]): Stage[] {
  let n = 0;
  return raw.map(([title, summary, steps]) => ({
    title,
    summary,
    steps: steps.map(([t, s, task]) => {
      n += 1;
      return { n, id: `${id}-${n}`, title: t, summary: s, task };
    }),
  }));
}

const paths: Record<string, Path> = {
  'full-stack-developer': {
    stages: build('full-stack-developer', [
      ['Foundations', 'How the web works, HTML and CSS', [
        ['How the web works', 'Browsers, servers, requests and responses.', 'Write a short note explaining what happens when you open a web page.'],
        ['HTML and CSS', 'Structure and style a page.', 'Build a one-page profile with a heading, list, image and contact form.'],
        ['JavaScript basics', 'Variables, functions, events and the DOM.', 'Add a button that toggles dark mode on your profile page.'],
        ['Responsive layouts', 'Flexbox, grid and media queries.', 'Make your profile page work at phone, tablet and laptop widths.'],
      ]],
      ['Core Skills', 'Version control, accessibility, a framework', [
        ['Git and version control', 'Commit, branch and push your work.', 'Put your profile page in a Git repository and publish it.'],
        ['Accessible forms', 'Labels, focus order and error messages.', 'Build the Accessible Form UI and test it with only a keyboard.'],
        ['A frontend framework', 'Components, state and props.', 'Rebuild your profile page as components.'],
        ['Working with APIs', 'Fetch data and handle loading and errors.', 'Show live weather for a city from a public API.'],
      ]],
      ['Backend', 'Servers, databases and deployment', [
        ['A simple server', 'Routes, requests and JSON responses.', 'Write a server with two routes that return JSON.'],
        ['Databases and SQL', 'Tables, queries and relationships.', 'Store and list notes in a database.'],
        ['Authentication', 'Sign up, log in and protect routes.', 'Add accounts to your notes app.'],
        ['Deploying', 'Put a full app online.', 'Deploy your notes app with a database.'],
      ]],
      ['Career readiness', 'Portfolio and applications', [
        ['Portfolio', 'Show three projects well.', 'Write a case study for your best project.'],
        ['Interview practice', 'Explain your work and solve problems out loud.', 'Record yourself explaining one project in two minutes.'],
      ]],
    ]),
    skills: [
      { title: 'Core Web', skills: [
        { name: 'HTML', desc: 'Structure pages with the right elements.', why: 'Every page starts here.', step: 2 },
        { name: 'CSS', desc: 'Style and lay out pages, including responsive layouts.', why: 'You need it to make anything look right.', step: 2 },
        { name: 'JavaScript fundamentals', desc: 'Variables, functions, events and working with the DOM.', why: 'Most frontend work depends on it.', step: 3 },
        { name: 'Responsive layout', desc: 'Pages that work on phones and laptops.', why: 'Pages need to work on phones and laptops.', step: 4 },
      ]},
      { title: 'Working practice', skills: [
        { name: 'Git', desc: 'Commit, branch and share code.', why: 'You need it to work with other developers.', step: 5 },
        { name: 'Accessibility', desc: 'Make interfaces everyone can use.', why: 'Employers check that everyone can use what you build.', step: 6 },
        { name: 'APIs', desc: 'Fetch and send data from an app.', why: 'Almost every app talks to a server.', step: 8 },
      ]},
      { title: 'Backend', skills: [
        { name: 'Servers', desc: 'Write routes that return data.', why: 'Full stack means you own the server too.', step: 9 },
        { name: 'SQL', desc: 'Query and update a database.', why: 'Most products keep their data in one.', step: 10 },
      ]},
    ],
    facts: {
      group: 'Engineering',
      what: 'Builds both the screens people use and the servers behind them.',
      focus: 'Writing interface code, APIs and database queries, then shipping features end to end.',
      projects: 'Web apps with accounts, dashboards, booking systems and internal tools.',
      fit: 'You like seeing a feature through from idea to something people can use.',
      firstStep: 'How the web works',
    },
  },

  'product-designer': {
    stages: build('product-designer', [
      ['Foundations', 'Learn what design is and use Figma', [
        ['What product design is', 'How designers work with product and engineering.', 'Pick an app you use daily and list three design decisions you notice.'],
        ['Figma basics', 'Frames, auto layout and components.', 'Recreate one screen of an app you like in Figma.'],
        ['Visual design', 'Type, colour, spacing and hierarchy.', 'Restyle your recreated screen with a new type scale and colours.'],
        ['Design principles', 'Consistency, feedback and clarity.', 'Write down five problems in a poorly designed form and how to fix them.'],
      ]],
      ['Core Skills', 'Research, wireframe, prototype, test', [
        ['User research', 'Interviews and finding real problems.', 'Interview two people about how they plan their week.'],
        ['Sketch wireframes and flows', 'Map the steps before the screens.', 'Sketch the flow for a weekly planner app on paper.'],
        ['Prototyping', 'Link screens so people can click through.', 'Turn your wireframes into a clickable Figma prototype.'],
        ['Usability testing', 'Watch people use your design.', 'Test your prototype with three people and note where they get stuck.'],
        ['Iterating', 'Change the design based on what you saw.', 'Fix the top two problems from your test and retest.'],
      ]],
      ['Practical Experience', 'Redesign an app, solve a local problem', [
        ['Redesign an app', 'Improve an existing product.', 'Redesign the checkout of a local shop’s website.'],
        ['Design a system', 'Reusable styles and components.', 'Build a small component library for your redesign.'],
        ['Solve a local problem', 'Design from scratch for a real need.', 'Design an app for a problem in your community.'],
        ['Work with a developer', 'Hand off and review the build.', 'Write a handoff note for one screen with states and spacing.'],
      ]],
      ['Career readiness', 'Portfolio and certificate', [
        ['Portfolio', 'Tell the story of your work.', 'Write two case studies with problem, process and result.'],
        ['Critique practice', 'Present and defend decisions.', 'Present one case study to a friend in five minutes.'],
        ['Applications', 'Find and apply to roles.', 'Apply to three roles with a tailored note each.'],
      ]],
    ]),
    skills: [
      { title: 'Visual', skills: [
        { name: 'Figma', desc: 'Frames, auto layout and components.', why: 'It is the tool most teams use.', step: 2 },
        { name: 'Visual design', desc: 'Type, colour, spacing and hierarchy.', why: 'Clear screens start with clear hierarchy.', step: 3 },
      ]},
      { title: 'Process', skills: [
        { name: 'User research', desc: 'Interviews and finding real problems.', why: 'You design for people, not guesses.', step: 5 },
        { name: 'Wireframing', desc: 'Map flows before detailed screens.', why: 'It saves time before the details.', step: 6 },
        { name: 'Prototyping', desc: 'Clickable flows people can try.', why: 'Testing needs something to click.', step: 7 },
        { name: 'Usability testing', desc: 'Watch people use your design.', why: 'It shows where people get stuck.', step: 8 },
      ]},
    ],
    facts: {
      group: 'Design',
      what: 'Decides what a product should do and how it should feel to use.',
      focus: 'Researching needs, sketching flows, prototyping and testing with real people.',
      projects: 'App redesigns, new features, design systems and onboarding flows.',
      fit: 'You notice when things are confusing and want to make them clearer.',
      firstStep: 'What product design is',
    },
  },

  'data-analyst': {
    stages: build('data-analyst', [
      ['Foundations', 'Spreadsheets and basic statistics', [
        ['Spreadsheets', 'Formulas, sorting and pivot tables.', 'Summarise a month of spending in a pivot table.'],
        ['Basic statistics', 'Averages, spread and outliers.', 'Find the average and outliers in a class’s test scores.'],
        ['Asking good questions', 'Turn a vague request into a clear question.', 'Rewrite three vague business questions so data can answer them.'],
      ]],
      ['Core Skills', 'SQL, cleaning and charts', [
        ['SQL basics', 'Select, filter, group and join.', 'Query a sample sales table for revenue by month.'],
        ['Cleaning data', 'Fix gaps, duplicates and formats.', 'Clean a messy contact list and note every change.'],
        ['Visualisation', 'Pick the right chart for the point.', 'Make three charts from the sales data, one for each question.'],
        ['Dashboards', 'Put the key numbers in one place.', 'Build a one-page sales dashboard.'],
      ]],
      ['Practical Experience', 'Real datasets and reporting', [
        ['Analyse a public dataset', 'Find a story in real data.', 'Pick a public dataset and answer one question with it.'],
        ['Write a report', 'Explain findings to non-analysts.', 'Write a one-page summary of your analysis.'],
        ['Python for analysis', 'Notebooks and data frames.', 'Repeat one analysis in a Python notebook.'],
      ]],
      ['Career readiness', 'Portfolio and interviews', [
        ['Portfolio', 'Show three analyses well.', 'Publish your best analysis with its charts and summary.'],
        ['Case interviews', 'Work through a data problem out loud.', 'Practise one take-home style exercise in two hours.'],
      ]],
    ]),
    skills: [
      { title: 'Tools', skills: [
        { name: 'Spreadsheets', desc: 'Formulas, sorting and pivot tables.', why: 'Most teams still start in a spreadsheet.', step: 1 },
        { name: 'SQL', desc: 'Select, filter, group and join.', why: 'It is how you get data out of databases.', step: 4 },
        { name: 'Python', desc: 'Notebooks and data frames.', why: 'It handles what spreadsheets cannot.', step: 10 },
      ]},
      { title: 'Analysis', skills: [
        { name: 'Statistics', desc: 'Averages, spread and outliers.', why: 'You need it to trust your numbers.', step: 2 },
        { name: 'Data cleaning', desc: 'Fix gaps, duplicates and formats.', why: 'Real data is always messy.', step: 5 },
        { name: 'Visualisation', desc: 'Pick the right chart for the point.', why: 'A good chart makes the finding obvious.', step: 6 },
      ]},
    ],
    facts: {
      group: 'Data',
      what: 'Cleans and analyses data, then explains what it means.',
      focus: 'Writing queries, building dashboards and reporting findings to decision makers.',
      projects: 'Sales dashboards, customer reports and experiment results.',
      fit: 'You like finding patterns and explaining them simply.',
      firstStep: 'Spreadsheets',
    },
  },

  'product-manager': {
    stages: build('product-manager', [
      ['Foundations', 'What product managers do', [
        ['The PM role', 'Working with design, engineering and the business.', 'Interview someone who works with a PM about what they do.'],
        ['Understanding users', 'Find problems worth solving.', 'Talk to three people about a problem they have with an app.'],
        ['Writing clearly', 'Short, specific briefs.', 'Write a one-page brief for a feature you use daily.'],
      ]],
      ['Core Skills', 'Prioritise, plan and measure', [
        ['Prioritisation', 'Choose what to build next and why.', 'Rank ten feature ideas and explain the top three.'],
        ['Roadmaps', 'Plan the next few months.', 'Draw a three-month roadmap for a small app.'],
        ['Metrics', 'Decide how you will know it worked.', 'Pick one success measure for each roadmap item.'],
        ['Working with engineers', 'Scope, trade-offs and estimates.', 'Split one feature into the smallest useful first version.'],
      ]],
      ['Practical Experience', 'Run a small product end to end', [
        ['Launch something small', 'Ship and learn.', 'Launch a simple landing page and measure sign-ups.'],
        ['Run an experiment', 'Test one change at a time.', 'Change one thing on your page and compare results.'],
      ]],
      ['Career readiness', 'Portfolio and interviews', [
        ['Product case studies', 'Show your thinking.', 'Write up your launch: problem, decisions and results.'],
        ['PM interviews', 'Product sense and execution questions.', 'Practise three product sense questions out loud.'],
      ]],
    ]),
    skills: [
      { title: 'Thinking', skills: [
        { name: 'User research', desc: 'Find problems worth solving.', why: 'Good products start with real problems.', step: 2 },
        { name: 'Prioritisation', desc: 'Choose what to build next and why.', why: 'There is always more to build than time.', step: 4 },
        { name: 'Metrics', desc: 'Measure whether something worked.', why: 'You need to know if a change helped.', step: 6 },
      ]},
      { title: 'Working with people', skills: [
        { name: 'Writing', desc: 'Short, specific briefs.', why: 'Teams act on what you write.', step: 3 },
        { name: 'Roadmapping', desc: 'Plan the next few months.', why: 'It keeps everyone heading the same way.', step: 5 },
      ]},
    ],
    facts: {
      group: 'Product',
      what: 'Decides what a team builds next and makes sure it gets done well.',
      focus: 'Talking to users, weighing trade-offs, writing briefs and measuring results.',
      projects: 'Feature launches, roadmaps, experiments and pricing changes.',
      fit: 'You like organising people around a goal and making decisions.',
      firstStep: 'The PM role',
    },
  },

  'ux-researcher': {
    stages: build('ux-researcher', [
      ['Foundations', 'What research is for', [
        ['The research role', 'How research shapes product decisions.', 'Read two research write-ups and note what decision each informed.'],
        ['Research questions', 'Decide what you need to learn.', 'Write three research questions for a study app.'],
        ['Research ethics', 'Consent, privacy and respect.', 'Write a consent note for a 30-minute interview.'],
      ]],
      ['Core Skills', 'Interviews, testing and synthesis', [
        ['Interviewing', 'Open questions and listening.', 'Run two 20-minute interviews with your guide.'],
        ['Usability testing', 'Watch people complete tasks.', 'Test an app with three people and record where they struggle.'],
        ['Surveys', 'Ask many people the right way.', 'Write a 10-question survey and get 15 responses.'],
        ['Synthesis', 'Turn notes into findings.', 'Group your interview notes into themes on a board.'],
      ]],
      ['Practical Experience', 'Run a full study', [
        ['Plan a study', 'Goals, method, participants.', 'Write a one-page plan for a study.'],
        ['Run and report', 'Share findings that lead to action.', 'Present your findings with three recommendations.'],
      ]],
      ['Career readiness', 'Portfolio and interviews', [
        ['Case studies', 'Show how research changed a decision.', 'Write up your study as a case study.'],
        ['Interview practice', 'Talk through your methods.', 'Explain your study plan to a friend in five minutes.'],
      ]],
    ]),
    skills: [
      { title: 'Methods', skills: [
        { name: 'Interviewing', desc: 'Open questions and listening.', why: 'Most research starts with conversations.', step: 4 },
        { name: 'Usability testing', desc: 'Watch people complete tasks.', why: 'It shows where products fail people.', step: 5 },
        { name: 'Surveys', desc: 'Ask many people the right way.', why: 'Some questions need numbers.', step: 6 },
      ]},
      { title: 'Making sense', skills: [
        { name: 'Research questions', desc: 'Decide what you need to learn.', why: 'A clear question keeps studies focused.', step: 2 },
        { name: 'Synthesis', desc: 'Turn notes into findings.', why: 'Raw notes do not change decisions.', step: 7 },
      ]},
    ],
    facts: {
      group: 'Design',
      what: 'Finds out how people really use a product and what they need.',
      focus: 'Interviewing users, running usability tests and reporting what you find.',
      projects: 'Interview studies, usability tests, surveys and journey maps.',
      fit: 'You are curious about people and like asking good questions.',
      firstStep: 'The research role',
    },
  },
};

export const pathFor = (careerId: string): Path | undefined => paths[careerId];
export const allSteps = (p: Path) => p.stages.flatMap((s) => s.steps);

/** Progress for a started pathway. Counts only steps the user marked complete. */
export function progressOf(path: Path, done: string[], startStep = 1) {
  const steps = allSteps(path);
  const doneCount = steps.filter((st) => done.includes(st.id)).length;
  const next = steps.find((st) => st.n >= startStep && !done.includes(st.id)) ?? steps.find((st) => !done.includes(st.id));
  const stages = path.stages.map((stage) => {
    const d = stage.steps.filter((st) => done.includes(st.id)).length;
    return { stage, done: d, total: stage.steps.length, status: d === 0 ? 'none' : d === stage.steps.length ? 'done' : 'progress' } as const;
  });
  return { steps, doneCount, total: steps.length, next, stages, ratio: steps.length ? doneCount / steps.length : 0 };
}
