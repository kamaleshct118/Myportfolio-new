export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  longDescription: string;
  imageUrl: string;
  tags: string[];
  githubUrl: string;
  demoUrl?: string;
  highlights: string[];
  architectureNotes: string;
  featured: boolean;
}

export interface SkillCategory {
  title: string;
  description: string;
  skills: { name: string; level: number; tag: string; icon: string }[];
}

export interface QAPair {
  keywords: string[];
  question: string;
  answer: string;
  citations: string[];
}

export const DEVELOPER_INFO = {
  name: 'Kamalesh V',
  title: 'AI-Native Engineer & RAG Systems Specialist',
  location: 'Tamil Nadu, India',
  email: 'vkamalesh2006@gmail.com',
  github: 'https://github.com/kamaleshct118',
  linkedin: 'https://www.linkedin.com/in/kamalesh-vijayakumar-03946428b/',
  availability: 'Open for AI / RAG Engineering Roles & Consultations',
  summary:
    'My journey into Artificial Intelligence is driven by an endless curiosity to explore how machines can learn, reason, and create. I am deeply passionate about diving into the frontiers of AI, constantly learning and experimenting to build more intelligent systems. Every project is a new chapter in my continuous journey to turn complex concepts into accessible, real-world applications. If your team is building the future, I invite you to help this curious mind start a new journey with you.',
  stats: [
    { label: 'Engineering Projects', value: '4+' },
    { label: 'AI Architecture', value: 'RAG & Multi-Agent Systems' },
    { label: 'Vector Search', value: 'FAISS & ChromaDB' },
    { label: 'Backend Engineering', value: 'FastAPI & Node.js' },
  ],
  certifications: [
    {
      id: 'cert-1',
      title: 'Prompt Engineering',
      issuer: 'NavigateLabs',
      date: 'Jan 2026',
      imageUrl: '/assets/certifications/prompt.png',
      credentialUrl: '',
      context: 'Mastered advanced prompt design, few-shot learning, and chain-of-thought techniques to optimize LLM reasoning and output reliability for production systems.'
    },
    {
      id: 'cert-2',
      title: 'Retrieval-Augmented Generation (RAG)',
      issuer: 'NavigateLabs',
      date: 'Feb 2026',
      imageUrl: '/assets/certifications/rag.png',
      credentialUrl: '',
      context: 'Architected sophisticated RAG pipelines utilizing vector databases (FAISS, ChromaDB) and chunking strategies to provide accurate, grounded LLM responses from private datasets.'
    },
    {
      id: 'cert-3',
      title: 'Voice AI',
      issuer: 'NavigateLabs',
      date: 'March 2026',
      imageUrl: '/assets/certifications/voice.png',
      credentialUrl: '',
      context: 'Developed multimodal AI interactions integrating speech-to-text and text-to-speech models to create seamless, real-time conversational agents.'
    }
  ]
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: 'AI & Frameworks',
    description: '',
    skills: [
      { name: 'RAG Systems', level: 95, tag: 'Architecture', icon: 'Database' },
      { name: 'Multimodal & Voice AI', level: 90, tag: 'AI', icon: 'Activity' },
      { name: 'CrewAI & LangGraph', level: 90, tag: 'Multi-Agent', icon: 'Bot' },
      { name: 'LangChain', level: 88, tag: 'Framework', icon: 'Layers' },
    ],
  },
  {
    title: 'Programming Languages',
    description: '',
    skills: [
      { name: 'Python', level: 95, tag: 'AI/Backend', icon: 'Code' },
      { name: 'Java', level: 90, tag: 'Enterprise', icon: 'Coffee' },
      { name: 'C', level: 85, tag: 'Systems', icon: 'Terminal' },
    ],
  },
  {
    title: 'Backend & Web',
    description: '',
    skills: [
      { name: 'FastAPI', level: 95, tag: 'Async Python', icon: 'Server' },
      { name: 'Node.js', level: 85, tag: 'Runtime', icon: 'Box' },
    ],
  },
  {
    title: 'Databases & Vector Stores',
    description: '',
    skills: [
      { name: 'PostgreSQL & SQLite', level: 92, tag: 'Relational DB', icon: 'Database' },
      { name: 'FAISS', level: 90, tag: 'Vector Index', icon: 'Layers' },
      { name: 'ChromaDB', level: 88, tag: 'Vector Store', icon: 'Box' },
    ],
  },
  {
    title: 'Tools & Infrastructure',
    description: '',
    skills: [
      { name: 'Git & GitHub', level: 90, tag: 'VCS', icon: 'Github' },
      { name: 'Hugging Face', level: 88, tag: 'Inference', icon: 'Cpu' },
      { name: 'Groq/Nvidia/OpenRouter', level: 85, tag: 'API', icon: 'Globe' },
      { name: 'Supabase/Vercel/HF', level: 90, tag: 'Hosting', icon: 'Cloud' },
      { name: 'N8N', level: 85, tag: 'Automation', icon: 'Activity' },
    ],
  },
];

// Dummy PROJECTS_DATA has been removed. Projects are now fetched dynamically from the backend vector database (Supabase).

export const LOCAL_PROJECTS: Project[] = [
  {
    id: "local-aurum",
    title: "Aurum AI Jewellery Recommender",
    category: "AI",
    description: "An end-to-end multimodal jewellery recommender system powered by OpenAI CLIP, Gemini 2.5 Flash, and FAISS for visual similarity search and intent normalization.",
    longDescription: "Aurum is an end-to-end, production-grade multimodal jewellery recommender system powered by OpenAI CLIP, Google Gemini 2.5 Flash, and FAISS (Facebook AI Similarity Search). It enables instant visual similarity search, text query intent normalization, hand-drawn sketch parsing, and dynamic category constraint filtering across retail luxury product catalogs.",
    imageUrl: "/assets/projects/aurum.png",
    tags: ["React 18", "FastAPI", "FAISS", "Gemini 2.5 Flash", "OpenAI CLIP", "Multimodal AI"],
    githubUrl: "https://github.com/kamaleshct118/jwellery-Recomennder-System",
    highlights: ["Primary Architecture: Multimodal FAISS + CLIP", "Core Infrastructure: Gemini Intent Gateway", "Key Integration: 60FPS Glassmorphism React UI"],
    architectureNotes: "Designed as a production-grade system, Aurum utilizes Python, FastAPI, React, FAISS, and Gemini 2.5 to ensure scalable, high-fidelity multimodal vector search and sub-millisecond nearest-neighbor retrieval.",
    featured: true
  },
  {
    id: "local-enterprise-ai",
    title: "Enterprise AI Agentic RAG",
    category: "RAG",
    description: "An enterprise-grade Agentic RAG compliance platform built for robust document intelligence, policy enforcement, and autonomous reasoning.",
    longDescription: "A sophisticated Enterprise AI Agentic RAG platform designed to enforce strict compliance and policy standards. It leverages advanced Retrieval-Augmented Generation workflows to ensure accurate, grounded LLM responses derived from private enterprise datasets. Features a 5-node LangGraph State Machine and dual-provider LLM engine (Groq & NVIDIA NIM).",
    imageUrl: "/assets/projects/enterprise_ai.png",
    tags: ["React 19", "FastAPI", "LangGraph", "Agentic RAG", "ChromaDB", "Groq"],
    githubUrl: "https://github.com/kamaleshct118/Enterprise_AI",
    highlights: ["Primary Architecture: LangGraph State Machine", "Core Infrastructure: Hybrid RAG (ChromaDB + BM25)", "Key Integration: Neumorphic Design System"],
    architectureNotes: "Designed as a production-grade system, this Enterprise AI platform utilizes Python, FastAPI, and LangGraph to ensure scalable, high-fidelity performance and reliable data orchestration across secure enterprise ecosystems.",
    featured: true
  }
];

// AI_KNOWLEDGE_BASE removed. Chat queries are now fully handled dynamically via the backend vector store.
