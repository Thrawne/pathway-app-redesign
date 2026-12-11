/**
 * Requirements tab on Career detail: real, well-known programmes and certifications per career.
 * DRAFT selection, written to fill the Figma "Career detail · requirements" layout. Pathway is not
 * affiliated with any provider. Prices, discounts and "completed by" counts from the Figma mock
 * are left out on purpose: we have no source for them.
 */

export type Programme = { title: string; provider: string; cost: 'Free' | 'Paid'; body: string; url: string };
export type Certification = { title: string; body: string; url: string };
export type Requirements = { education: Programme[]; certifications: Certification[] };

const googleUx: Programme = {
  title: 'Google UX Design Certificate',
  provider: 'Coursera',
  cost: 'Paid',
  body: 'Covers the design process from research to high-fidelity prototypes, with portfolio projects.',
  url: 'https://www.coursera.org/professional-certificates/google-ux-design',
};
const nng: Certification = {
  title: 'NN/g UX Certification',
  body: 'Earned by passing exams after Nielsen Norman Group courses. Specialties include research and interaction design.',
  url: 'https://www.nngroup.com/ux-certification/',
};

const data: Record<string, Requirements> = {
  'full-stack-developer': {
    education: [
      {
        title: 'The Odin Project',
        provider: 'The Odin Project',
        cost: 'Free',
        body: 'An open-source full stack curriculum where you learn by building projects.',
        url: 'https://www.theodinproject.com',
      },
      {
        title: 'freeCodeCamp',
        provider: 'freeCodeCamp',
        cost: 'Free',
        body: 'Free courses and certifications in responsive web design, JavaScript and back end development.',
        url: 'https://www.freecodecamp.org',
      },
    ],
    certifications: [
      {
        title: 'Meta Front-End Developer Certificate',
        body: 'A Coursera programme on HTML, CSS, JavaScript and React, ending in a portfolio project.',
        url: 'https://www.coursera.org/professional-certificates/meta-front-end-developer',
      },
      {
        title: 'AWS Certified Cloud Practitioner',
        body: 'An entry-level exam on core cloud concepts and AWS services.',
        url: 'https://aws.amazon.com/certification/certified-cloud-practitioner/',
      },
    ],
  },
  'product-designer': {
    education: [
      googleUx,
      {
        title: 'Interaction Design Foundation',
        provider: 'IxDF',
        cost: 'Paid',
        body: 'Membership with self-paced courses on UX, UI and design thinking.',
        url: 'https://www.interaction-design.org',
      },
    ],
    certifications: [nng],
  },
  'data-analyst': {
    education: [
      {
        title: 'Google Data Analytics Certificate',
        provider: 'Coursera',
        cost: 'Paid',
        body: 'Spreadsheets, SQL, Tableau and R, with a case study to finish.',
        url: 'https://www.coursera.org/professional-certificates/google-data-analytics',
      },
      {
        title: 'Kaggle Learn',
        provider: 'Kaggle',
        cost: 'Free',
        body: 'Short hands-on courses in Python, pandas, SQL and data visualisation.',
        url: 'https://www.kaggle.com/learn',
      },
    ],
    certifications: [
      {
        title: 'Microsoft Power BI Data Analyst (PL-300)',
        body: 'An exam on preparing, modelling and visualising data in Power BI.',
        url: 'https://learn.microsoft.com/en-us/credentials/certifications/power-bi-data-analyst-associate/',
      },
      {
        title: 'Tableau Certified Data Analyst',
        body: 'An exam on connecting, analysing and sharing data in Tableau.',
        url: 'https://www.tableau.com/learn/certification',
      },
    ],
  },
  'product-manager': {
    education: [
      {
        title: 'Pragmatic Institute',
        provider: 'Pragmatic Institute',
        cost: 'Paid',
        body: 'Courses on market research, prioritisation and product strategy.',
        url: 'https://www.pragmaticinstitute.com',
      },
    ],
    certifications: [
      {
        title: 'Professional Scrum Product Owner I',
        body: 'A Scrum.org assessment on the product owner role and managing a backlog.',
        url: 'https://www.scrum.org/assessments/professional-scrum-product-owner-i-certification',
      },
      {
        title: 'Certified Scrum Product Owner',
        body: 'A Scrum Alliance certification earned through a live course.',
        url: 'https://www.scrumalliance.org',
      },
    ],
  },
  'ux-researcher': {
    education: [googleUx],
    certifications: [nng],
  },
};

export const requirementsFor = (careerId: string): Requirements | undefined => data[careerId];
