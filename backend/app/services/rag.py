from app.config import get_settings
from app.services.retriever import QdrantRetriever
from app.services.chains import create_rag_chain, format_docs

settings = get_settings()


def build_sources(docs: list) -> list[dict]:
    return [
        {
            "content": doc.get("content", "")[:200] + "..." if len(doc.get("content", "")) > 200 else doc.get("content", ""),
            "document_id": doc.get("document_id", ""),
            "score": doc.get("score", 0),
            "citation": f"[{i}]",
        }
        for i, doc in enumerate(docs, 1)
    ]


def get_retriever(document_id: str | None = None) -> QdrantRetriever:
    return QdrantRetriever(document_id=document_id, top_k=settings.RAG_TOP_K)


def rag_query(query: str, document_id: str | None = None) -> dict:
    retriever = get_retriever(document_id)
    docs = retriever.invoke(query)

    if not docs:
        return {
            "answer": "I don't have any relevant information to answer this question. Please upload relevant documents first.",
            "sources": [],
            "has_context": False,
        }

    rag_chain = create_rag_chain(retriever)
    answer = rag_chain.invoke(query)

    sources = [
        {
            "content": doc.page_content[:200] + "..." if len(doc.page_content) > 200 else doc.page_content,
            "document_id": doc.metadata.get("document_id", ""),
            "score": doc.metadata.get("score", 0),
            "citation": f"[{i}]",
        }
        for i, doc in enumerate(docs, 1)
    ]

    return {
        "answer": answer,
        "sources": sources,
        "has_context": True,
    }
