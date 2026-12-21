export type StageId = 'caterpillar' | 'chrysalis' | 'emerging' | 'butterfly' | 'flight';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: 'Web Apps' | '3D & UI' | 'Backend';
  year: string;
  role: string;
  summary: string;
  details: string;
  highlights: string[];
  stack: string[];
  liveUrl: string;
  repoUrl: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  duration: string;
  period: string;
  location: string;
  overview: string;
  achievements: string[];
  technologies: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface CoCurricularItem {
  title: string;
  organization: string;
  period: string;
  description: string;
}

export const PORTFOLIO_PROFILE = {
  name: 'Your Name',
  shortMark: 'Your Name',
  title: 'Software Engineer & Creative Developer',
  location: 'City, Country',
  email: 'hello@yourname.dev',
  availability: 'Open to full-time roles and creative collaborations',
  tagline: 'Crafting calm, thoughtful software that evolves from curiosity to effortless flight.',
  bio: 'Replace this introduction with a short note about who you are, what you love building, and the kind of problems that excite you most. This opening caterpillar chapter represents curiosity, learning, and steady growth before the transformation ahead.',
  socials: [
    { label: 'GitHub', href: '#contact', handle: 'github.com/yourusername' },
    { label: 'LinkedIn', href: '#contact', handle: 'linkedin.com/in/yourusername' },
    { label: 'Resume', href: '#contact', handle: 'Download CV (PDF)' },
  ],
};

export const EXPERIENCE_DATA: ExperienceItem = {
  company: 'Company Name Placeholder',
  role: 'Software Engineer (Role Title)',
  duration: '1 Year',
  period: 'Month 20XX – Month 20XX',
  location: 'City / Hybrid',
  overview:
    'Spent one focused year contributing across product engineering, interface polish, and reliable backend services—turning early foundations into features shipped to real users.',
  achievements: [
    'Replace with your top contribution — e.g., designed and shipped a core workflow that improved user completion time by XX%.',
    'Replace with a collaboration or system highlight — e.g., refactored shared components and API integrations to reduce latency and maintenance overhead.',
    'Replace with a quality or ownership milestone — e.g., wrote automated tests, participated in code reviews, and guided smooth production releases.',
  ],
  technologies: ['TypeScript', 'React', 'Node.js', 'REST APIs', 'SQL', 'Git & CI/CD'],
};

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'project-one',
    index: '01',
    title: 'Project Title One',
    category: 'Web Apps',
    year: '2026',
    role: 'Full-Stack Developer',
    summary: 'A concise placeholder for your flagship web application, describing the problem solved and who it helps.',
    details:
      'Use this expanded overview to walk through architecture decisions, key challenges you navigated, user feedback, and what you would build next. Swap in real screenshots or live links whenever you are ready.',
    highlights: [
      'Placeholder metric: Served X,XXX active users or reduced manual steps by XX%.',
      'Clean responsive frontend paired with structured data persistence.',
      'Designed with accessible navigation, fast loading, and thoughtful empty states.',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL'],
    liveUrl: 'https://example.com',
    repoUrl: 'https://github.com/yourusername/project-one',
  },
  {
    id: 'project-two',
    index: '02',
    title: 'Project Title Two',
    category: '3D & UI',
    year: '2025',
    role: 'Design & Frontend Engineer',
    summary: 'An interactive visual experiment or creative interface highlighting motion, spatial craft, and tactile detail.',
    details:
      'Describe how you combined visual aesthetics with smooth frame pacing, custom shaders or transitions, and intuitive controls so the experience feels airy and effortless across devices.',
    highlights: [
      'Built custom procedural visuals with smooth scroll-driven transitions.',
      'Balanced rich visual fidelity with responsive mobile layouts.',
      'Focused on crisp typographic hierarchy and reduced-motion accessibility.',
    ],
    stack: ['Three.js', 'WebGL', 'React', 'CSS Motion'],
    liveUrl: 'https://example.com',
    repoUrl: 'https://github.com/yourusername/project-two',
  },
  {
    id: 'project-three',
    index: '03',
    title: 'Project Title Three',
    category: 'Backend',
    year: '2025',
    role: 'Backend Developer',
    summary: 'A reliable API, automation pipeline, or data service built for clarity, safety, and predictable performance.',
    details:
      'Explain your schema design, validation strategy, error handling, and how you tested critical paths to keep the service dependable under real-world traffic.',
    highlights: [
      'Structured modular endpoints with strict input validation and clear responses.',
      'Improved query efficiency and added automated test coverage.',
      'Documented setup steps cleanly for quick teammate onboarding.',
    ],
    stack: ['Node.js', 'Express', 'SQL', 'Docker'],
    liveUrl: 'https://example.com',
    repoUrl: 'https://github.com/yourusername/project-three',
  },
  {
    id: 'project-four',
    index: '04',
    title: 'Project Title Four',
    category: 'Web Apps',
    year: '2024',
    role: 'Solo Builder',
    summary: 'A focused productivity utility or personal project born from curiosity and refined through iteration.',
    details:
      'Share the spark behind this project, how you scoped the MVP, and the practical lessons you took forward into your engineering practice.',
    highlights: [
      'Went from initial sketch to working prototype in X weeks.',
      'Clean local-first interactions with zero unnecessary friction.',
      'Iterated on interface clarity after gathering feedback from peers.',
    ],
    stack: ['TypeScript', 'Vite', 'React', 'Testing'],
    liveUrl: 'https://example.com',
    repoUrl: 'https://github.com/yourusername/project-four',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Languages',
    items: ['TypeScript', 'JavaScript', 'Python', 'HTML & CSS', 'SQL'],
  },
  {
    category: 'Frontend & Creative',
    items: ['React', 'Tailwind CSS', 'Three.js / WebGL', 'Accessible UI', 'Motion Design'],
  },
  {
    category: 'Backend & Data',
    items: ['Node.js', 'Express', 'REST APIs', 'Relational Databases', 'Authentication'],
  },
  {
    category: 'Workflow & Tools',
    items: ['Git & GitHub', 'Automated Testing', 'Vite', 'Figma', 'Cloud Deployment'],
  },
];

export const CO_CURRICULAR_DATA: CoCurricularItem[] = [
  {
    title: 'Club or Chapter Role Placeholder',
    organization: 'University Tech Society / Community',
    period: '20XX – 20XX',
    description:
      'Organized peer workshops, mentored new members, and helped host collaborative project showcases.',
  },
  {
    title: 'Hackathon or Competition Highlight',
    organization: 'Event Name Placeholder',
    period: '20XX',
    description:
      'Collaborated in a small multidisciplinary team to design, build, and pitch a working prototype under tight deadlines.',
  },
  {
    title: 'Volunteering & Creative Pursuit',
    organization: 'Initiative or Personal Interest',
    period: 'Ongoing',
    description:
      'Replace with music, design, sports, writing, open-source contributions, or community volunteering that rounds out your story.',
  },
];
