from pathlib import Path
from services.vector_store import get_store

DOCS_PATH = Path(__file__).parent / "medical_docs"
CHUNK_SIZE = 500


def chunk_text(text: str, chunk_size: int = CHUNK_SIZE) -> list[str]:
    """Split text into fixed-size chunks, always advancing forward."""
    chunks = []
    start = 0
    text_len = len(text)
    while start < text_len:
        end = min(start + chunk_size, text_len)
        chunk = text[start:end].strip()
        if len(chunk) > 40:
            chunks.append(chunk)
        start = end  # Always advance by chunk_size — no overlap, no backward movement
    return chunks


def ingest_if_empty():
    store = get_store()
    if store.count() > 0:
        print("Medical knowledge base already populated. Skipping ingestion.")
        return
    print("Populating medical knowledge base...")
    ingest_medical_knowledge()


def ingest_medical_knowledge():
    store = get_store()
    all_texts: list[str] = []
    all_metadatas: list[dict] = []
    for doc_path in sorted(DOCS_PATH.glob("*.txt")):
        text = doc_path.read_text(encoding="utf-8")
        chunks = chunk_text(text)
        for chunk in chunks:
            all_texts.append(chunk)
            all_metadatas.append({"source": doc_path.name})
        print(f"  Loaded {len(chunks)} chunks from {doc_path.name}")
    if all_texts:
        store.add_documents(all_texts, all_metadatas)
        print(f"Medical knowledge base ready with {len(all_texts)} chunks.")
    else:
        print("No documents found to ingest.")


if __name__ == "__main__":
    ingest_medical_knowledge()
