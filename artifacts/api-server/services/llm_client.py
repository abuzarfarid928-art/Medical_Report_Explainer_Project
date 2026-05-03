from openai import OpenAI
from config import OPENAI_BASE_URL, OPENAI_API_KEY, LLM_MODEL

_client = None


def get_llm_client() -> OpenAI:
    global _client
    if _client is None:
        kwargs = {}
        if OPENAI_API_KEY:
            kwargs["api_key"] = OPENAI_API_KEY
        if OPENAI_BASE_URL:
            kwargs["base_url"] = OPENAI_BASE_URL
        _client = OpenAI(**kwargs)
    return _client


def generate_response(messages: list[dict], max_tokens: int = 2048) -> str:
    client = get_llm_client()
    response = client.chat.completions.create(
        model=LLM_MODEL,
        messages=messages,
        max_completion_tokens=max_tokens,
        temperature=0.3,
    )
    return response.choices[0].message.content or ""
