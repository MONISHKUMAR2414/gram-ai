from typing import Optional, TypedDict


class GraphState(TypedDict, total=False):
    question: str
    document_id: Optional[str]
    domain: str
    retrieved_docs: list[dict]
    reranked_docs: list[dict]
    answer: str
    sources: list[dict]
    validation: str
    error: str
