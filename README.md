# Kamalesh V — Portfolio & RAG Assistant

My personal portfolio site with a built-in Q&A assistant that answers questions directly from my resume and project READMEs. The frontend is deployed on **Vercel**; the API and retrieval pipeline run separately on **Hugging Face Spaces**, backed by **Neon Postgres (`pgvector`)**, **Neon Object Storage (S3)**, and **Groq**.

<p align="left">
  <a href="https://myportfolio-new-pi.vercel.app/"><img src="https://img.shields.io/badge/Live_Site-myportfolio--new--pi.vercel.app-111111?style=flat-square&logo=vercel" alt="Live Site" /></a>
  <a href="https://huggingface.co/spaces/qweedsdcbb/Myportfolio_backend"><img src="https://img.shields.io/badge/Backend-HF_Spaces-FFD21E?style=flat-square&logo=huggingface&logoColor=000" alt="Backend" /></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=000" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=fff" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4-0EA5E9?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/FastAPI-Python_3.11-009688?style=flat-square&logo=fastapi&logoColor=fff" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Neon-Postgres_%2B_pgvector-00E599?style=flat-square&logo=postgresql&logoColor=000" alt="Neon pgvector" />
</p>

---

## System Overview

The browser only talks to **one URL** — the FastAPI backend on Hugging Face. Database credentials, S3 keys, Groq API keys, and the admin secret stay strictly on the server and are never bundled into the frontend.

```mermaid
flowchart LR
    U["Browser<br/>(React 19 on Vercel)"] -->|HTTPS / SSE| API["FastAPI Backend<br/>(Hugging Face Spaces)"]
    API -->|Pooled SQL + pgvector| DB["Neon Postgres<br/>(tables + 768-dim chunks)"]
    API -->|S3 API| S3["Neon Object Storage<br/>(project images + resume PDF)"]
    API -->|OpenAI-compatible API| LLM["Groq<br/>(gpt-oss-120b, gpt-oss-20b, prompt-guard-2-22m)"]
```

- **Vercel (`frontend/`):** Renders the UI, streams tokens over Server-Sent Events (SSE), and manages the Admin CMS interface.
- **Hugging Face Spaces (`backend/`):** Handles auth, rate limiting, document chunking, embeddings (`nomic-ai/nomic-embed-text-v1.5`), guardrails, and LLM streaming.
- **Neon Postgres (`pgvector`):** Stores `cms_components`, `projects`, `resume`, and the `documents` vector table (with hybrid cosine + full-text search).
- **Neon S3:** Hosts uploaded project cover images (immutable `Cache-Control` headers) and the current resume PDF.

---

## How the RAG Pipeline Works

There are two separate flows: **indexing** (when I save/update a project or resume) and **querying** (when a visitor asks a question).

### 1. Indexing Flow (Admin Dashboard → Neon)

```mermaid
flowchart TD
    A["Upload Resume PDF or Paste Project README"] --> B["Clean Text<br/>(de-hyphenate PDFs, normalize spacing)"]
    B --> C["Structure-Aware Chunking<br/>(preserve Markdown headers / PDF page numbers)"]
    C --> D["Add Context Prefix<br/>([Project: Title | Section] + 'search_document: ')"]
    D --> E["Embed with nomic-embed-text-v1.5<br/>(768-dim vectors)"]
    E --> F["Atomic Postgres Transaction<br/>(replace old chunks for that project only)"]
    F --> G["Neon documents table"]
```

What happens in each step:

1. **Text cleanup:** PDFs often break words across lines (`appli- cations`). Before splitting, those broken hyphens are stitched back together so retrieval doesn't miss keywords.
2. **Structure-aware splitting:** Project READMEs are split along Markdown headings so sections stay intact instead of cutting blindly in the middle of a paragraph. Resume chunks keep their page numbers.
3. **Context labels & `nomic` prefix:** Every chunk gets a short header (e.g. `[Project: DocuMind | Section: Architecture]`) plus the `"search_document: "` prefix that `nomic-embed-text-v1.5` expects during indexing.
4. **Atomic swap:** Old chunks for that specific project/resume are deleted and new ones are inserted inside a **single database transaction**. If anything fails mid-way, the old data stays untouched — no half-indexed state and no duplicate chunks.

---

### 2. Query Flow (Visitor Question → Streamed Answer)

```mermaid
flowchart TD
    Q["User sends message"] --> T0{"Tier 0: Local Checks<br/>(<1 ms, 0 DB, 0 tokens)"}
    T0 -->|"FAQ match (hi, who are you)"| FAQ["Instant static reply"]
    T0 -->|"Profanity / leetspeak / gibberish / injection"| BLK0["Instant refusal<br/>(0 citations)"]
    T0 -->|"Clean-looking question"| C{"RAM Cache Hit?"}
    C -->|"Yes"| FAST["Return cached answer"]
    C -->|"No"| P["Run in Parallel"]

    subgraph P["Tier 1 — Parallel (~0 ms added latency)"]
        direction LR
        G["llama-prompt-guard-2-22m<br/>(~100 ms jailbreak check)"]
        R["Hybrid Search on Neon<br/>(pgvector cosine + Postgres FTS)"]
    end

    G -->|"Flagged (>= 0.7)"| BLK1["Refusal before main LLM<br/>(0 main tokens, 0 citations)"]
    R --> E{"Top similarity < 0.62<br/>or < 2 chunks?"}
    E -->|"Yes"| EXP["Rewrite / expand query<br/>(gpt-oss-20b) + batch search"]
    E -->|"No"| CTX["Pack top chunks into<br/>XML-isolated prompt"]
    EXP --> CTX

    CTX --> LLM["Tier 2: Stream answer<br/>(gpt-oss-120b via SSE)"]
    LLM --> OUT["64-char holdback output check<br/>(scrub secrets / prompt leaks / XSS)"]
    OUT --> UI["Render markdown, citations,<br/>elapsed time, ~tokens & % match"]
```

Step by step, in plain words:

1. **Tier 0 — Cheap local checks (`<1 ms`, no DB, no LLM):**
   - Greetings and basic questions (*"hi"*, *"who are you"*, *"contact"*) return straight from a static FAQ map.
   - Obvious spam, keyboard-mash gibberish (`asdfghjkl`, `??????`), repeated characters, leetspeak profanity (`f*ck`, `sh1t`, `fuuuck`), and known injection patterns are blocked right here before touching Neon or Groq.
2. **RAM cache:** If the exact same normalized question was just answered in the same context, return it immediately without hitting the database or model again.
3. **Tier 1 — Parallel safety check + retrieval (`~0 ms` extra wait):**
   - While Neon runs hybrid search (~350 ms), Groq's tiny `meta-llama/llama-prompt-guard-2-22m` model checks the question (~100 ms) for subtle jailbreaks or prompt injections.
   - Because both run at the same time, legitimate visitors don't pay extra waiting time. If the guard flags the message (or if it times out, it fails open so real users aren't blocked), the main LLM is never called.
4. **Hybrid search (vectors + keywords):**
   - The query is embedded with `"search_query: "` to match the indexed `"search_document: "` vectors in Neon.
   - Results combine **cosine similarity** (semantic meaning) with **Postgres full-text search** (`websearch_to_tsquery` for exact tech names like `pgvector` or `FastAPI`).
   - If the top match is weak or too few chunks came back, `openai/gpt-oss-20b` generates a couple of alternate queries and runs them in a single batched SQL call.
5. **Prompt isolation:** Retrieved chunks are scrubbed for stray secrets or XML breakout tags and placed inside `<retrieved_context>` tags, separate from `<user_query>` and `<chat_history>`.
6. **Tier 2 — Streaming & output guardrail:**
   - `openai/gpt-oss-120b` streams tokens over SSE so text appears right away.
   - A 64-character holdback buffer checks output *before* bytes leave the server (scrubbing secrets, DSNs, system prompt leaks, or script tags).
7. **Response telemetry:** Each assistant message displays:
   - **Time taken** (e.g. `2.3s`)
   - **Estimated tokens** for that answer (`~63 tokens`)
   - **Top retrieval similarity** (`74% match`) — hidden on static FAQ replies and blocked messages.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 19, TypeScript, Vite 6 | Portfolio UI & Admin CMS |
| **Styling** | Tailwind CSS v4, Framer Motion, Lucide | Warm stone light theme, smoked-glass dark theme, animations |
| **Markdown** | `react-markdown`, `remark-gfm` | Render tables, code blocks, and formatted AI answers |
| **Backend API** | FastAPI, Python 3.11, `psycopg` v3, `boto3` | Stateless REST/SSE API, connection pooling, S3 uploads |
| **Database** | Neon Postgres + `pgvector` | Structured CMS data, 768-dim embeddings, full-text search |
| **Object Storage** | Neon S3-compatible bucket | Project cover images (`Cache-Control: immutable`) & resume PDF |
| **Embeddings** | `nomic-ai/nomic-embed-text-v1.5` | Local Hugging Face sentence-transformers (`transformers < 5`) |
| **LLM & Safety** | Groq (`openai/gpt-oss-120b`, `openai/gpt-oss-20b`, `llama-prompt-guard-2-22m`) | Answer streaming, query rewriting, tag suggestions, jailbreak checks |
| **Hosting** | Vercel (frontend) + Hugging Face Spaces Docker (backend) | Automatic deploys from `main` |

---

## Admin CMS Features

Protected behind constant-time secret verification and signed HMAC-SHA256 bearer tokens (24h TTL + logout revocation):

- **Resume & Knowledge Base:** Upload a PDF, watch live ingestion progress over SSE, and swap vectors atomically.
- **Projects:** Add/edit/delete projects, drag to reorder, upload images directly to Neon S3, and click **Auto-generate** beside the Tags field to pull 4–8 stack pills from the pasted README via `gpt-oss-120b`.
- **Hero, Architecture & Certifications:** Edit sections from Postgres. The Hero project count is always injected live by the backend so it never goes stale.

---

## Project Structure (Frontend)

```text
src/
├── config.ts                        # Single API_BASE_URL & media URL resolver
├── index.css                        # Theme tokens, glass/stone surfaces, cursor rules
├── lib/icons.ts                     # Shared Lucide icon map
├── data/portfolioData.ts            # Fallback static content during cold start
└── components/
    ├── layout/                      # Navbar, Footer
    ├── sections/                    # Hero, Skills, Projects, Certifications, Profile, Contact, AIChatModal
    ├── admin/                       # AdminDashboard + Hero / Architecture / Certifications editors
    └── ui/                          # Dialog, BlurFade, CustomCursor, Card, Button, Badge
```

---

## Local Development

```bash
# Install dependencies (npm or pnpm both work; pnpm-lock.yaml is gitignored for Vercel)
npm install

# Point to your backend (optional — defaults to the deployed HF Space)
echo "VITE_API_BASE_URL=https://qweedsdcbb-myportfolio-backend.hf.space" > .env

# Run dev server
npm run dev

# Production build check
npm run build
```

---

## Notes on Security & Performance

- **No secrets in the client:** Only `VITE_API_BASE_URL` lives in Vercel.
- **Zero hover-to-reveal delays:** Project cards render directly with `decoding="async"` and immutable S3 cache headers so original image quality is kept without repeat downloads.
- **Rate limiting:** Proxy-aware (`X-Forwarded-For` / `X-Real-IP`) limits protect `/api/chat`, `/api/auth/login`, and read endpoints.
