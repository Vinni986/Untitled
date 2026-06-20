import { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Send, ChevronRight, Loader2, CheckCircle2, Circle, AlertCircle } from "lucide-react";

type AgentStatus = "idle" | "running" | "done" | "error";

interface AgentStep {
  id: string;
  label: string;
  detail: string;
  status: AgentStatus;
}

const SAMPLE_QUERIES = [
  "ಕಳೆದ 30 ದಿನಗಳಲ್ಲಿ ಬೆಂಗಳೂರಿನಲ್ಲಿ ಅತಿ ಹೆಚ್ಚು ಕಳ್ಳತನ ಪ್ರಕರಣಗಳು ನಡೆದ ಪ್ರದೇಶಗಳು?",
  "Show robbery hotspots in Bengaluru North for last 90 days",
  "List top 10 repeat offenders arrested in 2026 with case details",
  "Predict crime clusters for next 7 days in Whitefield division",
  "Network analysis of gang members linked to FIR 2024-BLR-4512",
];

const MOCK_RESULT = {
  query: "SELECT p.zone, COUNT(*) as incident_count, STRING_AGG(DISTINCT c.crime_type, ', ') as crime_types FROM incidents i JOIN police_zones p ON i.zone_id = p.id JOIN crime_categories c ON i.category_id = c.id WHERE i.date >= CURRENT_DATE - INTERVAL '30 days' AND p.city = 'Bengaluru' GROUP BY p.zone ORDER BY incident_count DESC LIMIT 10",
  rows: [
    { zone: "Whitefield", incidents: 312, topCrime: "Vehicle Theft", trend: "+18%" },
    { zone: "Koramangala", incidents: 287, topCrime: "Chain Snatching", trend: "+5%" },
    { zone: "Hebbal", incidents: 241, topCrime: "Burglary", trend: "-3%" },
    { zone: "Marathahalli", incidents: 228, topCrime: "Mobile Theft", trend: "+12%" },
    { zone: "BTM Layout", incidents: 195, topCrime: "Auto Theft", trend: "-7%" },
    { zone: "Indiranagar", incidents: 183, topCrime: "Wallet Snatching", trend: "+2%" },
  ],
};

export function QueryPanel() {
  const [query, setQuery] = useState("");
  const [listening, setListening] = useState(false);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [agents, setAgents] = useState<AgentStep[]>([]);
  const [result, setResult] = useState<typeof MOCK_RESULT | null>(null);
  const [selectedSample, setSelectedSample] = useState<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const agentPipeline: AgentStep[] = [
    { id: "planner", label: "Planner Agent", detail: "Decomposing query intent → schema mapping", status: "idle" },
    { id: "rag", label: "RAG Retrieval", detail: "Fetching schema embeddings + golden SQL examples", status: "idle" },
    { id: "translate", label: "IndicTrans2", detail: "Kannada → English translation", status: "idle" },
    { id: "sql", label: "SQL Generator", detail: "Generating read-only SQL with guardrails", status: "idle" },
    { id: "critic", label: "Critic / Reflection", detail: "Validating SQL semantics + security check", status: "idle" },
    { id: "execute", label: "Execution Engine", detail: "Read-only query against SCRB Crime DB", status: "idle" },
    { id: "report", label: "Report Agent", detail: "Structuring results + XAI explanation", status: "idle" },
  ];

  const runPipeline = async (q: string) => {
    if (!q.trim()) return;
    setRunning(true);
    setDone(false);
    setResult(null);
    const steps = agentPipeline.map((a) => ({ ...a }));
    setAgents(steps);

    for (let i = 0; i < steps.length; i++) {
      await new Promise((r) => setTimeout(r, 420 + Math.random() * 280));
      setAgents((prev) => prev.map((s, idx) => ({ ...s, status: idx < i ? "done" : idx === i ? "running" : "idle" })));
    }
    await new Promise((r) => setTimeout(r, 350));
    setAgents(steps.map((s) => ({ ...s, status: "done" })));
    setResult(MOCK_RESULT);
    setRunning(false);
    setDone(true);
  };

  const handleSubmit = () => {
    if (query.trim()) runPipeline(query);
  };

  const handleSample = (idx: number) => {
    setSelectedSample(idx);
    setQuery(SAMPLE_QUERIES[idx]);
  };

  return (
    <div className="flex flex-col gap-3 h-full overflow-y-auto">
      <div className="shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs tracking-widest text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
            NATURAL LANGUAGE QUERY INTERFACE
          </h2>
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            IndicConformer ASR · IndicTrans2 · LangGraph
          </div>
        </div>

        <div className="bg-card border border-border rounded-sm p-3">
          <div className="flex gap-2">
            <textarea
              ref={textareaRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
              placeholder="Query in English or Kannada (ಕನ್ನಡ)…  e.g. 'Show robbery trends in Bengaluru North last quarter'"
              rows={3}
              className="flex-1 bg-transparent text-foreground text-xs resize-none outline-none placeholder:text-muted-foreground/50 leading-relaxed"
              style={{ fontFamily: "var(--font-sans)" }}
            />
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => setListening(!listening)}
                className={`p-2 rounded-sm border transition-colors ${
                  listening
                    ? "bg-accent/20 border-accent text-accent animate-pulse"
                    : "border-border text-muted-foreground hover:border-primary hover:text-primary"
                }`}
                title="Voice input (Kannada)"
              >
                {listening ? <Mic size={14} /> : <MicOff size={14} />}
              </button>
              <button
                onClick={handleSubmit}
                disabled={running || !query.trim()}
                className="p-2 rounded-sm border border-primary/50 bg-primary/10 text-primary hover:bg-primary/20 transition-colors disabled:opacity-40"
              >
                {running ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-2">
          {SAMPLE_QUERIES.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSample(i)}
              className={`text-[10px] px-2 py-0.5 border rounded-sm transition-colors truncate max-w-xs ${
                selectedSample === i
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {q.length > 50 ? q.slice(0, 48) + "…" : q}
            </button>
          ))}
        </div>
      </div>

      {agents.length > 0 && (
        <div className="shrink-0 bg-card border border-border rounded-sm p-3">
          <div className="text-[9px] text-muted-foreground tracking-widest mb-2" style={{ fontFamily: "var(--font-mono)" }}>
            LANGGRAPH AGENT PIPELINE
          </div>
          <div className="flex flex-col gap-1">
            {agents.map((agent, i) => (
              <div key={agent.id} className="flex items-center gap-2.5">
                <div className="flex items-center justify-center w-4">
                  {agent.status === "done" && <CheckCircle2 size={12} className="text-green-400" />}
                  {agent.status === "running" && <Loader2 size={12} className="text-primary animate-spin" />}
                  {agent.status === "idle" && <Circle size={12} className="text-muted-foreground/30" />}
                  {agent.status === "error" && <AlertCircle size={12} className="text-red-400" />}
                </div>
                {i < agents.length - 1 && (
                  <div className={`absolute left-[calc(1.5rem-1px)] w-px h-3 ${agent.status === "done" ? "bg-green-400/30" : "bg-border"}`} style={{ display: "none" }} />
                )}
                <div className="flex-1 flex items-center gap-2">
                  <span className={`text-[10px] ${agent.status === "running" ? "text-primary" : agent.status === "done" ? "text-foreground" : "text-muted-foreground/50"}`} style={{ fontFamily: "var(--font-mono)" }}>
                    {agent.label}
                  </span>
                  <ChevronRight size={10} className="text-muted-foreground/30" />
                  <span className="text-[10px] text-muted-foreground/60">{agent.detail}</span>
                </div>
                {agent.status === "running" && (
                  <span className="text-[9px] text-primary animate-pulse" style={{ fontFamily: "var(--font-mono)" }}>PROCESSING</span>
                )}
                {agent.status === "done" && (
                  <span className="text-[9px] text-green-400" style={{ fontFamily: "var(--font-mono)" }}>OK</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {result && done && (
        <div className="shrink-0 flex flex-col gap-3">
          <div className="bg-card border border-border rounded-sm p-3">
            <div className="text-[9px] text-muted-foreground tracking-widest mb-1.5" style={{ fontFamily: "var(--font-mono)" }}>
              GENERATED SQL — READ ONLY
            </div>
            <pre className="text-[10px] text-primary/80 overflow-x-auto whitespace-pre-wrap leading-relaxed" style={{ fontFamily: "var(--font-mono)" }}>
              {result.query}
            </pre>
          </div>

          <div className="bg-card border border-border rounded-sm overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2 border-b border-border">
              <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
                RESULTS — {result.rows.length} ZONES
              </span>
              <span className="text-[9px] text-green-400" style={{ fontFamily: "var(--font-mono)" }}>
                VERIFIED · NO PII EXPOSED
              </span>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-3 py-1.5 text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>ZONE</th>
                  <th className="text-right px-3 py-1.5 text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>INCIDENTS</th>
                  <th className="text-left px-3 py-1.5 text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>TOP CRIME</th>
                  <th className="text-right px-3 py-1.5 text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>30D TREND</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row, i) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-3 py-1.5 text-foreground">{row.zone}</td>
                    <td className="px-3 py-1.5 text-right text-primary" style={{ fontFamily: "var(--font-mono)" }}>{row.incidents}</td>
                    <td className="px-3 py-1.5 text-muted-foreground">{row.topCrime}</td>
                    <td className={`px-3 py-1.5 text-right text-[10px] ${row.trend.startsWith("+") ? "text-red-400" : "text-green-400"}`} style={{ fontFamily: "var(--font-mono)" }}>
                      {row.trend}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-card border border-border/50 rounded-sm p-3">
            <div className="text-[9px] text-muted-foreground tracking-widest mb-1.5" style={{ fontFamily: "var(--font-mono)" }}>
              XAI · SHAP EXPLANATION
            </div>
            <div className="text-[10px] text-muted-foreground leading-relaxed">
              Top contributing features: <span className="text-foreground">time_of_day</span> (0.31), <span className="text-foreground">population_density</span> (0.24), <span className="text-foreground">prior_incident_proximity</span> (0.19), <span className="text-foreground">commercial_zone_flag</span> (0.14). Model confidence: <span className="text-primary">94.7%</span>. Query passed Security Guard Agent — no restricted fields accessed.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
