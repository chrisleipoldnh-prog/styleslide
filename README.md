# StyleSlide
[![CI](https://github.com/chrisleipoldnh-prog/styleslide/actions/workflows/ci.yml/badge.svg)](https://github.com/chrisleipoldnh-prog/styleslide/actions/workflows/ci.yml)

**An interactive control layer for language model generation.**

StyleSlide explores an alternative to conventional prompting by separating user intent from communication preferences. Users manipulate linguistic attributes through a dedicated visual interface and observe their effects on locally generated LLM responses.

![StyleSlide workspace](docs/screenshot.png)

## Motivation

Natural-language interfaces require users to express both their task and their communication preferences through a single prompt.

StyleSlide investigates whether explicit, parameterized controls can provide a more intuitive and predictable way to influence language generation.

This project builds upon my graduate research in text style transfer and my interest in human–AI interaction.

## Features

- Independent controls for formality, verbosity, and technical depth.
- Local LLM inference through Ollama.
- Deterministic compilation of style profiles into model instructions.
- Side-by-side baseline and style-conditioned generation.
- Output token counts, latency measurements, and comparative metrics.
- Inspectable system instructions.
- Automated NLP evaluation and compiler tests.

## Architecture

```text
User Task + Style Profile
           |
           v
    React / TypeScript
           |
           v
       FastAPI
           |
           v
  Style Instruction Compiler
           |
           v
        Ollama
           |
           v
 Generated Text + Metrics
```

The style compiler is independent of the inference layer, allowing future control mechanisms to be introduced without redesigning the user interface.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, FastAPI, Pydantic |
| Inference | Ollama, Phi-4 Mini |
| HTTP Client | HTTPX |
| Testing | Pytest |
| Styling | CSS |
| Rendering | React Markdown |

## NLP Evaluation

### Research Question

Can measurable linguistic instructions improve verbosity control compared with qualitative style descriptions?

### Methodology

Two compiler versions were evaluated using the same three prompts, model, and generation settings.

- V1: Qualitative instructions, such as requesting a brief or comprehensive response.
- V2: Operational instructions containing explicit word-count and sentence-count targets.

Each version generated responses under four conditions: an uncontrolled baseline and verbosity settings of 0, 50, and 100.

Formality and technical depth were held constant at 50 for all controlled generations.

A total of 24 responses were collected.

### Results

Mean output token counts:

| Verbosity | V1 | V2 |
|---|---:|---:|
| Baseline | 304.7 | 394.3 |
| Low (0) | 314.3 | 30.0 |
| Medium (50) | 302.3 | 257.0 |
| High (100) | 388.7 | 497.3 |

### Key Findings

- Monotonic verbosity control improved from one of three topics to three of three topics.
- Average low-verbosity output length decreased by 90.5% between compiler versions.
- Six of nine V2 controlled responses fell within their requested word-count limits or ranges.
- All medium-verbosity responses exceeded their requested word-count range.

These results suggest that operational linguistic constraints can provide more predictable directional control than qualitative instructions alone.

However, directional controllability does not guarantee exact calibration.

### Limitations

This was an exploratory experiment involving three prompts, one model, and one generation per condition in each version.

The experiment does not establish statistical significance, cross-model generalization, or independent control of generated linguistic attributes.

Formality and technical depth were implemented but not empirically evaluated.

Word-count instructions are soft constraints rather than guaranteed output limits. Style conditioning also does not guarantee factual accuracy.

Raw experimental results are available in `experiments/`.

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 22.12+ (development tested with Node 22)
- Ollama

Install the generation model if it is not already available:

```bash
ollama pull phi4-mini
```

Ensure Ollama is running.

### Backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```cmd
.venv\Scripts\activate.bat
```

On macOS or Linux:

```bash
source .venv/bin/activate
```

Install dependencies and start the API:

```bash
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

API documentation: http://127.0.0.1:8000/docs

### Frontend

In a separate terminal, from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

### Testing

From the backend directory with the virtual environment activated:

```bash
python -m pytest tests -v
```

The test suite contains 16 tests covering profile validation, instruction mapping, deterministic compilation, and compiler-level attribute independence.

### Reproducing the Evaluation

```bash
cd backend
python evaluate.py
```

The script evaluates the current compiler and writes generated responses and metrics to `experiments/results.json`.

Archived results from both compiler versions are preserved separately.

## Future Research

- Repeated sampling and cross-model benchmarking.
- Linguistic evaluation of formality and technical depth.
- Cross-attribute interference and control calibration.
- Example-based style conditioning.
- Activation steering and learned style representations.
- Reusable communication profiles for enterprise AI applications.

## Project Context

StyleSlide is an independent applied NLP and fullstack engineering experiment exploring more intuitive interfaces for controlling intelligent systems.
