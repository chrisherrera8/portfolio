import { EMAIL, PHONE, LINKEDIN, GITHUB } from './contacts';

// CV content shown in the overlay (components/CvModal.jsx). Edit text here.
export const CV = {
  name: 'Christian Herrera',
  contacts: [EMAIL, PHONE, LINKEDIN, GITHUB],
  summary:
    'Full-stack and backend engineer working mainly in Python and React. I build data platforms, internal tools and the Kubernetes environments they run on. Recent work covers Air Force test data, retail operations and AI assistants.',
  personalProjects: {
    bullets: [
      'Building Spotily, a Spotify web player that shows lyrics as you listen, with LRCLIB lookup and database caching.',
      'Building Proofpay, a PayPal hackathon web app that releases payment for a home-service job only after vision models review photos proving the work was done.',
      'Certified Kubernetes Administrator (CKA) exam: in progress.',
    ],
    stack: 'React, Spring Boot, FastAPI, PostgreSQL, Render, Cloudflare Workers',
  },
  // `projects` groups a job's bullets; a group with no `name` has no subheading.
  experience: [
    {
      title: 'Software Engineer',
      company: 'Enfuse',
      dates: 'Jul 2022 - Jul 2025',
      projects: [
        {
          name: 'Air Force test data platform',
          bullets: [
            'Designed and built centralized storage for test data from 3 Air Force facilities, loading about 100TB per month into Postgres with Airflow.',
            'Built a React dashboard and FastAPI backend where 200+ test engineers search, visualize and annotate results.',
            'Implemented OAuth 2.0 sign-in with Keycloak and role-based data access.',
            'Containerized the applications and deployed Kubernetes clusters with Ansible.',
            'Migrated the database from Postgres to Oracle and supported STIG assessments.',
          ],
        },
        {
          name: 'AI assistant environments',
          bullets: [
            'Migrated NVIDIA ACE from Azure to bare metal and ran Kubernetes for multiple clients.',
            'Integrated OpenAI for LLM responses and built custom React apps for clients.',
            'Owned and maintained a custom AI assistant in Canvas for a nursing program, guiding students through coursework within faculty-set guidelines.',
          ],
        },
        {
          name: 'Retail and computer vision',
          bullets: [
            'Built a vision pipeline that recommends products from retail entrance camera feeds.',
            'Moved applications from local Docker to Azure and integrated Azure authentication.',
            'Helped design stock and sales dashboards; built a real-time inventory demo.',
            'Created GitHub Actions pipelines to build and store application images.',
          ],
        },
        {
          name: 'Backstage plugins',
          bullets: [
            'Developed an open source React plugin that monitors Azure Spring Apps clusters.',
            'Developed a React plugin that helps teams set up private ChatGPT playgrounds.',
          ],
        },
      ],
      stack: 'Python, FastAPI, React, Airflow, Postgres, Oracle, Kafka, Kubernetes, Ansible, Azure, Claude',
    },
    {
      title: 'Software Developer',
      company: 'Mercury Insurance',
      dates: 'Jun 2021 - Jul 2022',
      projects: [
        {
          bullets: [
            'Enhanced a Django dashboard comparing underwriting policy changes with production.',
            'Helped maintain and extend an integration system that assesses risk in new applicants.',
            'Shipped underwriting policy changes across 5 lines of business, moving code through CI and helping UAT resolve issues before release.',
          ],
        },
      ],
      stack: 'Java, Python, Django, Jenkins',
    },
    {
      title: 'Software Engineer Intern',
      company: 'Vance and Hines',
      dates: 'Jun 2019 - Nov 2019',
      projects: [
        {
          bullets: [
            'Helped 100+ customers restore stable tuning configurations after data corruption.',
            'Analyzed 1,000+ user configurations with batch jobs to inform future releases.',
            'Integrated Bluetooth Low Energy for next-generation devices, improving stability.',
          ],
        },
      ],
      stack: 'Python, Bluetooth Low Energy',
    },
  ],
  education: {
    degree: 'BS in Computer Science',
    details: 'California State University, Long Beach · May 2020',
  },
  coreSkills: [
    'Backend services, APIs, data pipelines and scheduled batch processing',
    'React dashboards, internal tools and role-based access control',
    'Kubernetes environments, CI/CD and infrastructure automation',
  ],
  technology: [
    { group: 'Languages', items: 'Python, JavaScript, TypeScript, SQL' },
    { group: 'Backend', items: 'FastAPI, Django, OAuth 2.0, Keycloak' },
    { group: 'Data & Workflow', items: 'Postgres, Oracle, Redis, Airflow, Kafka' },
    { group: 'Cloud & Infrastructure', items: 'Kubernetes, Docker, Ansible, Azure, AWS, GitHub Actions, Jenkins' },
    { group: 'Other', items: 'React, Hugging Face, OpenAI, RAG systems, NVIDIA ACE' },
  ],
};
