import chromadb
from chromadb.config import Settings
from config import CHROMA_DB_PATH

_client = None


def get_chroma_client() -> chromadb.PersistentClient:
    global _client
    if _client is None:
        _client = chromadb.PersistentClient(
            path=str(CHROMA_DB_PATH),
            settings=Settings(anonymized_telemetry=False),
        )
    return _client


def get_or_create_collection(name: str):
    client = get_chroma_client()
    return client.get_or_create_collection(
        name=name,
        metadata={"hnsw:space": "cosine"},
    )


def add_documents(collection, texts: list[str], ids: list[str], metadatas: list[dict]):
    collection.add(documents=texts, ids=ids, metadatas=metadatas)


def retrieve_relevant_chunks(collection, query: str, n_results: int = 6) -> list[str]:
    try:
        results = collection.query(
            query_texts=[query],
            n_results=min(n_results, collection.count()),
            include=["documents"],
        )
        return results["documents"][0] if results["documents"] else []
    except Exception:
        return []


def collection_is_empty(name: str) -> bool:
    try:
        col = get_or_create_collection(name)
        return col.count() == 0
    except Exception:
        return True
