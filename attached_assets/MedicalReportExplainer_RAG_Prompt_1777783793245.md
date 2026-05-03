# 🏥 Medical Report Explainer — RAG-Based AI System
## Detailed Build Prompt

---

## 🎯 Project Overview

Build a **production-grade, full-stack Medical Report Explainer** powered by a **RAG (Retrieval-Augmented Generation)** system. The application allows patients, doctors, and clinics to upload lab reports (PDF) and receive **simple, accurate, human-readable explanations** of their medical data — powered by AI.

Inspired by real-world tools like:
- **Nabla Copilot** — AI medical documentation assistant
- **Glass Health** — AI clinical decision support
- **Google's Med-PaLM** — medical question answering with retrieval
- **Mendel.ai** — clinical NLP + RAG over patient records

The system goes beyond simple Q&A — it retrieves from a **curated medical knowledge base** (clinical guidelines, normal ranges, terminology) and generates **contextually grounded, safe, simple-language explanations**.

---

## 🛠️ Tech Stack

### ⚛️ Frontend — React Only (Strictly)
- **React.js** (Vite)
- **Tailwind CSS** — styling
- **Framer Motion** — animations and transitions
- **Axios** — HTTP requests to Python backend
- **React Dropzone** — drag-and-drop PDF upload
- **React Markdown** — render AI responses with formatting
- **React Hot Toast** — notifications
- **Lucide React** — icons

### 🐍 Backend — Python Only (Strictly)
- **FastAPI** — REST API framework (async, fast, modern)
- **Uvicorn** — ASGI server
- **Python-Multipart** — file upload handling
- **PyMuPDF (fitz)** — PDF text extraction
- **python-dotenv** — environment variable management
- **CORS Middleware** — allow React frontend requests
- **Pydantic** — request/response validation

### 🧠 RAG System — Python Only (Strictly)
- **LangChain** — RAG orchestration framework
- **LangChain-Community** — document loaders, text splitters
- **ChromaDB** — local vector store (persistent)
- **HuggingFace Sentence Transformers** — `all-MiniLM-L6-v2` for embeddings (free, local)
- **OpenAI API / Groq API** — LLM for generation (GPT-4o or LLaMA-3 via Groq)
- **tiktoken** — token counting and chunking

### 🗄️ Storage
- **ChromaDB** (local persistent vector store) — for medical knowledge base embeddings
- **Local filesystem** — temporary uploaded PDF storage
- *(Optional)* **MongoDB** — store chat history, uploaded reports metadata, user sessions

---

## 🗂️ Project Folder Structure

```
medical-report-explainer/
│
├── frontend/                          # React App (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── HeroSection.jsx
│   │   │   ├── UploadCard.jsx         # PDF drag-and-drop upload
│   │   │   ├── ChatInterface.jsx      # Question + Answer UI
│   │   │   ├── ReportViewer.jsx       # Extracted text preview
│   │   │   ├── ExplainCard.jsx        # AI explanation display
│   │   │   ├── MetricBadge.jsx        # Normal/High/Low badge per biomarker
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── Footer.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Explainer.jsx          # Main app page
│   │   │   └── About.jsx
│   │   ├── hooks/
│   │   │   ├── useUpload.js
│   │   │   └── useChat.js
│   │   ├── api/
│   │   │   └── apiClient.js           # Axios instance
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── backend/                           # Python FastAPI Backend
│   ├── main.py                        # FastAPI app entry point
│   ├── routers/
│   │   ├── upload.py                  # /api/upload endpoint
│   │   ├── explain.py                 # /api/explain endpoint
│   │   └── chat.py                    # /api/chat endpoint
│   ├── services/
│   │   ├── pdf_extractor.py           # PyMuPDF PDF text extraction
│   │   ├── rag_engine.py              # RAG pipeline (core)
│   │   ├── vector_store.py            # ChromaDB init + operations
│   │   ├── embeddings.py              # HuggingFace embeddings setup
│   │   ├── llm_client.py              # LLM API (OpenAI/Groq)
│   │   └── report_parser.py           # Extract biomarkers + values
│   ├── knowledge_base/
│   │   ├── ingest.py                  # Script to ingest medical docs
│   │   ├── medical_docs/              # Raw medical knowledge documents
│   │   │   ├── lab_reference_ranges.txt
│   │   │   ├── cbc_guidelines.txt
│   │   │   ├── lipid_panel_guide.txt
│   │   │   ├── diabetes_markers.txt
│   │   │   ├── liver_function_guide.txt
│   │   │   ├── kidney_function_guide.txt
│   │   │   └── thyroid_guidelines.txt
│   │   └── chroma_db/                 # Persistent ChromaDB storage
│   ├── uploads/                       # Temp storage for uploaded PDFs
│   ├── utils/
│   │   └── helpers.py
│   ├── .env
│   ├── requirements.txt
│   └── config.py
│
└── README.md
```

---

## 🧠 RAG System Architecture (Python — Core)

### How the RAG Pipeline Works (Step-by-Step)

```
User uploads PDF report
        ↓
[PDF Extractor] — PyMuPDF extracts raw text from report
        ↓
[Report Parser] — Identifies biomarkers (e.g., Cholesterol: 220 mg/dL)
        ↓
[Query Builder] — Constructs semantic queries from biomarkers
        ↓
[Embeddings] — HuggingFace embeds the query
        ↓
[ChromaDB Retrieval] — Retrieves top-k relevant medical knowledge chunks
        ↓
[Prompt Builder] — Combines: report text + retrieved chunks + user question
        ↓
[LLM Generation] — GPT-4o / LLaMA-3 generates simple explanation
        ↓
[Response] — Structured JSON: explanation + risk flags + recommendations
```

---

### 📄 `services/pdf_extractor.py`

```python
"""
PDF Text Extraction using PyMuPDF (fitz)
- Handles scanned PDFs (with fallback warning)
- Extracts tables and structured text
- Cleans extracted text
"""
import fitz  # PyMuPDF
import re
from pathlib import Path

def extract_text_from_pdf(pdf_path: str) -> dict:
    """
    Extract and clean text from a medical report PDF.
    Returns: { "text": str, "pages": int, "success": bool }
    """
    doc = fitz.open(pdf_path)
    full_text = ""
    
    for page_num in range(len(doc)):
        page = doc[page_num]
        text = page.get_text("text")  # Plain text extraction
        full_text += f"\n--- Page {page_num + 1} ---\n{text}"
    
    doc.close()
    
    # Clean text: remove excessive whitespace, special chars
    cleaned = re.sub(r'\n{3,}', '\n\n', full_text).strip()
    
    return {
        "text": cleaned,
        "pages": len(doc),
        "success": bool(cleaned),
        "char_count": len(cleaned)
    }
```

---

### 📄 `services/report_parser.py`

```python
"""
Medical Report Parser
Extracts biomarkers, values, units, and reference ranges from raw text.
Classifies each as: NORMAL | HIGH | LOW | CRITICAL
"""
import re
from dataclasses import dataclass
from typing import Optional

@dataclass
class Biomarker:
    name: str
    value: float
    unit: str
    reference_range: str
    status: str  # NORMAL | HIGH | LOW | CRITICAL
    raw_line: str

# Common biomarker patterns in lab reports
BIOMARKER_PATTERNS = [
    r'(?P<name>[\w\s]+)\s+(?P<value>\d+\.?\d*)\s+(?P<unit>[\w/]+)\s+(?P<ref>[\d\.\-]+)',
    r'(?P<name>[\w\s]+):\s*(?P<value>\d+\.?\d*)\s*(?P<unit>[\w/μ]+)',
]

def parse_biomarkers(text: str) -> list[Biomarker]:
    """
    Parse biomarker data from extracted PDF text.
    Returns list of Biomarker objects with status classification.
    """
    # Implementation: regex-based extraction + rule-based status classification
    biomarkers = []
    lines = text.split('\n')
    
    for line in lines:
        for pattern in BIOMARKER_PATTERNS:
            match = re.search(pattern, line, re.IGNORECASE)
            if match:
                # Parse and classify the biomarker
                # ... (full implementation)
                pass
    
    return biomarkers

def get_risk_summary(biomarkers: list[Biomarker]) -> dict:
    """Summarize risk levels across all biomarkers."""
    return {
        "critical": [b for b in biomarkers if b.status == "CRITICAL"],
        "high": [b for b in biomarkers if b.status == "HIGH"],
        "low": [b for b in biomarkers if b.status == "LOW"],
        "normal": [b for b in biomarkers if b.status == "NORMAL"],
    }
```

---

### 📄 `services/vector_store.py`

```python
"""
ChromaDB Vector Store Setup and Operations
- Persistent local storage
- Medical knowledge base collection
- Report-specific temporary collection
"""
import chromadb
from chromadb.config import Settings
from pathlib import Path

CHROMA_PATH = Path("knowledge_base/chroma_db")

def get_chroma_client() -> chromadb.Client:
    """Initialize persistent ChromaDB client."""
    return chromadb.PersistentClient(
        path=str(CHROMA_PATH),
        settings=Settings(anonymized_telemetry=False)
    )

def get_or_create_collection(client: chromadb.Client, name: str):
    """Get or create a ChromaDB collection."""
    return client.get_or_create_collection(
        name=name,
        metadata={"hnsw:space": "cosine"}  # Cosine similarity
    )

def add_documents(collection, texts: list[str], ids: list[str], metadatas: list[dict]):
    """Add documents to a ChromaDB collection."""
    collection.add(
        documents=texts,
        ids=ids,
        metadatas=metadatas
    )

def retrieve_relevant_chunks(collection, query: str, n_results: int = 5) -> list[str]:
    """
    Retrieve top-k relevant chunks from ChromaDB for a given query.
    Returns list of document strings.
    """
    results = collection.query(
        query_texts=[query],
        n_results=n_results,
        include=["documents", "distances", "metadatas"]
    )
    return results["documents"][0] if results["documents"] else []
```

---

### 📄 `services/embeddings.py`

```python
"""
HuggingFace Sentence Transformer Embeddings
Using: all-MiniLM-L6-v2 (free, fast, local — no API key needed)
"""
from langchain_community.embeddings import HuggingFaceEmbeddings

def get_embeddings():
    """
    Load HuggingFace sentence transformer embeddings.
    Model: all-MiniLM-L6-v2 — optimized for semantic similarity.
    Downloads automatically on first run (~80MB).
    """
    return HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={"device": "cpu"},
        encode_kwargs={"normalize_embeddings": True}
    )
```

---

### 📄 `services/rag_engine.py` — Core RAG Pipeline

```python
"""
CORE RAG ENGINE
Orchestrates the full Retrieval-Augmented Generation pipeline:
1. Embed the user's question
2. Retrieve relevant medical knowledge from ChromaDB
3. Build prompt with context
4. Generate explanation with LLM
5. Return structured response
"""
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_core.prompts import ChatPromptTemplate
from services.vector_store import get_chroma_client, get_or_create_collection, retrieve_relevant_chunks
from services.llm_client import get_llm
from services.pdf_extractor import extract_text_from_pdf
from services.report_parser import parse_biomarkers, get_risk_summary

# System prompt for medical explanation
MEDICAL_EXPLAINER_SYSTEM_PROMPT = """
You are a friendly, expert medical report explainer. Your role is to explain medical lab reports 
in simple, clear language that a patient with no medical background can understand.

STRICT RULES:
1. Always explain what each biomarker measures in plain English
2. Clearly state if a value is NORMAL, HIGH, or LOW
3. Explain what HIGH or LOW values might indicate (without diagnosing)
4. Always recommend consulting a doctor for medical decisions
5. Never make definitive diagnoses
6. Use analogies and simple language
7. Be reassuring but honest about concerning values
8. Base your explanation ONLY on the provided medical context and report data

CONTEXT FROM MEDICAL KNOWLEDGE BASE:
{retrieved_context}

PATIENT'S LAB REPORT DATA:
{report_text}
"""

HUMAN_PROMPT = """
Patient's Question: {question}

Please provide:
1. A simple explanation of the relevant test results
2. What the values mean (normal/high/low)
3. What might cause abnormal values (if any)
4. Simple lifestyle or follow-up recommendations
5. A reminder to consult their doctor

Use simple language. Avoid medical jargon. Be empathetic and clear.
"""

class MedicalRAGEngine:
    def __init__(self):
        self.client = get_chroma_client()
        self.knowledge_collection = get_or_create_collection(
            self.client, "medical_knowledge"
        )
        self.llm = get_llm()
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=50,
            separators=["\n\n", "\n", ". ", " "]
        )

    def explain_report(self, report_text: str, question: str) -> dict:
        """
        Main RAG pipeline: given a report and question, return an explanation.
        """
        # Step 1: Parse biomarkers from report
        biomarkers = parse_biomarkers(report_text)
        risk_summary = get_risk_summary(biomarkers)

        # Step 2: Build semantic query from question + biomarker context
        semantic_query = f"{question} {' '.join([b.name for b in biomarkers[:5]])}"

        # Step 3: Retrieve relevant medical knowledge chunks
        retrieved_chunks = retrieve_relevant_chunks(
            self.knowledge_collection,
            query=semantic_query,
            n_results=5
        )
        retrieved_context = "\n\n".join(retrieved_chunks)

        # Step 4: Build prompt
        prompt = ChatPromptTemplate.from_messages([
            ("system", MEDICAL_EXPLAINER_SYSTEM_PROMPT),
            ("human", HUMAN_PROMPT)
        ])

        # Step 5: Generate explanation
        chain = prompt | self.llm
        response = chain.invoke({
            "retrieved_context": retrieved_context,
            "report_text": report_text[:3000],  # Truncate for context window
            "question": question
        })

        return {
            "explanation": response.content,
            "biomarkers": [vars(b) for b in biomarkers],
            "risk_summary": {
                "critical_count": len(risk_summary["critical"]),
                "high_count": len(risk_summary["high"]),
                "low_count": len(risk_summary["low"]),
                "normal_count": len(risk_summary["normal"]),
            },
            "sources_used": len(retrieved_chunks),
            "retrieved_context_preview": retrieved_context[:500]
        }

    def auto_explain(self, report_text: str) -> dict:
        """
        Auto-explain the full report without a specific question.
        Generates a complete summary of all findings.
        """
        default_question = (
            "Please explain all the test results in this report. "
            "Tell me which values are normal, which are high or low, "
            "and what I should know about my health from this report."
        )
        return self.explain_report(report_text, default_question)
```

---

### 📄 `knowledge_base/ingest.py` — Medical Knowledge Base Ingestion

```python
"""
KNOWLEDGE BASE INGESTION SCRIPT
Run once to populate ChromaDB with medical reference documents.
Chunks documents → generates embeddings → stores in ChromaDB.

Usage: python knowledge_base/ingest.py
"""
from pathlib import Path
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import TextLoader, DirectoryLoader
from services.vector_store import get_chroma_client, get_or_create_collection, add_documents
import uuid

DOCS_PATH = Path("knowledge_base/medical_docs")

def ingest_medical_knowledge():
    """
    Load all .txt files from medical_docs/, split into chunks,
    generate embeddings, and store in ChromaDB.
    """
    print("📚 Loading medical knowledge documents...")

    # Load all text files
    loader = DirectoryLoader(str(DOCS_PATH), glob="*.txt", loader_cls=TextLoader)
    documents = loader.load()

    print(f"✅ Loaded {len(documents)} documents")

    # Split into chunks
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50
    )
    chunks = splitter.split_documents(documents)
    print(f"✅ Created {len(chunks)} chunks")

    # Store in ChromaDB
    client = get_chroma_client()
    collection = get_or_create_collection(client, "medical_knowledge")

    texts = [chunk.page_content for chunk in chunks]
    ids = [str(uuid.uuid4()) for _ in chunks]
    metadatas = [{"source": chunk.metadata.get("source", "unknown")} for chunk in chunks]

    add_documents(collection, texts, ids, metadatas)
    print(f"✅ Ingested {len(chunks)} chunks into ChromaDB")
    print("🏥 Medical knowledge base ready!")

if __name__ == "__main__":
    ingest_medical_knowledge()
```

---

### 📄 Medical Knowledge Base Documents to Create

Create these `.txt` files inside `knowledge_base/medical_docs/`:

#### `lab_reference_ranges.txt`
Complete reference ranges for all common biomarkers:
- CBC (Complete Blood Count): WBC, RBC, Hemoglobin, Hematocrit, Platelets
- Lipid Panel: Total Cholesterol, LDL, HDL, Triglycerides
- Metabolic Panel: Glucose, HbA1c, Creatinine, BUN, eGFR
- Liver Function: ALT, AST, Alkaline Phosphatase, Bilirubin, Albumin
- Thyroid: TSH, T3, T4
- Include: normal ranges, high/low implications, units

#### `cbc_guidelines.txt`
- What each CBC test measures
- Causes of high/low WBC (infection, anemia, leukemia risk)
- Hemoglobin and anemia explanation
- Platelet disorders
- Written in plain English + clinical context

#### `lipid_panel_guide.txt`
- LDL ("bad cholesterol") vs HDL ("good cholesterol")
- Cardiovascular risk thresholds (ACC/AHA guidelines)
- Triglyceride danger zones
- What diet/lifestyle affects lipids

#### `diabetes_markers.txt`
- Fasting glucose interpretation
- HbA1c: prediabetes (5.7–6.4%), diabetes (≥6.5%)
- Insulin resistance markers
- Risk factors and lifestyle recommendations

#### `liver_function_guide.txt`
- ALT/AST elevation causes (fatty liver, hepatitis, medications)
- Bilirubin and jaundice connection
- Albumin and liver synthetic function

#### `kidney_function_guide.txt`
- Creatinine and eGFR for kidney filtering rate
- CKD staging by eGFR
- BUN/Creatinine ratio
- What damages kidneys

#### `thyroid_guidelines.txt`
- TSH interpretation (hypothyroidism vs hyperthyroidism)
- Symptoms mapped to lab values
- T3/T4 relationship with TSH

---

## 🌐 FastAPI Backend Endpoints

### `main.py` Entry Point
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import upload, explain, chat

app = FastAPI(title="Medical Report Explainer API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api")
app.include_router(explain.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
```

---

### Endpoint 1: `POST /api/upload`
**Purpose:** Upload a PDF report → extract text → return extracted content

**Request:** `multipart/form-data` — `file: PDF`

**Response:**
```json
{
  "report_id": "uuid-string",
  "extracted_text": "Patient Name: John...\nCholesterol: 220 mg/dL...",
  "pages": 2,
  "char_count": 1540,
  "biomarkers_detected": [
    { "name": "Cholesterol", "value": 220, "unit": "mg/dL", "status": "HIGH" },
    { "name": "Hemoglobin", "value": 13.5, "unit": "g/dL", "status": "NORMAL" }
  ]
}
```

---

### Endpoint 2: `POST /api/explain`
**Purpose:** Auto-explain the full report (no question needed)

**Request:**
```json
{
  "report_id": "uuid-string",
  "report_text": "extracted text from report..."
}
```

**Response:**
```json
{
  "explanation": "Your cholesterol level of 220 mg/dL is slightly above the normal range...",
  "risk_summary": {
    "critical_count": 0,
    "high_count": 1,
    "low_count": 0,
    "normal_count": 8
  },
  "sources_used": 5,
  "disclaimer": "This is an AI-generated explanation. Please consult your doctor."
}
```

---

### Endpoint 3: `POST /api/chat`
**Purpose:** Ask a specific question about the uploaded report

**Request:**
```json
{
  "report_text": "extracted report text...",
  "question": "Is my cholesterol high?",
  "chat_history": [
    { "role": "user", "content": "What is my glucose level?" },
    { "role": "assistant", "content": "Your glucose is 95 mg/dL which is normal..." }
  ]
}
```

**Response:**
```json
{
  "answer": "Yes, your cholesterol at 220 mg/dL is slightly above the ideal level of below 200 mg/dL...",
  "relevant_biomarkers": ["Cholesterol", "LDL", "HDL"],
  "sources_used": 4
}
```

---

## ⚛️ React Frontend — Detailed Component Specs

### Design Style
- **Color Palette:** Clean clinical white (#FFFFFF) + soft blue (#3B82F6) + mint green (#10B981) for normal values, red (#EF4444) for high, yellow (#F59E0B) for borderline
- **Typography:** `Inter` font — clean, medical-grade look
- **Vibe:** Calm, trustworthy, professional — NOT clinical cold — warm and patient-friendly
- **Animations:** Framer Motion — smooth upload transitions, explanation fade-in, chat slide-up

---

### Page: `Explainer.jsx` — Main App Flow

**Step 1 — Upload Phase:**
- Large drag-and-drop zone with dashed border
- "Drop your lab report PDF here" with medical icon
- File size limit: 10MB
- On drop → show file name + loading spinner → call `POST /api/upload`
- On success → transition to Step 2

**Step 2 — Report Preview Phase:**
- Show detected biomarkers as colored badge cards:
  - 🔴 `CRITICAL` — red badge
  - 🟠 `HIGH` — orange badge
  - 🟡 `LOW` — yellow badge
  - 🟢 `NORMAL` — green badge
- Show extracted text in a scrollable panel
- Button: `[🔍 Auto-Explain This Report]` → calls `POST /api/explain`

**Step 3 — Explanation Phase:**
- AI explanation displayed in a clean card with React Markdown
- Risk summary bar: shows count of Critical / High / Low / Normal values
- Suggested questions panel (clickable chips):
  - "Is my cholesterol high?"
  - "Do I have signs of diabetes?"
  - "Is my kidney function normal?"
  - "Should I be worried about my liver?"
  - "What does my blood count mean?"

**Step 4 — Chat Phase:**
- Chat interface: user types custom question → AI answers using RAG
- Persistent chat history (within session)
- Each AI message shows "Sources: X medical documents referenced"
- Typing indicator animation while loading

---

### Component: `MetricBadge.jsx`
```jsx
// Displays each biomarker with color-coded status
// Props: { name, value, unit, status, referenceRange }
// status: "NORMAL" | "HIGH" | "LOW" | "CRITICAL"
```

### Component: `ExplainCard.jsx`
```jsx
// Renders AI explanation as formatted markdown
// Shows: explanation text + disclaimer + sources count
// Animate in with Framer Motion fadeInUp
```

### Component: `ChatInterface.jsx`
```jsx
// Full chat UI: message history + input box + send button
// Suggested question chips above input
// Auto-scroll to latest message
// Shows loading dots while waiting for API
```

---

## 📦 `requirements.txt`

```txt
fastapi==0.111.0
uvicorn[standard]==0.30.0
python-multipart==0.0.9
pymupdf==1.24.5
langchain==0.2.5
langchain-community==0.2.5
langchain-openai==0.1.9
chromadb==0.5.3
sentence-transformers==3.0.1
openai==1.35.3
python-dotenv==1.0.1
pydantic==2.7.4
tiktoken==0.7.0
```

---

## 🔐 `.env` File

```env
# LLM Provider (choose one)
OPENAI_API_KEY=sk-your-openai-key
# OR
GROQ_API_KEY=gsk_your-groq-key

# LLM Model
LLM_MODEL=gpt-4o
# OR for Groq: llama3-70b-8192

# App Config
MAX_PDF_SIZE_MB=10
UPLOAD_DIR=uploads/
CHROMA_DB_PATH=knowledge_base/chroma_db/
```

---

## ✨ Animation Specifications (Framer Motion)

| Element | Animation |
|---|---|
| Upload zone (idle) | Gentle pulse border glow |
| File drop success | Scale-up + green flash |
| Biomarker badges | Stagger fade-in from left |
| Explanation card | FadeIn + slideUp (0.4s) |
| Chat messages | Slide-in from bottom |
| Loading spinner | Rotating medical cross icon |
| Risk summary bar | Animated width fill |
| Suggested chips | Stagger bounce-in |

---

## 🚀 Setup & Run Instructions

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# First time: ingest medical knowledge base
python knowledge_base/ingest.py

# Start backend
uvicorn main:app --reload --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## ⚠️ Medical Disclaimer (Must Include in UI)

> "This tool provides AI-generated explanations of medical reports for educational purposes only. It does not constitute medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider for medical decisions."

Display this disclaimer:
- In the app footer (always visible)
- Below every AI-generated explanation card
- On first upload (modal popup, user must accept)

---

## 💰 Monetization Features to Build

- **Clinic Dashboard:** Upload multiple patient reports, save history
- **API Access:** Clinics/labs integrate via REST API (rate-limited tiers)
- **Report History:** Save and revisit past explanations (MongoDB)
- **White-label:** Custom branding for diagnostic lab clients
- **Premium:** More detailed explanations, PDF report download with annotations

---

## 📝 Final Build Instructions

> Build this system in the following order:
> 1. Set up FastAPI backend with `/api/upload` endpoint first — test PDF extraction works
> 2. Run `ingest.py` to populate the ChromaDB medical knowledge base
> 3. Build and test the RAG engine in isolation (`rag_engine.py`) with a sample report
> 4. Add `/api/explain` and `/api/chat` endpoints
> 5. Build the React frontend — start with Upload → Preview → Explain flow
> 6. Add the chat interface last
> 7. Connect frontend to backend via Axios
> 8. Add Framer Motion animations as the final layer
>
> The RAG system quality depends entirely on the medical knowledge base content. Invest time writing detailed, accurate `medical_docs/*.txt` files — this is what gets retrieved and grounds the AI explanations.

---

*Prompt crafted for Medical Report Explainer RAG System — May 2026*
