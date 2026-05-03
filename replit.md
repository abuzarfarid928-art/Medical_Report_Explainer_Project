# Workspace

## Overview

pnpm workspace monorepo using TypeScript for the frontend and Python FastAPI for the backend. Full-stack Medical Report Explainer app powered by RAG (Retrieval-Augmented Generation).

## Stack

### Frontend (artifacts/medical-explainer)
- **Framework**: React + Vite (TypeScript)
- **Routing**: wouter
- **Styling**: Tailwind CSS, shadcn/ui components
- **Animations**: Framer Motion
- **HTTP client**: Axios (calls /api directly)
- **PDF upload**: react-dropzone
- **Markdown rendering**: react-markdown + remark-gfm
- **Notifications**: sonner
- **Icons**: lucide-react

### Backend (artifacts/api-server — Python FastAPI)
- **Framework**: FastAPI + Uvicorn
- **RAG System**:
  - ChromaDB (local persistent vector store with built-in ONNX embeddings)
  - LLM via OpenAI SDK pointing to Replit AI Integration proxy (`AI_INTEGRATIONS_OPENAI_BASE_URL`)
- **PDF extraction**: PyMuPDF (fitz)
- **Medical knowledge base**: 6 `.txt` documents covering CBC, lipids, diabetes, liver, kidneys, thyroid
- **In-memory report store**: UUID-keyed dict (session-scoped)

### Shared
- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Python version**: 3.12
- **TypeScript version**: 5.9
- **Database**: PostgreSQL + Drizzle ORM (available, not used by this app)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## API Endpoints

All endpoints served under `/api` path:
- `GET /api/healthz` — health check
- `POST /api/upload` — upload PDF, extract text, detect biomarkers
- `POST /api/explain` — auto-explain full report using RAG
- `POST /api/chat` — conversational Q&A about the report using RAG

## Medical Knowledge Base

Located in `artifacts/api-server/knowledge_base/medical_docs/`:
- `lab_reference_ranges.txt` — complete normal ranges for all common tests
- `cbc_guidelines.txt` — CBC interpretation guide
- `lipid_panel_guide.txt` — cholesterol and heart health guide
- `diabetes_markers.txt` — glucose, HbA1c, insulin resistance
- `liver_function_guide.txt` — liver enzymes, bilirubin, albumin
- `kidney_function_guide.txt` — creatinine, eGFR, electrolytes
- `thyroid_guidelines.txt` — TSH, T3, T4 interpretation

ChromaDB is populated on first startup and persisted in `knowledge_base/chroma_db/`.

## Environment Variables

- `AI_INTEGRATIONS_OPENAI_BASE_URL` — Replit AI Integration proxy URL (auto-provisioned)
- `AI_INTEGRATIONS_OPENAI_API_KEY` — Replit AI Integration API key (auto-provisioned)
- `LLM_MODEL` — LLM model to use (default: gpt-5.2)
- `MAX_PDF_SIZE_MB` — Max PDF upload size in MB (default: 10)

## Application Flow

1. User uploads a PDF lab report → `/api/upload` extracts text and detects biomarkers
2. App displays color-coded biomarker badges (NORMAL/HIGH/LOW/CRITICAL)
3. User clicks "Auto-Explain" → `/api/explain` runs RAG pipeline and returns AI explanation
4. User can ask follow-up questions → `/api/chat` runs conversational RAG

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
