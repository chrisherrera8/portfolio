import { EMAIL, PHONE, LINKEDIN, GITHUB } from './contacts';

// CV content shown in the overlay (components/CvModal.jsx). Edit text here.
// Keep it in step with the resume PDF (components/static_files/Resume.pdf).
export const CV = {
  name: 'Christian Herrera',
  contacts: [EMAIL, PHONE, LINKEDIN, GITHUB],
  personalProjects: {
    stack: 'React, Spring Boot, FastAPI, PostgreSQL, Render, Cloudflare Workers',
    bullets: [
      'Building Spotily, a Spotify web player that displays synced lyrics as users listen, using the LRCLIB API and database caching.',
      'Building Proofpay - a PayPal hackathon web app - releases payment for a home-service job only after proof that the work was done through photos reviewed by vision models.',
      'Certified Kubernetes Administrator (CKA) exam - In progress',
    ],
  },
  // `projects` groups a job's bullets; a group with no `name` has no subheading.
  experience: [
    {
      title: 'Software Engineer',
      company: 'Enfuse',
      dates: 'July 2022 - July 2025',
      stack: 'React, FastAPI, Postgres, Airflow, Keycloak, Kafka, Hugging Face, RAG, Kubernetes, Ansible, Azure, Claude',
      projects: [
        {
          name: 'AI Services',
          bullets: [
            "Built a graph RAG assistant in Canvas that answered nursing students' questions about their program, including the ingestion endpoint professors used to add knowledge base content.",
            "Built an evaluation harness for the nursing program's AI avatar that measured answer accuracy, using an LLM judge to score each response against validated answers.",
            'Integrated OpenAI and ElevenLabs into the assistant’s existing conversation flow to generate responses, and generate audio to support AI avatars for different clients.',
            'Fine-tuned Hugging Face vision models to classify shopper demographics, reaching 86–88% accuracy from about 800 in-store camera images expanded with synthetic data.',
            'Designed and implemented a computer vision pipeline that processed live in-store camera feeds with in house trained models into real-time product recommendations for a retail store.',
          ],
        },
        {
          name: 'Air Force Test Data Storage Platform',
          bullets: [
            'Built the platform’s dashboard where 200+ test engineers search, visualize, and annotate test results.',
            "Built the FastAPI service behind the dashboard, with endpoints for searching test data, loading results for visualization, and saving engineers' annotations.",
            'Designed and built centralized storage for test data pipelines from 3 Air Force facilities; scheduled pipelines picked up incoming test files, processed them, and loaded them into the database — about 100TB per month.',
            'Implemented the platform’s authentication flow and defined RBAC access policies that scoped engineers across facilities to their authorized test data.',
            'Containerized the platform’s applications and owned cluster provisioning, including the runbooks that let the platform be installed in air-gapped Air Force environments.',
          ],
        },
      ],
    },
    {
      title: 'Software Developer',
      company: 'Mercury Insurance',
      dates: 'June 2021 - July 2022',
      stack: 'Java, Python, Django, Jenkins',
      projects: [
        {
          bullets: [
            'Maintained and extended a release-analysis dashboard that ran production data against new underwriting rules to forecast business impact.',
            'Implemented business-requested underwriting policy changes across 5 lines of business and shipped them to production, partnering with UAT and business analysts to resolve discrepancies before release.',
          ],
        },
      ],
    },
    {
      title: 'Intern Software Engineer',
      company: 'Vance and Hines',
      dates: 'June 2019 - November 2019',
      stack: 'Python, Django, Bluetooth Low Energy (BLE)',
      projects: [
        {
          bullets: [
            'Validated data transmission across system components to identify and report bugs.',
            'Enhanced internal testing tools with GUI applications for monitoring live motorcycle telemetry data.',
            'Integrated Bluetooth Low Energy (BLE) into the testing tools in Python to support a next-generation device prototype.',
          ],
        },
      ],
    },
  ],
  technicalSkills: [
    { group: 'Languages and Frameworks', items: 'TypeScript, JavaScript, React, Python, SQL, FastAPI, Django, Airflow' },
    { group: 'DevOps', items: 'Kubernetes, Docker, GitHub Actions, Jenkins, Ansible, Azure' },
    { group: 'Others', items: 'Kafka, Redis, Postgres, Oracle, OAuth 2.0, Hugging Face, OpenAI, NVIDIA ACE' },
  ],
  education: {
    degree: 'Bachelors of Science in Computer Science',
    details: 'California State University, Long Beach · May 2020',
  },
};
