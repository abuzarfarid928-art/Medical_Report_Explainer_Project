import math
import re
from collections import Counter


class SimpleTextSearch:
    def __init__(self):
        self.documents: list[dict] = []

    def _tokenize(self, text: str) -> list[str]:
        return re.findall(r'\b[a-z]{2,}\b', text.lower())

    def add_documents(self, texts: list[str], metadatas: list[dict] | None = None):
        if metadatas is None:
            metadatas = [{} for _ in texts]
        for text, meta in zip(texts, metadatas):
            tokens = Counter(self._tokenize(text))
            self.documents.append({"text": text, "metadata": meta, "tokens": tokens})

    def count(self) -> int:
        return len(self.documents)

    def _idf(self, word: str) -> float:
        df = sum(1 for doc in self.documents if word in doc["tokens"])
        if df == 0:
            return 0.0
        return math.log((len(self.documents) + 1) / (df + 1)) + 1.0

    def search(self, query: str, n: int = 6) -> list[str]:
        if not self.documents:
            return []
        query_tokens = self._tokenize(query)
        if not query_tokens:
            return [doc["text"] for doc in self.documents[:n]]

        scores: list[float] = []
        for doc in self.documents:
            total = sum(doc["tokens"].values()) or 1
            score = 0.0
            for token in query_tokens:
                tf = doc["tokens"].get(token, 0) / total
                score += tf * self._idf(token)
            scores.append(score)

        top = sorted(range(len(scores)), key=lambda i: scores[i], reverse=True)[:n]
        return [self.documents[i]["text"] for i in top if scores[i] > 0]


_store = SimpleTextSearch()


def get_store() -> SimpleTextSearch:
    return _store
