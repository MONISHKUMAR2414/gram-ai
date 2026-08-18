from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableLambda
from langchain_openai import ChatOpenAI
from app.config import get_settings

settings = get_settings()

RAG_SYSTEM_PROMPT = """You are GramAI, an AI assistant that answers questions about government schemes, agricultural programs, and healthcare information for Indian citizens and farmers.

Rules:
- Answer ONLY based on the provided context. If the context doesn't contain the answer, say "I don't have enough information to answer this question."
- Be concise and direct. Use simple language.
- When citing information, reference the source document using [1], [2], etc.
- If multiple sources support your answer, cite all relevant ones.
- For government schemes, include eligibility criteria and benefits when available.
- For agricultural queries, provide practical, actionable advice."""

RAG_USER_PROMPT = """Context:
{context}

Question: {question}

Answer:"""


def get_rag_prompt() -> ChatPromptTemplate:
    return ChatPromptTemplate.from_messages([
        ("system", RAG_SYSTEM_PROMPT),
        ("user", RAG_USER_PROMPT),
    ])


def format_docs(docs: list) -> str:
    parts = []
    for i, doc in enumerate(docs, 1):
        doc_name = doc.metadata.get("document_id", "Unknown")[:8]
        parts.append(f"[Source {i}: doc-{doc_name}...]\n{doc.page_content}")
    return "\n\n".join(parts)


def get_llm():
    if not settings.OPENAI_API_KEY:
        return None
    return ChatOpenAI(
        model=settings.OPENAI_MODEL,
        api_key=settings.OPENAI_API_KEY,
        base_url=settings.OPENAI_BASE_URL,
        temperature=0.3,
        max_tokens=1024,
    )


class MockRAGChain:
    def __init__(self, retriever):
        self.retriever = retriever

    def invoke(self, query: str) -> str:
        docs = self.retriever.invoke(query)
        if not docs:
            return "I don't have any relevant information to answer this question."
        context = format_docs(docs)
        return (
            f"[MOCK MODE - No OpenAI API key configured]\n\n"
            f"Found {len(docs)} relevant source(s). Add OPENAI_API_KEY to .env for AI-generated answers.\n\n"
            f"Retrieved context:\n{context[:600]}..."
        )


def create_rag_chain(retriever):
    llm = get_llm()
    prompt = get_rag_prompt()

    if llm is None:
        return MockRAGChain(retriever)

    return (
        {"context": retriever | format_docs, "question": RunnablePassthrough()}
        | prompt
        | llm
        | StrOutputParser()
    )
