import json
from pathlib import Path
from statistics import mean

from app.inference import generate
from app.style import StyleProfile, compile_style


PROMPTS = [
    "Explain how neural networks learn.",
    "Explain how boids produce flocking behavior.",
    "Explain the difference between rhythm and tempo.",
]

LEVELS = [None, 0, 50, 100]

results = []


def run_evaluation():
    total = len(PROMPTS) * len(LEVELS)
    count = 0

    for prompt in PROMPTS:
        for level in LEVELS:
            count += 1

            label = (
                "baseline" if level is None else str(level)
            )

            print(
                f"\n[{count}/{total}] Verbosity: {label}",
                flush=True,
            )
            print(prompt, flush=True)

            instructions = ""

            if level is not None:
                profile = StyleProfile(
                    formality=50,
                    verbosity=level,
                    technical_depth=50,
                )
                instructions = compile_style(profile)

            result = generate(
                prompt=prompt,
                system=instructions,
            )

            results.append({
                "prompt": prompt,
                "verbosity": level,
                "instructions": instructions,
                **result,
            })

            print(
                f"Tokens: {result['output_tokens']} | "
                f"Latency: {result['latency_ms']} ms",
                flush=True,
            )

            # Save after each generation.
            output = (
                Path(__file__).resolve().parent.parent
                / "experiments"
                / "results.json"
            )
            output.parent.mkdir(
                parents=True, exist_ok=True
            )
            output.write_text(
                json.dumps(results, indent=2),
                encoding="utf-8",
            )

    print("\n--- EVALUATION SUMMARY ---")

    for level in LEVELS:
        tokens = [
            r["output_tokens"]
            for r in results
            if r["verbosity"] == level
            and r["output_tokens"] is not None
        ]

        label = (
            "baseline" if level is None else str(level)
        )

        if tokens:
            print(
                f"Verbosity {label:>8}: "
                f"{mean(tokens):.1f} average tokens"
            )

    print("\nResults saved to experiments/results.json")


if __name__ == "__main__":
    run_evaluation()
