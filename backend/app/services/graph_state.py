from typing import Annotated, Optional, TypedDict
from langgraph.graph import add_messages
from langchain_core.messages import AnyMessage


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
    messages: Annotated[list[AnyMessage], add_messages]
