import os
from groq import AsyncGroq

_client = None

def get_groq_client() -> AsyncGroq:
    global _client
    if _client is None:
        api_key = os.environ.get("GROQ_API_KEY", "")
        _client = AsyncGroq(api_key=api_key)
    return _client

MODEL = "llama-3.3-70b-versatile"