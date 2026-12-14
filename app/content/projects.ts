import type { Project } from '../lib/content-types.ts';

export const projects: readonly Project[] = [
  {
    slug: 'customer-support-crm', title: 'Customer support CRM', category: 'Internal tools · Edmicro', year: '2026 — Present',
    tracks: ['Full Stack'],
    featured: true,
    summary: 'An internal CRM in Edmicro’s Digital School admin portal. The customer support team can look up customer records, handle requests and schedule callbacks from a shared inbox.',
    stack: ['React', 'TypeScript', 'C#', '.NET', 'REST APIs', 'Mantine', 'Zustand'],
    features: [
      { title: 'Customer history', description: 'Opening a conversation brings up contact details, labels, notes and previous exchanges with the customer.' },
      { title: 'Ticket handling', description: 'Agents can assign an owner, update the status, attach files and reply to emails directly from a ticket.' },
      { title: 'Scheduled callbacks', description: 'From a conversation, agents choose a time, assign a teammate, set a reminder and record what to discuss on the call.' },
    ],
    links: [],
    evidence: [],
  },
  {
    slug: 'cf-chat', title: 'CF Chat', category: 'Internal inbox · Edmicro', year: '2026 — Present', tracks: ['Full Stack', 'AI'],
    featured: true,
    summary: "CF Chat combines Zalo messages and questions from the exam support widget in one inbox. Staff can claim conversations, reply and hand them off to teammates.",
    stack: ["Next.js","SSE","Webhooks","Cloudflare Workers","Durable Objects","D1","R2"],
    features: [
      { title: "Bring channels together", description: "A webhook brings Zalo messages into the same inbox as exam support chats. Agents can filter by channel and see who is waiting for a reply." },
      { title: "Hand off a conversation", description: "Agents claim a conversation from the queue, add labels or internal notes and reassign it when needed. The conversation history stays with the thread." },
      { title: "Deliver live updates", description: "Server-sent events keep the inbox up to date without a page refresh. D1 stores conversation records and R2 stores images and attachments." },
    ],
    links: [],
    evidence: [{
      kind: 'design-artboard',
      label: 'View inbox design',
      asset: '/images/projects/cf-chat-inbox-design.jpg',
      width: 1440,
      height: 2301,
      provenance: 'CF Chat design canvas export, 2026-12-09.',
    }],
  },
  {
    slug: 'cognitive-atelier', title: 'Cognitive Atelier', category: 'AI learning platform', year: '2026 — Present', tracks: ['Full Stack', 'AI'],
    featured: true,
    summary: "Cognitive Atelier turns study materials into a personal learning space. Learners can ask questions, follow citations back to the source and practice with flashcards or quizzes.",
    stack: ["React","Vite","FastAPI","Qdrant","MongoDB","SSE"],
    features: [
      { title: "Choose the sources", description: "Learners organize materials into notebooks by topic and select which documents to use for a conversation or practice session." },
      { title: "Check an answer", description: "Qdrant combines semantic search with BM25 keyword matching. The chatbot uses the retrieved passages to answer questions and links back to the sources for review." },
      { title: "Plan the next review", description: "Learners generate flashcards and quizzes from selected documents. The SM-2 algorithm schedules each card according to how well the learner recalls it." },
    ],
    links: [{ label: 'Live Demo', url: 'https://cognitive-atelier-omega.vercel.app/' }],
    evidence: [
      {
        kind: 'app-capture',
        label: 'Study roadmap · preview',
        asset: '/images/projects/cognitive-roadmap.jpg',
        width: 1440,
        height: 900,
        provenance: 'Cognitive Atelier local visual inspection.',
      },
      {
        kind: 'app-capture',
        label: 'Classroom workspace · demo data',
        asset: '/images/projects/cognitive-classes.png',
        width: 1440,
        height: 1000,
        provenance: 'Built app with in-memory classroom API and fixture accounts.',
      },
      {
        kind: 'app-capture',
        label: 'Reading exercise · sample quiz',
        asset: '/images/projects/cognitive-quiz.png',
        width: 1440,
        height: 1000,
        provenance: 'Cognitive Atelier end-to-end test capture.',
      },
    ],
  },
  {
    slug: 'multi-camera-tracking', title: 'Multi-camera tracking', category: 'Computer vision · Video search', year: '2026 — Present', tracks: ['AI', 'Full Stack'],
    featured: false,
    summary: "The system searches multiple video feeds for possible appearances of the same person. A timeline lets viewers compare footage across cameras and review the route in sequence.",
    stack: ["DeepStream","Triton","TensorRT","YOLOv8","OSNet","Kafka","Qdrant","PostgreSQL","React","FastAPI","WebSocket"],
    features: [
      { title: "Process video streams", description: "DeepStream ingests multiple feeds. YOLOv8 detects people in each frame and a tracker links consecutive appearances within a single camera view." },
      { title: "Find visual matches", description: "OSNet represents appearance as a vector. Qdrant retrieves similar observations for a viewer to compare across camera angles." },
      { title: "Reconstruct the route", description: "The application pairs matches with timestamps and camera records in PostgreSQL. A React dashboard receives events over WebSocket to update the trajectory." },
    ],
    links: [{ label: 'GitHub', url: 'https://github.com/dungvu242k3/Intelligent-Multi-Camera-Person-Tracking-Video-Search-System' }],
    evidence: [{
      kind: 'architecture',
      label: 'System architecture in the repository README',
      href: 'https://github.com/dungvu242k3/Intelligent-Multi-Camera-Person-Tracking-Video-Search-System#readme',
      provenance: 'Public repository README, Architecture Overview.',
    }],
  },
];
