export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const person = {
  name: 'Eleas Kanchon',
  title: 'Product engineer',
  location: 'Dhaka, Bangladesh',
  email: 'kanchonruet@gmail.com',
  phone: '+880 1786 864280',
  phoneHref: 'tel:+8801786864280',
  github: 'https://github.com/Eleaswebdev',
  linkedin: 'https://www.linkedin.com/in/eleas-kanchon-web-developer/',
  cv: '/Eleas-Kanchon-CV.pdf',
};

/**
 * Sends contact messages to the inbox registered with web3forms.com. This key is
 * public by design: it can only deliver mail to that inbox.
 */
export const web3formsKey = '9a4de33d-72fd-4504-af97-ae2472240ac1';

/** Top to bottom: the slabs in the hero's 3D stack. */
export const layers = [
  { name: 'Business', text: 'Who has the problem, what it costs them, and whether software is the right answer.' },
  { name: 'Interface', text: 'React, Next.js and Angular screens that are fast, accessible and easy to use.' },
  { name: 'API', text: 'Node.js, Express and PHP services with clear contracts and secure access.' },
  { name: 'Data', text: 'MySQL, PostgreSQL, MongoDB and Redis, modelled around how the business works.' },
  { name: 'Deployment', text: 'CI/CD, caching and security hardening, so that release day is a normal day.' },
] as const;

export interface Project {
  slug: string;
  name: string;
  kind: string;
  role: string;
  url: string;
  image?: string;
  summary: string;
  problem: string;
  parts: { title: string; text: string }[];
  flow: string[];
  flowNote: string;
  stack: string[];
}

export const projects: Project[] = [
  {
    slug: 'scanflaw',
    name: 'Scanflaw',
    kind: 'Security scanner for websites, source code and WordPress',
    role: 'Creator',
    url: 'https://scanflaw.zodevs.com/',
    summary:
      'Tests a website, its source code and its WordPress install for weaknesses, proves each finding with evidence, and prepares the fix for the owner to approve.',
    problem:
      'Most site owners cannot read a security report, and most scanners stop at the report. Owners are left with a list of warnings, no proof, and no safe way to act on it.',
    parts: [
      {
        title: 'Evidence for every finding',
        text: '68 security tests, each reporting what was seen and where. Reports export as PDF for people and JSON for tools.',
      },
      {
        title: 'Fixes, with a person in charge',
        text: 'AI prepares the change, the owner approves it, and it is delivered through a WordPress plugin or a GitHub pull request.',
      },
      {
        title: 'Long scans in the background',
        text: 'Scans run as BullMQ jobs on Redis, so the interface stays responsive while the work happens elsewhere.',
      },
      {
        title: 'Tested like a product',
        text: 'Vitest covers the logic and Playwright covers the journeys a user takes through the app.',
      },
    ],
    flow: ['Next.js app', 'Express API', 'Redis queue', 'Scan jobs', 'Report and fix'],
    flowNote: 'How a scan travels through the system',
    stack: ['TypeScript', 'Next.js', 'React', 'Node.js', 'Express', 'MySQL', 'Redis', 'BullMQ', 'Vitest', 'Playwright'],
  },
  {
    slug: 'plugilyzer',
    name: 'PlugiLyzer',
    kind: 'Market intelligence for WordPress plugin makers',
    role: 'Creator',
    url: 'https://plugilyzer.com/',
    image: '/work/plugilyzer.webp',
    summary:
      'Shows plugin makers what competitors are doing, what users complain about and where the gaps are, so they can decide what to build before they build it.',
    problem:
      'Plugin makers often choose what to build on instinct. The answers are public, in reviews, install counts and search rankings, but too scattered to read by hand.',
    parts: [
      {
        title: 'Competitor analysis and growth',
        text: 'Compare plugins side by side and follow how each one grows over time.',
      },
      {
        title: 'Reviews turned into decisions',
        text: 'Scans real user reviews to surface what people praise, what they miss and what makes them leave.',
      },
      {
        title: 'Keyword rank monitoring',
        text: 'Tracks where a plugin appears for the searches that bring in its users.',
      },
      {
        title: 'Market gap discovery',
        text: 'Points to demand that existing plugins do not meet, with the data behind each suggestion.',
      },
    ],
    flow: ['Plugin data', 'Analysis', 'AI insight', 'Decision'],
    flowNote: 'From public data to a product decision',
    stack: ['Next.js', 'React', 'Google AI Studio', 'ChatGPT'],
  },
  {
    slug: 'writers-union-of-canada',
    name: 'The Writers’ Union of Canada',
    kind: 'Public site and member portal',
    role: 'Main developer in a small team',
    url: 'https://writersunion.ca/',
    image: '/work/writers-union.webp',
    summary:
      'A public website and a member portal that share their data, with CiviCRM running membership, contributions, reports and email behind them.',
    problem:
      'A national organization of professional writers serves the public and its members from two places. Both need the same information, and staff need one system to manage it.',
    parts: [
      {
        title: 'Two sites, shared data',
        text: 'The public site and the portal exchange data through PHP cURL and the Drupal REST API.',
      },
      {
        title: 'Membership operations in one place',
        text: 'CiviCRM integration covers membership, reports, contributions and email.',
      },
      {
        title: 'Features on both sides',
        text: 'Designed and implemented features for the public site and the member portal in PHP and Drupal.',
      },
    ],
    flow: ['Public site', 'Drupal REST API', 'Member portal', 'CiviCRM'],
    flowNote: 'How the two sites and the CRM connect',
    stack: ['PHP', 'Drupal', 'CiviCRM', 'Drupal REST API', 'cURL'],
  },
  {
    slug: 'skate-ontario',
    name: 'Skate Ontario',
    kind: 'Public site for a provincial sport organization',
    role: 'Main developer',
    url: 'https://skateontario.org/',
    image: '/work/skate-ontario.webp',
    summary:
      'Planned, designed and built from scratch: an accessible site with club maps, event tickets and job listings that update themselves.',
    problem:
      'Skaters, coaches, officials and clubs all come to one site for different things. It had to work for each of them and stay current without staff entering the same data twice.',
    parts: [
      {
        title: 'Built from an empty folder',
        text: 'Planning, design and development of the public site with WordPress, PHP, JavaScript and CSS, with an accessible design.',
      },
      {
        title: 'Job listings that update themselves',
        text: 'A Jobs API integration brings in Member Portal data on a schedule, using custom cron jobs.',
      },
      {
        title: 'Maps and tickets',
        text: 'Custom plugins, with Google Maps and an event ticket system integrated into the site.',
      },
    ],
    flow: ['Member Portal', 'Jobs API', 'Cron job', 'Public site'],
    flowNote: 'How a job listing reaches the public site',
    stack: ['WordPress', 'PHP', 'JavaScript', 'CSS', 'Google Maps API', 'Cron jobs'],
  },
];

export const otherWork = [
  { name: 'The Hill Times', text: 'News site with a custom WordPress theme and Mailchimp', url: 'https://hilltimes.com/' },
  { name: 'Sanitation for Millions', text: 'Custom WordPress theme with Google Maps', url: 'https://www.sanitationformillions.org/' },
];

export const steps = [
  {
    title: 'Understand the business',
    text: 'I start with the people who have the problem, how the organization earns or saves money, and what success would look like in numbers.',
    proof: 'PlugiLyzer answers the question every plugin maker asks: what should I build, and who am I up against?',
  },
  {
    title: 'Shape the product',
    text: 'Then I cut the idea down to a first version that solves one problem well, and plan what can wait.',
    proof: 'Skate Ontario: planned and designed the site myself before building it.',
  },
  {
    title: 'Design the architecture',
    text: 'I choose boundaries that will still make sense in two years: what is a service, what is a job, who owns which data.',
    proof: 'Scanflaw keeps slow scans in a job queue, away from the interface people are using.',
  },
  {
    title: 'Build it',
    text: 'Reusable components, typed APIs and code the next developer can read. I use AI tools daily and review what they write.',
    proof: 'Scanflaw was planned with ChatGPT and developed with Claude.',
  },
  {
    title: 'Prove it works',
    text: 'Automated tests for the logic and for the user journeys, plus security and accessibility checks before release.',
    proof: 'Vitest and Playwright run against Scanflaw; Skate Ontario has an accessible design.',
  },
  {
    title: 'Deploy, watch, improve',
    text: 'Shipping is the start. I set up delivery, caching and hardening, then improve what real use shows to be slow or unclear.',
    proof: 'This site works the same way: Next.js in front, an Express API behind it.',
  },
];

export const jobs = [
  {
    period: '2025 to now',
    dates: 'Since August 2025',
    role: 'Senior software engineer',
    company: 'BYSL Global Technology Group, Bangladesh',
    points: [
      'Lead development of eCommerce platforms with PHP, React, Angular, Node.js and Express.',
      'Design scalable, maintainable architecture for web and eCommerce projects.',
      'Mentor junior developers and set best practices for the team.',
    ],
  },
  {
    period: '2024 to 2025',
    dates: 'July 2024 to July 2025',
    role: 'Software engineer',
    company: 'Softzino Technologies, Bangladesh',
    points: [
      'Led architecture, development and delivery of client websites and ThemeForest projects.',
      'Built custom Drupal and WordPress themes and plugins from scratch.',
      'Improved the performance and security of existing systems.',
    ],
  },
  {
    period: '2021 to 2024',
    dates: 'January 2021 to June 2024',
    role: 'Software engineer, remote',
    company: 'Grype Digital, Canada',
    points: [
      'Built secure websites with Drupal, WordPress and CakePHP.',
      'Reviewed existing client sites, then delivered performance improvements.',
    ],
  },
  {
    period: '2019 to 2020',
    dates: 'March 2019 to December 2020',
    role: 'WordPress developer',
    company: 'PureDevs',
    points: ['Turned Figma and Photoshop designs into responsive interfaces and custom WordPress themes.'],
  },
];

export const skills = [
  { group: 'Frontend', items: ['React', 'Next.js', 'Angular', 'TypeScript', 'JavaScript', 'GSAP', 'Sass', 'Figma to code'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'NestJS', 'PHP', 'CakePHP', 'REST APIs'] },
  { group: 'Data', items: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis'] },
  { group: 'CMS and commerce', items: ['WordPress', 'WooCommerce', 'Drupal', 'CiviCRM', 'Elementor', 'Gutenberg', 'WP-CLI'] },
  { group: 'Delivery', items: ['CI/CD', 'Git', 'Automated testing', 'Caching', 'Web security', 'Jira'] },
];

export const ai = [
  { title: 'AI in the product', text: 'A RAG chatbot and an image alt-text plugin for WordPress, and security fixes prepared by AI and approved by people.' },
  { title: 'Any provider', text: 'Gemini, OpenAI and Claude APIs behind one integration, so a product is not tied to a single vendor.' },
  { title: 'AI in the workflow', text: 'Claude, Cursor, ChatGPT and Google AI Studio for planning, coding, debugging and testing.' },
];
