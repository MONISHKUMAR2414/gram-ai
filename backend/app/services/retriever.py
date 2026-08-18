from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.retrievers import BaseRetriever
from langchain_core.documents import Document
from pydantic import Field
from app.services.vector_store import search_similar
from app.config import get_settings

settings = get_settings()

_embeddings = None


def get_embeddings() -> HuggingFaceEmbeddings:
    global _embeddings
    if _embeddings is None:
        _embeddings = HuggingFaceEmbeddings(
            model_name=settings.EMBEDDING_MODEL,
            model_kwargs={"device": "cpu"},
        )
    return _embeddings


class QdrantRetriever(BaseRetriever):
    document_id: str | None = Field(default=None)
    top_k: int = Field(default=5)

    def _get_relevant_documents(self, query: str) -> list[Document]:
        embeddings = get_embeddings()
        query_embedding = embeddings.embed_query(query)

        results = search_similar(
            query_embedding=query_embedding,
            document_id=self.document_id,
            top_k=self.top_k,
        )

        docs = []
        for r in results:
            docs.append(
                Document(
                    page_content=r["content"],
                    metadata={
                        "document_id": r["document_id"],
                        "chunk_id": r.get("chunk_id", ""),
                        "score": r.get("score", 0),
                    },
                )
            )
        return docs
