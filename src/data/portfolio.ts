import eventSyncPreview from '../../images/eventsync preview.png';
import bookBuddyPreview from '../../images/bookbuddy preview.png';
import hackHivePreview from '../../images/hackhive-preview.png';

export type StageId = 'caterpillar' | 'chrysalis' | 'emerging' | 'butterfly' | 'flight';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: 'Web Apps' | 'AI & RAG' | 'Collaboration';
  period: string;
  role: string;
  summary: string;
  previewImage: string;
  details: string;
  highlights: string[];
  stack: string[];
  liveUrl?: string;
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
  name: 'Rishitha Katragadda',
  shortMark: 'Rishitha Katragadda',
  title: 'Full-Stack Developer & Software Product Engineering Student',
  location: 'Bengaluru, India',
  email: 'rishithak2018@gmail.com',
  availability: 'Currently pursuing a B.Tech and building full-stack projects',
  tagline: 'Building thoughtful web applications, from polished interfaces to reliable backends.',
  bio: 'I’m a Software Product Engineering student at CHRIST (Deemed to be University), with hands-on experience building full-stack products and AI-powered applications. I enjoy turning complex workflows into useful, responsive experiences with React, Next.js, Node.js, and data-driven backends.',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Rishitha1512', handle: 'github.com/Rishitha1512' },
  ],
};

export const EXPERIENCE_DATA: ExperienceItem = {
  company: 'Morgan Stanley',
  role: 'Technology Apprentice',
  duration: '1 year',
  period: 'Aug 2025 – Aug 2026',
  location: 'Bengaluru · Hybrid',
  overview:
    'Built and modernized internal application experiences, contributing across React and TypeScript interfaces, REST API integrations, PostgreSQL, data visualization, and automated testing.',
  achievements: [
    'Migrated a legacy shell-based application into a modern React single-page application and worked with PostgreSQL.',
    'Converted 3 pages and a 50+ row table into visualizations, including an interactive scatter plot using Highcharts.',
    'Built a reusable date-range picker with URL persistence across 4 pages and achieved 80% test coverage across 6 pages using Vitest and Jest.',
  ],
  technologies: ['React', 'TypeScript', 'REST APIs', 'PostgreSQL', 'Highcharts', 'Vitest · Jest'],
};

export const EDUCATION_DATA = {
  degree: 'B.Tech in Software Product Engineering',
  institution: 'CHRIST (Deemed to be University)',
  period: '2024 – 2028',
  location: 'Bengaluru, Karnataka',
  result: 'CGPA: 10/10',
};

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'eventsync',
    index: '01',
    title: 'EventSync',
    category: 'Collaboration',
    period: 'Academic project',
    role: 'Co-developed',
    summary:
      'A campus event coordination app for organising volunteer boards, assigning duties, tracking progress, and chatting in real time.',
    previewImage: eventSyncPreview,
    details:
      'Co-developed EventSync, a full-stack platform that brings campus event organisers and volunteers together. Organisers create boards and assign duties; volunteers join with invitation codes and submit progress updates. PostgreSQL stores board, duty, update, and chat data, while board-level roles govern access.',
    highlights: [
      'Containerized the backend and PostgreSQL with Docker Compose, including a persistent database volume and health check.',
      'Implemented Google OAuth sign-in with backend verification and JWTs for protected REST endpoints and authenticated Socket.IO connections.',
      'Built real-time, board-scoped chat with Socket.IO and persistent PostgreSQL message history.',
      'Added board-based organiser and volunteer permissions, duty assignments, and progress history.',
    ],
    stack: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Docker', 'Docker Compose', 'Google OAuth', 'JWT', 'Socket.IO'],
    liveUrl: 'https://eventtracker-frontend-426m.onrender.com/',
    repoUrl: 'https://github.com/kalviumcommunity/2627SPR0I-EventTracker',
  },
  {
    id: 'hackhive',
    index: '02',
    title: 'HackHive',
    category: 'Web Apps',
    period: 'Oct 2026 – Nov 2026',
    role: 'Co-developed',
    summary:
      'A hackathon discovery and team-matching platform with GitHub-based skill extraction and private team workspaces.',
    previewImage: hackHivePreview,
    details:
      'Co-developed a full-stack platform that helps students find hackathons and teammates. It analyzes linked GitHub repositories to identify skills, matches students with teams, and supports applications and private workspaces. PostgreSQL functions and triggers enforce key membership and team-capacity rules.',
    highlights: [
      'Extracted and consolidated technical skills from GitHub repository metadata, languages, and dependencies.',
      'Enforced team capacity and single-team membership using PostgreSQL functions and triggers.',
      'Added database-backed per-user and global rate limits for GitHub API requests.',
      'Built private team workspaces with persistent real-time chat using Supabase Realtime.',
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Google OAuth'],
    liveUrl: 'https://hackhive-zeta.vercel.app/',
    repoUrl: 'https://github.com/Rishitha1512/HackHive',
  },
  {
    id: 'bookbuddy',
    index: '03',
    title: 'BookBuddy',
    category: 'AI & RAG',
    period: 'Jun 2026 – Jul 2026',
    role: 'Full-Stack Developer',
    summary:
      'An AI PDF assistant that answers document-specific questions with page-level citations and persistent chat history.',
    previewImage: bookBuddyPreview,
    details:
      'Built BookBuddy as a full-stack AI assistant for asking questions about PDFs. Its RAG pipeline extracts and chunks document text, stores embeddings in Qdrant, retrieves relevant passages, and uses Google Gemini to generate grounded answers with page-level citations. Clerk authentication keeps each user’s document library and conversations separate.',
    highlights: [
      'Implemented document-scoped retrieval, page-level source citations, and persistent per-document chat history.',
      'Added a 10 MB PDF upload limit, a 10-document library limit, and per-user chat usage restrictions.',
      'Created 6 Clerk-authenticated REST API endpoints for document upload, library management, and chat.',
      'Deployed the Next.js frontend to Vercel and the Express backend to Render.',
    ],
    stack: ['Next.js', 'TypeScript', 'Node.js', 'Express', 'LangChain', 'MongoDB', 'Qdrant', 'Gemini', 'Clerk', 'AWS S3'],
    liveUrl: 'https://ai-book-buddy-ten.vercel.app/',
    repoUrl: 'https://github.com/Rishitha1512/AI-Book-Buddy',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Languages',
    items: ['Python', 'Java', 'C++', 'JavaScript', 'TypeScript', 'SQL', 'HTML', 'CSS'],
  },
  {
    category: 'Frontend',
    items: ['React', 'Next.js', 'Tailwind CSS'],
  },
  {
    category: 'Backend & AI',
    items: ['Node.js', 'Express.js', 'REST APIs', 'Socket.IO', 'LangChain', 'Multer', 'RAG'],
  },
  {
    category: 'Databases & Authentication',
    items: ['PostgreSQL', 'MongoDB', 'Supabase', 'Qdrant', 'Clerk', 'Google OAuth', 'JWT', 'bcrypt'],
  },
  {
    category: 'Tools & Delivery',
    items: ['Git', 'GitHub', 'Docker', 'VS Code', 'Vercel', 'Render', 'Postman', 'Figma', 'Jira', 'Vitest', 'Jest'],
  },
];

export const CO_CURRICULAR_DATA: CoCurricularItem[] = [
  {
    title: 'Smart India Hackathon 2024',
    organization: 'Hackathon',
    period: '2024',
    description: 'Developed a chatbot-based ticketing system for government museums.',
  },
  {
    title: 'Certifications',
    organization: 'HackerRank',
    period: 'Problem Solving (Basic) · SQL (Basic)',
    description: 'Completed HackerRank certifications in foundational problem solving and SQL.',
  },
  {
    title: 'Model United Nations',
    organization: 'Extracurricular',
    period: 'Two conferences',
    description: 'Participated in two Model United Nations conferences.',
  },
];
