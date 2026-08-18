import logging
import time

from app.config import get_settings
from app.services.graph_state import GraphState
from app.services.intent import classify_intent
from app.services.retriever import QdrantRetriever
from app.services.rag import build_sources
from app.services.chains import format_docs
from app.services.llm import generate_answer

logger = logging.getLogger(__name__)
settings = get_settings()

DOMAIN_PROMPTS = {
    "government": "You are a government scheme assistant. Focus on eligibility, benefits, application process, and required documents. Be precise about conditions and exclusions.",
    "agriculture": "You are an agricultural expert assistant. Focus on crops, farming practices, weather impact, inputs, and relevant schemes for farmers. Give practical, actionable advice.",
    "healthcare": "You are a healthcare information assistant. Focus on symptoms, treatment options, prevention, nutrition, and relevant health schemes. Include a clear disclaimer that this is general information, not medical advice.",
    "general": "You are a general assistant. Answer the question using the provided context only. If not enough information, say so clearly.",
}

NO_DOCS_ANSWER = "I don't have any relevant information to answer this question. Please upload relevant documents first."


def logging_time() -> float:
    return time.perf_counter()


def elapsed_ms(start: float) -> int:
    return int((time.perf_counter() - start) * 1000)


def classify_node(state: GraphState) -> dict:
    domain = classify_intent(state.get("question", ""))
    logger.info("Intent classified as: %s", domain)
    return {"domain": domain}


def retrieve_node(state: GraphState) -> dict:
    retriever = QdrantRetriever(
        document_id=state.get("document_id"),
        top_k=settings.RAG_TOP_K,
    )
    docs = retriever.invoke(state.get("question", ""))

    retrieved = [
        {
            "content": doc.page_content,
            "document_id": doc.metadata.get("document_id", ""),
            "chunk_id": doc.metadata.get("chunk_id", ""),
            "score": doc.metadata.get("score", 0),
        }
        for doc in docs
    ]
    return {"retrieved_docs": retrieved}


def rerank_node(state: GraphState) -> dict:
    docs = state.get("retrieved_docs", [])
    scored = sorted(docs, key=lambda d: d.get("score", 0), reverse=True)
    return {"reranked_docs": scored}


def generate_node(state: GraphState) -> dict:
    from langchain_core.documents import Document

    docs = state.get("reranked_docs", []) or state.get("retrieved_docs", [])

    if not docs:
        return {"answer": NO_DOCS_ANSWER, "sources": []}

    domain = state.get("domain", "general")
    question = state.get("question", "")
    context = format_docs(
        [
            Document(
                page_content=d.get("content", ""),
                metadata={
                    "document_id": d.get("document_id", ""),
                    "chunk_id": d.get("chunk_id", ""),
                    "score": d.get("score", 0),
                },
            )
            for d in docs
        ]
    )

    system_prompt = (
        settings.RAG_SYSTEM_PROMPT
        + "\n\n"
        + DOMAIN_PROMPTS.get(domain, DOMAIN_PROMPTS["general"])
    )
    user_prompt = (
        f"Domain: {domain}\n\n"
        f"Context:\n{context}\n\n"
        f"Question: {question}\n\n"
        f"Answer:"
    )

    answer = generate_answer(system_prompt, user_prompt)
    sources = build_sources(docs)
    return {"answer": answer, "sources": sources}


def validate_node(state: GraphState) -> dict:
    answer = state.get("answer", "")
    sources = state.get("sources", [])

    if not sources or not answer:
        return {"validation": "unsupported"}

    if "[MOCK" in answer:
        return {"validation": "mock"}

    return {"validation": "verified"}


def build_graph():
    from langgraph.graph import StateGraph, START, END

    builder = StateGraph(GraphState)

    builder.add_node("classify", classify_node)
    builder.add_node("retrieve", retrieve_node)
    builder.add_node("rerank", rerank_node)
    builder.add_node("generate", generate_node)
    builder.add_node("validate", validate_node)

    builder.add_edge(START, "classify")
    builder.add_edge("classify", "retrieve")
    builder.add_edge("retrieve", "rerank")
    builder.add_edge("rerank", "generate")
    builder.add_edge("generate", "validate")
    builder.add_edge("validate", END)

    return builder.compile()


_graph = None


def get_graph():
    global _graph
    if _graph is None:
        _graph = build_graph()
    return _graph


def graph_query(question: str, document_id: str | None = None) -> dict:
    start = logging_time()
    graph = get_graph()
    initial_state = GraphState(question=question, document_id=document_id)
    result = graph.invoke(initial_state)

    return {
        "answer": result.get("answer", NO_DOCS_ANSWER),
        "sources": result.get("sources", []),
        "has_context": bool(result.get("sources")),
        "domain": result.get("domain", "general"),
        "validation": result.get("validation", "unknown"),
        "latency_ms": elapsed_ms(start),
    }