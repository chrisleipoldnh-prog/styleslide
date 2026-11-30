import time
import httpx

OLLAMA_URL = "http://localhost:11434/api/chat"
DEFAULT_MODEL = "phi4-mini:latest"


def generate(
    prompt: str,
    system: str = "",
    model: str = DEFAULT_MODEL,
) -> dict:
    messages = []

    if system:
        messages.append({
            "role": "system",
            "content": system,
        })

    messages.append({
        "role": "user",
        "content": prompt,
    })

    payload = {
        "model": model,
        "messages": messages,
        "stream": False,
        "options": {
            "temperature": 0.3,
        },
    }

    start = time.perf_counter()

    response = httpx.post(
        OLLAMA_URL,
        json=payload,
        timeout=120.0,
    )
    response.raise_for_status()

    data = response.json()

    return {
        "text": data["message"]["content"],
        "model": model,
        "latency_ms": round(
            (time.perf_counter() - start) * 1000
        ),
        "output_tokens": data.get("eval_count"),
    }


if __name__ == "__main__":
    from app.style import StyleProfile, compile_style

    profile = StyleProfile(
        formality=10,
        verbosity=10,
        technical_depth=10,
    )

    system = compile_style(profile)

    print("STYLE INSTRUCTIONS:")
    print(system)

    result = generate(
        prompt="Explain how neural networks learn.",
        system=system,
    )

    print("\nRESPONSE:")
    print(result["text"])
