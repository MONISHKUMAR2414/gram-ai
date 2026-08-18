from openai import OpenAI
from app.config import get_settings

settings = get_settings()

_client = None


def get_client() -> OpenAI | None:
    if not settings.OPENAI_API_KEY:
        return None
    global _client
    if _client is None:
        _client = OpenAI(api_key=settings.OPENAI_API_KEY, base_url=settings.OPENAI_BASE_URL)
    return _client


def generate_answer(system_prompt: str, user_prompt: str) -> str:
    client = get_client()
    if client is None:
        return _mock_answer(user_prompt)

    response = client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.3,
        max_tokens=1024,
    )
    return response.choices[0].message.content or ""


def generate_answer_with_history(messages: list[dict]) -> str:
    client = get_client()
    if client is None:
        last_msg = messages[-1]["content"] if messages else ""
        return _mock_answer(last_msg)

    response = client.chat.completions.create(
        model=settings.OPENAI_MODEL,
        messages=messages,
        temperature=0.3,
        max_tokens=1024,
    )
    return response.choices[0].message.content or ""


def _mock_answer(query: str) -> str:
    return (
        f"[MOOD MODE - No OpenAI API key configured]\n\n"
        f"I found relevant context for your question, but I cannot generate an AI answer "
        f"without an OpenAI API key. Please add your key to the .env file:\n\n"
        f"OPENAI_API_KEY=sk-your-key-here\n\n"
        f"Your query was: {query[:100]}..."
    )
