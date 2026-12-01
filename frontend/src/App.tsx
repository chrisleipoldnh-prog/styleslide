import { useState } from "react";
import { generateResponse } from "./api";
import type { StyleProfile, GenerationResult } from "./api";
import ResponsePanel from "./ResponsePanel";
import "./App.css";

const dimensions = [
  { key: "formality", label: "Formality", low: "Casual", high: "Formal" },
  { key: "verbosity", label: "Verbosity", low: "Concise", high: "Comprehensive" },
  { key: "technical_depth", label: "Technical depth", low: "Intuitive", high: "Expert" },
] as const;

const defaults: StyleProfile = { formality: 50, verbosity: 25, technical_depth: 25 };
const signed = (n: number, digits = 0) => `${n > 0 ? "+" : ""}${n.toFixed(digits)}`;

export default function App() {
  const [prompt, setPrompt] = useState("Explain how neural networks learn.");
  const [style, setStyle] = useState<StyleProfile>(defaults);
  const [baseline, setBaseline] = useState<GenerationResult | null>(null);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");
  const [run, setRun] = useState<{ prompt: string; style: StyleProfile } | null>(null);

  async function handleGenerate() {
    if (loading || !prompt.trim()) return;
    const snapshot = { prompt: prompt.trim(), style: { ...style } };
    setRun(snapshot);
    setLoading(true);
    setError("");
    setBaseline(null);
    setResult(null);
    try {
      setStage("Generating baseline…");
      setBaseline(await generateResponse(snapshot.prompt, snapshot.style, false));
      setStage("Generating controlled response…");
      setResult(await generateResponse(snapshot.prompt, snapshot.style, true));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
    } finally {
      setLoading(false);
      setStage("");
    }
  }

  const tokenDelta = baseline?.output_tokens != null && result?.output_tokens != null
    ? result.output_tokens - baseline.output_tokens : null;
  const lengthChange = tokenDelta !== null && baseline?.output_tokens && baseline.output_tokens > 0
    ? 100 * tokenDelta / baseline.output_tokens : null;
  const latencyDelta = baseline && result ? (result.latency_ms - baseline.latency_ms) / 1000 : null;
  const changed = run && (run.prompt !== prompt.trim() || dimensions.some(d => run.style[d.key] !== style[d.key]));

  return (
    <div className="lab">
      <header className="topbar">
        <div className="brand">
          <svg className="brand-icon" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M6 8h20M6 16h20M6 24h20" stroke="currentColor" strokeWidth="1.5" />
            <path d="M12 5v6M21 13v6M15 21v6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <h1>StyleSlide</h1><span className="brand-sub">/ Language Control Lab</span>
        </div>
        <span className="runtime">LOCAL INFERENCE <span className="runtime-separator">/</span> v0.1</span>
      </header>
      <div className="workspace">
        <aside className="sidebar" aria-label="Generation controls">
          <div className="section-label">01 / TASK INPUT</div>
          <label className="sr-only" htmlFor="prompt">Your task</label>
          <textarea id="prompt" value={prompt} onChange={e => setPrompt(e.target.value)} rows={5} maxLength={10000} disabled={loading} placeholder="Enter a task…" />
          <div className="input-meta">{prompt.length} / 10000 characters</div>
          <div className="control-heading"><h2 className="section-label">02 / CONTROL VECTOR</h2><button className="reset" disabled={loading} onClick={() => setStyle({...defaults})}>Reset</button></div>
          {dimensions.map(d => (
            <div className="control" key={d.key}>
              <label htmlFor={d.key}>{d.label}<output htmlFor={d.key}>{style[d.key]}</output></label>
              <input id={d.key} type="range" min={0} max={100} step={25} value={style[d.key]} disabled={loading} onChange={e => setStyle(prev => ({...prev, [d.key]: Number(e.target.value)}))} />
              <div className="ticks" aria-hidden="true">{[0,25,50,75,100].map(n => <span key={n}>|</span>)}</div>
              <div className="range-labels"><span>{d.low}</span><span>{d.high}</span></div>
            </div>
          ))}
          <button className="run-button" onClick={handleGenerate} disabled={loading || !prompt.trim()}>{loading ? stage : "Run comparison"}</button>
          <div className="sidebar-note">MODEL: phi4-mini:latest<br />METHOD: prompt conditioning<br />LEVELS: 5 per dimension</div>
        </aside>
        <main className="generation-workspace">
          <div className="workspace-heading"><div><h2>Generation workspace</h2><p>Same task. Same model. Different instructions.</p></div><span className="run-state" role="status">{loading ? stage : error ? "Run failed" : result ? "Run complete" : "Ready"}</span></div>
          {error && <p className="error" role="alert">{error}</p>}
          {changed && !loading && <p className="notice">Inputs changed. Run another comparison to apply them.</p>}
          {run && <div className="run-context"><span>LAST RUN</span> {run.prompt}<small>F {run.style.formality} · V {run.style.verbosity} · D {run.style.technical_depth}</small></div>}
          <div className="comparison">
            <ResponsePanel title="Baseline" subtitle="CONTROL GROUP" result={baseline} pending={loading && !baseline} />
            <ResponsePanel title="Controlled" subtitle="STYLE CONDITIONED" result={result} pending={loading && !!baseline} controlled />
          </div>
          <div className="comparison-metrics" aria-label="Comparison metrics">
            <div><span>TOKEN DELTA</span><strong>{tokenDelta === null ? "—" : signed(tokenDelta)}</strong></div>
            <div><span>LENGTH CHANGE</span><strong>{lengthChange === null ? "—" : `${signed(lengthChange, 1)}%`}</strong></div>
            <div><span>LATENCY DELTA</span><strong>{latencyDelta === null ? "—" : `${signed(latencyDelta, 2)}s`}</strong></div>
          </div>
          <details className="inspector"><summary>Inspect compiled instructions</summary><pre>{result?.instructions || "Run a comparison to inspect the actual system instructions."}</pre></details>
          <p className="footnote">Single-run measurements are descriptive, not proof of style adherence. Latency may vary with model warm-up.</p>
        </main>
      </div>
    </div>
  );
}
