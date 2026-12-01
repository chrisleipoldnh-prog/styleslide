import ReactMarkdown from "react-markdown";
import type { GenerationResult } from "./api";

interface Props {
  title: string;
  subtitle: string;
  result: GenerationResult | null;
  pending?: boolean;
  controlled?: boolean;
}

export default function ResponsePanel({ title, subtitle, result, pending = false, controlled = false }: Props) {
  return (
    <section className={`response-panel${controlled ? " controlled" : ""}`} aria-busy={pending}>
      <header className="panel-header"><h3>{title}</h3><span>{subtitle}</span></header>
      <div className="response-body">
        {result ? (
          <div className="markdown"><ReactMarkdown skipHtml disallowedElements={["img"]} unwrapDisallowed>{result.text}</ReactMarkdown></div>
        ) : (
          <div className="empty-state"><span className={pending ? "pulse-dot" : "empty-dot"} />{pending ? "Generating response…" : "Awaiting response"}</div>
        )}
      </div>
      <footer className="panel-metrics">
        <span>{result?.output_tokens ?? "—"} TOKENS</span>
        <span>{result ? `${(result.latency_ms / 1000).toFixed(2)}s` : "—"}</span>
      </footer>
    </section>
  );
}
