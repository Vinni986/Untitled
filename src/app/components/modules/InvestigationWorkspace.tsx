import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Send, Loader2, FileText, Link2, Clock, Cpu, CheckCircle2 } from "lucide-react";

const CASES = [
  { id: "FIR-2026-BLR-1241", type: "Vehicle Theft", suspect: "Ravi Kumar", status: "Active", date: "2026-06-05" },
  { id: "FIR-2026-BLR-1218", type: "Robbery", suspect: "Manoj Kumar", status: "Chargesheeted", date: "2026-06-04" },
  { id: "FIR-2024-BLR-4512", type: "Dacoity", suspect: "Gang Alpha", status: "Under Trial", date: "2024-11-12" },
];

const TIMELINE_EVENTS = [
  { time: "22 Nov 2024 · 23:41", event: "First robbery incident reported — Koramangala. FIR 4512 filed.", type: "fir", actor: "Victim: Priya S." },
  { time: "23 Nov 2024 · 02:15", event: "ANPR detected KA-05-MN-4421 near scene. Auto-flagged by CCTNS.", type: "system", actor: "CCTNS System" },
  { time: "24 Nov 2024 · 09:30", event: "Suspect vehicle traced to Whitefield. SI Venkatesh dispatched.", type: "action", actor: "SI Venkatesh R." },
  { time: "25 Nov 2024 · 14:12", event: "Ravi Kumar detained for questioning. Associates identified.", type: "arrest", actor: "Whitefield PS" },
  { time: "28 Nov 2024 · 11:00", event: "Network analysis links FIR-4512 to 3 prior vehicle theft FIRs.", type: "intel", actor: "AI — Neo4j GDS" },
  { time: "04 Dec 2024 · 16:45", event: "Suresh Dasappa identified as associate via CDR analysis.", type: "intel", actor: "AI — RAG" },
  { time: "15 Jan 2025 · 10:00", event: "Chargesheet filed for FIR-4512. Accused: Ravi Kumar, Suresh Dasappa.", type: "legal", actor: "PP Office" },
  { time: "06 Jun 2026 · 08:42", event: "Suspect Ravi Kumar spotted near Majestic — active BOLO issued.", type: "alert", actor: "CCTNS Alert" },
];

const EVIDENCE = [
  { id: "E1", type: "CCTV", desc: "Whitefield Mall CCTV — Nov 22 22:55 · vehicle exit", linked: true },
  { id: "E2", type: "CDR", desc: "Mobile tower dump — 2km radius · 23:00–01:00", linked: true },
  { id: "E3", type: "ANPR", desc: "KA-05-MN-4421 · Whitefield flyover · 23:41", linked: true },
  { id: "E4", type: "FIR", desc: "Victim statement — chain snatching + vehicle theft", linked: true },
  { id: "E5", type: "WITNESS", desc: "2 witnesses — partial description of suspect", linked: false },
];

const AI_RESPONSES = [
  "Based on the FIR-2024-BLR-4512 case file, I have identified 3 key evidence threads: (1) Vehicle KA-05-MN-4421 appears in 4 distinct incidents across 2026 — suggesting ongoing use despite prior detection. (2) The CDR overlap between Ravi Kumar and Suresh Dasappa confirms co-presence at scene. (3) Neo4j analysis shows this FIR is the 'hub' connecting 7 other vehicle theft FIRs. Recommend: expedite CDR subpoena for the latest Majestic sighting.",
  "Comparing MO signatures across the linked FIRs: all 7 incidents share (a) late-night timing 22:00–02:00, (b) IT corridor parking locations, (c) no witnesses at scene. The behavioral signature matches 91% with Ravi Kumar's prior MO profile. SHAP feature importance: time_window (0.34), location_type (0.28), vehicle_use (0.21).",
];

const LINK_ITEMS = [
  { label: "FIR-2024-BLR-4512", rel: "Primary case", color: "#00d4ff" },
  { label: "Ravi Kumar", rel: "Primary accused", color: "#ff6b35" },
  { label: "Suresh Dasappa", rel: "Co-accused", color: "#ff6b35" },
  { label: "KA-05-MN-4421", rel: "Evidence vehicle", color: "#fbbf24" },
  { label: "FIR-2026-BLR-1241", rel: "Linked case", color: "#c084fc" },
  { label: "Whitefield PS", rel: "Filing station", color: "#00d4ff" },
  { label: "Priya S.", rel: "Victim", color: "#4ade80" },
];

const EVENT_COLORS: Record<string, string> = {
  fir: "#00d4ff", system: "#5a7a99", action: "#fbbf24",
  arrest: "#ff6b35", intel: "#c084fc", legal: "#00ff88", alert: "#ff3b3b",
};

export function InvestigationWorkspace() {
  const [activeCase, setActiveCase] = useState(CASES[2]);
  const [aiQuery, setAiQuery] = useState("");
  const [aiMessages, setAiMessages] = useState<{ q: string; a: string }[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [responseIdx, setResponseIdx] = useState(0);
  const [activePane, setActivePane] = useState<"timeline"|"evidence"|"links"|"ai">("timeline");

  const sendQuery = () => {
    if (!aiQuery.trim()) return;
    const q = aiQuery;
    setAiQuery("");
    setAiLoading(true);
    setTimeout(() => {
      setAiMessages(prev => [...prev, { q, a: AI_RESPONSES[responseIdx % AI_RESPONSES.length] }]);
      setResponseIdx(i => i + 1);
      setAiLoading(false);
    }, 1200);
  };

  const PANES = [
    { id: "timeline", label: "CASE TIMELINE" },
    { id: "evidence", label: "EVIDENCE" },
    { id: "links", label: "LINK ANALYSIS" },
    { id: "ai", label: "AI ASSISTANT" },
  ] as const;

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="grid grid-cols-[240px_1fr] gap-3" style={{ minHeight: 600 }}>
        {/* Case selector */}
        <div className="flex flex-col gap-3">
          <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
            <div className="px-3 py-2.5 border-b border-border">
              <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>CASE DOCKET</span>
            </div>
            {CASES.map((c) => (
              <button key={c.id} onClick={() => setActiveCase(c)}
                className={`w-full text-left p-3 border-b border-border/50 hover:bg-muted/20 transition-colors ${activeCase.id === c.id ? "bg-primary/5 border-l-2 border-l-primary" : "border-l-2 border-l-transparent"}`}>
                <div className="text-[9px] text-primary" style={{ fontFamily: "var(--font-mono)" }}>{c.id.split("-").slice(-1)[0]}</div>
                <div className="text-[10px] text-foreground mt-0.5">{c.type}</div>
                <div className="text-[9px] text-muted-foreground">{c.suspect}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[8px] px-1 border rounded-sm ${c.status === "Active" ? "text-red-400 border-red-500/30 bg-red-500/10" : c.status === "Chargesheeted" ? "text-cyan-400 border-cyan-500/30" : "text-yellow-400 border-yellow-500/30"}`}
                    style={{ fontFamily: "var(--font-mono)" }}>{c.status.toUpperCase()}</span>
                  <span className="text-[8px] text-muted-foreground/60" style={{ fontFamily: "var(--font-mono)" }}>{c.date}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
            <div className="px-3 py-2.5 border-b border-border">
              <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>FIR NARRATIVE SEARCH</span>
            </div>
            <div className="p-3">
              <div className="relative">
                <Search size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input placeholder="Search FIR narratives…" className="w-full bg-muted/40 border border-border rounded-sm pl-6 pr-3 py-1.5 text-[10px] text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary/50"
                  style={{ fontFamily: "var(--font-mono)" }} />
              </div>
              <div className="mt-2 text-[9px] text-muted-foreground/60 text-center" style={{ fontFamily: "var(--font-mono)" }}>
                RAG · IndicTrans2 · Vector DB
              </div>
            </div>
          </div>
        </div>

        {/* Main workspace */}
        <div className="border border-border rounded-sm overflow-hidden flex flex-col" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          {/* Case header */}
          <div className="px-4 py-3 border-b border-border">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-primary" style={{ fontFamily: "var(--font-mono)" }}>{activeCase.id}</span>
                  <span className="text-[9px] text-muted-foreground">·</span>
                  <span className="text-[9px] text-muted-foreground">{activeCase.type}</span>
                </div>
                <h3 className="text-sm text-foreground mt-0.5">Investigation Workspace — {activeCase.suspect}</h3>
              </div>
              <div className="flex gap-1.5">
                {PANES.map((p) => (
                  <button key={p.id} onClick={() => setActivePane(p.id)}
                    className={`text-[9px] px-2.5 py-1 rounded-sm border transition-colors ${activePane === p.id ? "border-primary/50 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}
                    style={{ fontFamily: "var(--font-mono)" }}>{p.label}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <AnimatePresence mode="wait">
              <motion.div key={activePane} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                {activePane === "timeline" && (
                  <div className="relative pl-4">
                    <div className="absolute left-1.5 top-0 bottom-0 w-px bg-border/50" />
                    <div className="flex flex-col gap-4">
                      {TIMELINE_EVENTS.map((evt, i) => (
                        <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex items-start gap-3">
                          <div className="w-2.5 h-2.5 rounded-full shrink-0 -ml-5 mt-0.5 z-10" style={{ background: EVENT_COLORS[evt.type] || "#5a7a99" }} />
                          <div className="flex-1 pb-1">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-[9px] text-muted-foreground/70" style={{ fontFamily: "var(--font-mono)" }}>{evt.time}</span>
                              <span className="text-[8px] px-1 border rounded-sm" style={{ color: EVENT_COLORS[evt.type], borderColor: `${EVENT_COLORS[evt.type]}40`, background: `${EVENT_COLORS[evt.type]}10`, fontFamily: "var(--font-mono)" }}>{evt.type.toUpperCase()}</span>
                            </div>
                            <p className="text-[11px] text-foreground leading-snug">{evt.event}</p>
                            <div className="text-[9px] text-muted-foreground/60 mt-0.5">{evt.actor}</div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {activePane === "evidence" && (
                  <div className="flex flex-col gap-2">
                    {EVIDENCE.map((e, i) => (
                      <motion.div key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}
                        className={`flex items-center gap-3 p-3 border rounded-sm ${e.linked ? "border-primary/20 bg-primary/5" : "border-border"}`}>
                        <FileText size={12} className={e.linked ? "text-primary" : "text-muted-foreground"} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px]" style={{ fontFamily: "var(--font-mono)", color: e.linked ? "#00d4ff" : "#5a7a99" }}>{e.type}</span>
                            {e.linked && <CheckCircle2 size={10} className="text-green-400" />}
                          </div>
                          <div className="text-[10px] text-muted-foreground mt-0.5">{e.desc}</div>
                        </div>
                        <span className="text-[8px] px-1.5 py-0.5 border rounded-sm"
                          style={{ fontFamily: "var(--font-mono)", color: e.linked ? "#00ff88" : "#5a7a99", borderColor: e.linked ? "rgba(0,255,136,0.3)" : "rgba(90,122,153,0.3)", background: e.linked ? "rgba(0,255,136,0.05)" : "transparent" }}>
                          {e.linked ? "LINKED" : "PENDING"}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                )}

                {activePane === "links" && (
                  <div className="flex flex-col gap-2">
                    <div className="text-[9px] text-muted-foreground mb-2" style={{ fontFamily: "var(--font-mono)" }}>
                      LINK ANALYSIS — {activeCase.id} — Neo4j relationship map
                    </div>
                    {LINK_ITEMS.map((item, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                        className="flex items-center gap-3 p-2.5 border border-border/50 rounded-sm hover:bg-muted/20 transition-colors">
                        <Link2 size={11} style={{ color: item.color }} />
                        <span className="text-[10px] text-foreground flex-1">{item.label}</span>
                        <span className="text-[9px] text-muted-foreground">{item.rel}</span>
                        <div className="w-1.5 h-1.5 rounded-full" style={{ background: item.color }} />
                      </motion.div>
                    ))}
                  </div>
                )}

                {activePane === "ai" && (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-[9px] text-muted-foreground mb-1" style={{ fontFamily: "var(--font-mono)" }}>
                      <Cpu size={10} className="text-primary" />
                      AI Investigation Assistant · LangGraph · RAG · Neo4j
                    </div>
                    <div className="flex flex-col gap-3 min-h-48">
                      {aiMessages.map((msg, i) => (
                        <div key={i} className="flex flex-col gap-2">
                          <div className="self-end bg-muted/40 border border-border rounded-sm px-3 py-2 max-w-lg">
                            <p className="text-[10px] text-foreground">{msg.q}</p>
                          </div>
                          <div className="self-start border border-primary/20 bg-primary/5 rounded-sm px-3 py-2 max-w-xl">
                            <div className="flex items-center gap-1.5 mb-1">
                              <Cpu size={9} className="text-primary" />
                              <span className="text-[8px] text-primary" style={{ fontFamily: "var(--font-mono)" }}>AI ASSISTANT</span>
                            </div>
                            <p className="text-[10px] text-muted-foreground leading-relaxed">{msg.a}</p>
                          </div>
                        </div>
                      ))}
                      {aiLoading && (
                        <div className="self-start border border-primary/20 bg-primary/5 rounded-sm px-3 py-2">
                          <div className="flex items-center gap-2 text-[10px] text-primary">
                            <Loader2 size={10} className="animate-spin" /> Analyzing case intelligence…
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 mt-2">
                      <input value={aiQuery} onChange={e => setAiQuery(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && sendQuery()}
                        placeholder="Ask about this case, suspects, evidence, MO patterns…"
                        className="flex-1 bg-muted/40 border border-border rounded-sm px-3 py-2 text-[10px] text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary/50"
                        style={{ fontFamily: "var(--font-sans)" }} />
                      <button onClick={sendQuery} disabled={aiLoading || !aiQuery.trim()}
                        className="px-3 border border-primary/50 bg-primary/10 text-primary rounded-sm hover:bg-primary/20 transition-colors disabled:opacity-40">
                        {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
