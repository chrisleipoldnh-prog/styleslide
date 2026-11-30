import { useState } from "react";
import { generateResponse } from "./api";
import type { StyleProfile, GenerationResult } from "./api";
import "./App.css";

const dimensions = [
  {
    key: "formality",
    label: "Formality",
    low: "Casual",
    high: "Formal",
  },
  {
    key: "verbosity",
    label: "Verbosity",
    low: "Concise",
    high: "Comprehensive",
  },
  {
    key: "technical_depth",
    label: "Technical depth",
    low: "Intuitive",
    high: "Expert",
  },
] as const;

function App() {
  const [prompt, setPrompt] = useState(
    "Explain how neural networks learn."
  );

  const [style, setStyle] = useState<StyleProfile>({
    formality: 50,
    verbosity: 25,
    technical_depth: 25,
  });

  const [result, setResult] =
    useState<GenerationResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      setResult(await generateResponse(prompt, style));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Generation failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <header>
        <h1>StyleSlide</h1>
        <p>Direct control over language generation.</p>
      </header>

      <section>
        <h2>Your task</h2>
        <textarea
          aria-label="Your task"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
          maxLength={10000}
          disabled={loading}
        />
      </section>

      <section>
        <h2>Communication controls</h2>

        {dimensions.map((dimension) => (
          <div className="control" key={dimension.key}>
            <label htmlFor={dimension.key}>
              {dimension.label}
              <span>{style[dimension.key]}</span>
            </label>

            <input
              id={dimension.key}
              type="range"
              min={0}
              max={100}
              step={25}
              value={style[dimension.key]}
              disabled={loading}
              onChange={(e) =>
                setStyle((previous) => ({
                  ...previous,
                  [dimension.key]: Number(e.target.value),
                }))
              }
            />

            <div className="range-labels">
              <span>{dimension.low}</span>
              <span>{dimension.high}</span>
            </div>
          </div>
        ))}
      </section>

      <button
        onClick={handleGenerate}
        disabled={loading || !prompt.trim()}
      >
        {loading ? "Generating..." : "Generate response"}
      </button>

      {error && <p role="alert">{error}</p>}

      <section aria-live="polite">
        <h2>Response</h2>

        {loading && <p>Waiting for local model...</p>}

        {result ? (
          <>
            <div className="response">{result.text}</div>

            <div className="metrics">
              <span>{result.model}</span>
              <span>
                {(result.latency_ms / 1000).toFixed(2)}s
              </span>
              <span>
                {result.output_tokens ?? "—"} tokens
              </span>
            </div>
          </>
        ) : (
          !loading && <p>Your response will appear here.</p>
        )}
      </section>
    </main>
  );
}

export default App;