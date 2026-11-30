import httpx

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.inference import generate
from app.style import StyleProfile, compile_style


app = FastAPI(
    title="StyleSlide API",
    description="Controllable language generation",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


class StyleInput(BaseModel):
    formality: int = Field(default=50, ge=0, le=100)
    verbosity: int = Field(default=50, ge=0, le=100)
    technical_depth: int = Field(default=50, ge=0, le=100)

    def to_profile(self) -> StyleProfile:
        return StyleProfile(**self.model_dump())


class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=10000)
    style: StyleInput = Field(default_factory=StyleInput)
    controlled: bool = True


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/compile")
def compile_profile(style: StyleInput):
    return {
        "instructions": compile_style(style.to_profile())
    }


@app.post("/generate")
def generate_response(request: GenerateRequest):
    prompt = request.prompt.strip()

    if not prompt:
        raise HTTPException(
            status_code=422,
            detail="Prompt cannot be empty.",
        )

    system = (
        compile_style(request.style.to_profile())
        if request.controlled
        else ""
    )

    try:
        result = generate(
            prompt=prompt,
            system=system,
        )

        return {
            **result,
            "controlled": request.controlled,
            "instructions": system,
        }

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="Model generation timed out.",
        )

    except httpx.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="Could not communicate with Ollama.",
        )
