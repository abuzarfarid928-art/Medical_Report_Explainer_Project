import os
from pathlib import Path

BASE_DIR = Path(__file__).parent

UPLOAD_DIR = BASE_DIR / "uploads"
CHROMA_DB_PATH = BASE_DIR / "knowledge_base" / "chroma_db"
MEDICAL_DOCS_PATH = BASE_DIR / "knowledge_base" / "medical_docs"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
CHROMA_DB_PATH.mkdir(parents=True, exist_ok=True)

MAX_PDF_SIZE_MB = int(os.getenv("MAX_PDF_SIZE_MB", "10"))
MAX_PDF_SIZE_BYTES = MAX_PDF_SIZE_MB * 1024 * 1024

OPENAI_BASE_URL = os.getenv("AI_INTEGRATIONS_OPENAI_BASE_URL")
OPENAI_API_KEY = os.getenv("AI_INTEGRATIONS_OPENAI_API_KEY")
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-5.2")
