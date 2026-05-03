import uuid
from pathlib import Path
from services.vector_store import get_or_create_collection, add_documents, collection_is_empty

DOCS_PATH = Path(__file__).parent / "medical_docs"
CHUNK_SIZE = 600
CHUNK_OVERLAP = 80


def chunk_text(text: str, chunk_size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> list[str]:
    chunks = []
    start = 0
    while start < len(text):
        end = min(start + chunk_size, len(text))
        last_period = text.rfind(".", start, end)
        last_newline = text.rfind("\n", start, end)
        split_at = max(last_period, last_newline)
        if split_at <= start:
            split_at = end
        chunks.append(text[start:split_at].strip())
        start = split_at - overlap
    return [c for c in chunks if len(c) > 50]


def ingest_if_empty():
    if not collection_is_empty("medical_knowledge"):
        print("Medical knowledge base already populated. Skipping ingestion.")
        return
    print("Populating medical knowledge base...")
    ingest_medical_knowledge()


def ingest_medical_knowledge():
    collection = get_or_create_collection("medical_knowledge")
    all_texts = []
    all_ids = []
    all_metadatas = []
    for doc_path in DOCS_PATH.glob("*.txt"):
        text = doc_path.read_text(encoding="utf-8")
        chunks = chunk_text(text)
        for chunk in chunks:
            all_texts.append(chunk)
            all_ids.append(str(uuid.uuid4()))
            all_metadatas.append({"source": doc_path.name})
        print(f"  Loaded {len(chunks)} chunks from {doc_path.name}")
    if all_texts:
        add_documents(collection, all_texts, all_ids, all_metadatas)
        print(f"Medical knowledge base ready with {len(all_texts)} chunks.")
    else:
        print("No documents found to ingest.")


if __name__ == "__main__":
    ingest_medical_knowledge()
