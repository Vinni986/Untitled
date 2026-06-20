import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Cpu, AlertTriangle, Search, ChevronRight, Zap } from "lucide-react";
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";

type AnomalyModel = "isolation_forest" | "autoencoder" | "lof";

interface Anomaly {
  id: string;
  model: AnomalyModel;
  title: string;
  description: string;
  confidence: number;
  severity: number;
  explanation: string;
  action: string;
  timestamp: string;
  location: string;
  type: string;
  isNew: boolean;
}

const ANOMALIES: Anomaly[] = [
  {
    id: "an1", model: "isolation_forest",
    title: "Knife Assault — Atypical Zone + Time",
    description: "Knife assault detected at 04:10 AM in Yelahanka, historically low-crime zone. Similar pattern observed in 2 prior districts in the past 6 months.",
    confidence: 94.7, severity: 9.2,
    explanation: "Isolation Forest identified this event as an outlier (anomaly score 0.87) based on 3 combined features: weapon type (knife — rare for zone), time (04:10 — 2.8σ from zone baseline), and location (Yelahanka low-crime zone). Cross-district pattern matching found 2 similar events in Hebbal (Mar 2026) and Mysuru (Jan 2026).",
    action: "Cross-reference with Hebbal and Mysuru FIRs. Check CCTV at Yelahanka PS entry point. Suspect may be transient — issue cross-PS alert.",
    timestamp: "04:10 IST · 06 Jun 2026", location: "Yelahanka", type: "Weapon + Location + Time Anomaly", isNew: true,
  },
  {
    id: "an2", model: "autoencoder",
    title: "Victim Profile Deviation — Cyber Fraud",
    description: "Cyber fraud victim aged 78 in Rajajinagar — highly atypical for this crime category. Autoencoder reconstruction error 3.4×.",
    confidence: 91.2, severity: 8.4,
    explanation: "Autoencoder model (trained on 14,200 cyber fraud cases) shows reconstruction error of 3.4× for this victim profile. Typical cyber fraud victims: age 25–45, urban professional. This victim (78F, rural background) suggests a novel social engineering vector targeting senior citizens.",
    action: "Escalate to Cyber Crime Cell. Check if other senior citizen fraud FIRs share similar phone number pattern. Possible new gang campaign.",
    timestamp: "11:32 IST · 06 Jun 2026", location: "Rajajinagar", type: "Victim Profile Anomaly", isNew: true,
  },
  {
    id: "an3", model: "lof",
    title: "Dacoity Cluster — Unusual Temporal Density",
    description: "3 dacoity incidents in Electronic City within 4-hour window. LOF density score 0.18 vs zone baseline 0.72.",
    confidence: 88.9, severity: 8.8,
    explanation: "Local Outlier Factor detected a micro-cluster of 3 dacoity incidents (2.7 per 4hrs vs 0.4/day baseline). Spatial proximity: all within 1.2km radius. This density pattern matches behavior of organized gang 'warmup' operations preceding major robbery targets.",
    action: "Deploy rapid response to Electronic City corridor immediately. Alert nearby bank branches and ATMs. Cross-check with Vehicle Syndicate Alpha MO.",
    timestamp: "21:15 IST · 05 Jun 2026", location: "Electronic City", type: "Temporal Cluster Anomaly", isNew: false,
  },
  {
    id: "an4", model: "isolation_forest",
    title: "Cross-District Pattern Similarity",
    description: "Burglary MO in Marathahalli (Jun 5) matches 91% with Whitefield burglary (Jun 2) and Hebbal burglary (May 28). Likely same perpetrator.",
    confidence: 91.8, severity: 7.9,
    explanation: "Isolation Forest cross-district analysis identified near-identical MO signatures across 3 FIRs: rear-entry via kitchen window, no forced lock, stolen items overlap (laptop + jewelry), time window 00:30–02:00. Feature vector cosine similarity 0.91 — exceeds serial offender threshold.",
    action: "Link FIRs 2026-BLR-1182, 1207, 1241 into serial case. Assign single IO for coordinated investigation. Request telecom CDR for overlapping areas.",
    timestamp: "09:00 IST · 06 Jun 2026", location: "Multi-Zone", type: "Cross-District Pattern Match", isNew: false,
  },
  {
    id: "an5", model: "autoencoder",
    title: "Emerging Behavior — Drone-Assisted Surveillance",
    description: "3 FIR narratives (IndicTrans2 translated) reference 'flying object' near crime scenes. Autoencoder flags as emergent MO category.",
    confidence: 72.4, severity: 6.8,
    explanation: "NLP analysis of FIR narratives (IndicTrans2 Kannada→English) detected recurring phrase cluster related to aerial surveillance in pre-crime observation phase. Autoencoder trained on MO categories shows this as a new cluster with no prior precedent. Low confidence due to limited sample size (n=3).",
    action: "Assign to Intelligence Cell for further investigation. Cross-reference with electronics stores for unusual drone purchase patterns. Low priority pending confirmation.",
    timestamp: "16:44 IST · 05 Jun 2026", location: "Various", type: "Emerging Behavior", isNew: false,
  },
];

const MODEL_CONFIG: Record<AnomalyModel, { label: string; color: string; desc: string }> = {
  isolation_forest: { label: "Isolation Forest", color: "#ff3b3b", desc: "Detects outliers via random partitioning" },
  autoencoder: { label: "Autoencoder", color: "#c084fc", desc: "Reconstruction error-based anomaly detection" },
  lof: { label: "Local Outlier Factor", color: "#fbbf24", desc: "Density-based local anomaly scoring" },
};

const SCATTER_DATA = ANOMALIES.map((a) => ({
  x: a.confidence,
  y: a.severity,
  z: 40,
  id: a.id,
  model: a.model,
  title: a.title,
}));

export function AnomalyDetection() {
  const [selectedId, setSelectedId] = useState<string>(ANOMALIES[0].id);
  const [modelFilter, setModelFilter] = useState<AnomalyModel | "all">("all");

  const selected = ANOMALIES.find((a) => a.id === selectedId)!;
  const filtered = modelFilter === "all" ? ANOMALIES : ANOMALIES.filter((a) => a.model === modelFilter);

  return (
    <div className="flex flex-col gap-4 pb-4">
      {/* Model Cards */}
      <div className="grid grid-cols-3 gap-3">
        {(Object.entries(MODEL_CONFIG) as [AnomalyModel, typeof MODEL_CONFIG[AnomalyModel]][]).map(([key, cfg], i) => {
          const count = ANOMALIES.filter((a) => a.model === key).length;
          const isActive = modelFilter === key;
          return (
            <motion.button key={key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              onClick={() => setModelFilter(isActive ? "all" : key)}
              className={`border rounded-sm p-3 text-left transition-all ${isActive ? "ring-1" : ""}`}
              style={{
                background: isActive ? `${cfg.color}10` : "rgba(13,21,32,0.85)",
                backdropFilter: "blur(8px)",
                borderColor: isActive ? `${cfg.color}60` : "rgba(0,180,255,0.12)",
                ringColor: cfg.color,
              }}>
              <div className="flex items-center gap-2 mb-1.5">
                <Cpu size={11} style={{ color: cfg.color }} />
                <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>{cfg.label.toUpperCase()}</span>
              </div>
              <div className="text-xl mb-0.5" style={{ fontFamily: "var(--font-mono)", color: cfg.color }}>{count}</div>
              <div className="text-[9px] text-muted-foreground">{cfg.desc}</div>
            </motion.button>
          );
        })}
      </div>

      <div className="grid grid-cols-[1fr_340px] gap-3">
        {/* Anomaly Leaderboard */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
            <div className="flex items-center gap-2">
              <AlertTriangle size={11} className="text-accent" />
              <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>ANOMALY LEADERBOARD</span>
            </div>
            <div className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
              {filtered.length} ANOMALIES · {filtered.filter((a) => a.isNew).length} NEW
            </div>
          </div>
          <div className="divide-y divide-border/50">
            {filtered.map((anomaly, i) => {
              const modelCfg = MODEL_CONFIG[anomaly.model];
              const isSelected = selectedId === anomaly.id;
              return (
                <motion.button key={anomaly.id} onClick={() => setSelectedId(anomaly.id)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}
                  className={`w-full text-left p-3 hover:bg-muted/20 transition-colors flex items-start gap-3 ${isSelected ? "bg-primary/5 border-l-2 border-l-primary" : "border-l-2 border-l-transparent"}`}>
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: modelCfg.color }} />
                    {anomaly.isNew && <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] text-foreground">{anomaly.title}</span>
                      {anomaly.isNew && <span className="text-[8px] px-1 bg-primary/20 text-primary border border-primary/30 rounded-sm" style={{ fontFamily: "var(--font-mono)" }}>NEW</span>}
                    </div>
                    <div className="text-[9px] text-muted-foreground leading-snug line-clamp-2">{anomaly.description}</div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[8px]" style={{ fontFamily: "var(--font-mono)", color: modelCfg.color }}>{modelCfg.label}</span>
                      <span className="text-[8px] text-muted-foreground/60" style={{ fontFamily: "var(--font-mono)" }}>{anomaly.timestamp}</span>
                    </div>
                  </div>
                  <div className="shrink-0 flex flex-col items-end gap-0.5">
                    <div className="text-xs" style={{ fontFamily: "var(--font-mono)", color: anomaly.severity > 8.5 ? "#ff3b3b" : anomaly.severity > 7 ? "#ff6b35" : "#fbbf24" }}>
                      {anomaly.severity}
                    </div>
                    <div className="text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>SEV</div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Outlier Scatter */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-4 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>OUTLIER MAP — CONFIDENCE × SEVERITY</span>
          </div>
          <div className="p-4 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 4, right: 10, bottom: 16, left: 0 }}>
                <CartesianGrid stroke="rgba(0,180,255,0.05)" />
                <XAxis dataKey="x" name="Confidence %" tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false}
                  label={{ value: "Confidence %", position: "insideBottom", offset: -8, fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} />
                <YAxis dataKey="y" name="Severity" tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <ZAxis dataKey="z" range={[30, 60]} />
                <Tooltip content={({ payload }) => {
                  if (!payload?.length) return null;
                  const d = payload[0].payload as any;
                  return (
                    <div className="bg-background border border-primary/30 rounded-sm p-2 text-[9px] max-w-36" style={{ fontFamily: "var(--font-mono)" }}>
                      <div className="text-primary mb-0.5">{d.title.slice(0, 30)}…</div>
                      <div className="text-muted-foreground">Confidence: {d.x}%</div>
                      <div className="text-muted-foreground">Severity: {d.y}</div>
                    </div>
                  );
                }} />
                <Scatter data={SCATTER_DATA} onClick={(d) => setSelectedId((d as any).id)}>
                  {SCATTER_DATA.map((entry) => (
                    <Cell key={entry.id} fill={MODEL_CONFIG[entry.model].color} fillOpacity={selectedId === entry.id ? 1 : 0.6}
                      stroke={selectedId === entry.id ? "#ffffff" : "none"} strokeWidth={1} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="px-4 pb-3 flex items-center gap-3">
            {Object.entries(MODEL_CONFIG).map(([key, cfg]) => (
              <div key={key} className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full" style={{ background: cfg.color }} />
                <span className="text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{cfg.label.split(" ")[0]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Anomaly Detail */}
      <AnimatePresence mode="wait">
        <motion.div key={selected.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          className="border border-border rounded-sm overflow-hidden"
          style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border">
            <Zap size={11} style={{ color: MODEL_CONFIG[selected.model].color }} />
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>ANOMALY INTELLIGENCE CARD — {selected.type.toUpperCase()}</span>
            <span className="ml-auto text-[9px] px-1.5 py-0.5 border rounded-sm" style={{ fontFamily: "var(--font-mono)", color: MODEL_CONFIG[selected.model].color, borderColor: `${MODEL_CONFIG[selected.model].color}50`, background: `${MODEL_CONFIG[selected.model].color}10` }}>
              {MODEL_CONFIG[selected.model].label.toUpperCase()}
            </span>
          </div>
          <div className="grid grid-cols-[1fr_280px] gap-0">
            <div className="p-4 border-r border-border">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-sm text-foreground mb-0.5">{selected.title}</h3>
                  <div className="text-[10px] text-muted-foreground">{selected.timestamp} · {selected.location}</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <div className="text-[8px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>CONFIDENCE</div>
                    <div className="text-lg text-primary" style={{ fontFamily: "var(--font-mono)" }}>{selected.confidence}%</div>
                  </div>
                  <div className="text-center">
                    <div className="text-[8px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>SEVERITY</div>
                    <div className="text-lg" style={{ fontFamily: "var(--font-mono)", color: selected.severity > 8.5 ? "#ff3b3b" : "#ff6b35" }}>{selected.severity}</div>
                  </div>
                </div>
              </div>
              <div className="mb-3">
                <div className="text-[9px] text-muted-foreground tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>AI EXPLANATION</div>
                <p className="text-[10px] text-muted-foreground leading-relaxed">{selected.explanation}</p>
              </div>
              <div className="p-2.5 border border-orange-500/30 bg-orange-500/8 rounded-sm">
                <div className="text-[9px] text-orange-400 tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>SUGGESTED INVESTIGATIVE ACTION</div>
                <p className="text-[10px] text-foreground leading-relaxed">{selected.action}</p>
              </div>
            </div>
            <div className="p-4">
              <div className="text-[9px] text-muted-foreground tracking-widest mb-3" style={{ fontFamily: "var(--font-mono)" }}>INVESTIGATION PRIORITY QUEUE</div>
              {ANOMALIES.filter((a) => a.severity >= 8).sort((a, b) => b.severity - a.severity).slice(0, 4).map((a, i) => (
                <motion.button key={a.id} onClick={() => setSelectedId(a.id)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.07 }}
                  className={`w-full flex items-center gap-2.5 p-2 rounded-sm mb-1 text-left hover:bg-muted/30 transition-colors ${selectedId === a.id ? "bg-primary/5 border border-primary/20" : "border border-border/50"}`}>
                  <span className="text-[9px] text-muted-foreground/60 shrink-0" style={{ fontFamily: "var(--font-mono)" }}>P{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[9px] text-foreground leading-snug truncate">{a.title}</div>
                    <div className="text-[8px] text-muted-foreground">{a.location}</div>
                  </div>
                  <div className="text-[9px] shrink-0" style={{ fontFamily: "var(--font-mono)", color: a.severity > 8.5 ? "#ff3b3b" : "#ff6b35" }}>{a.severity}</div>
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
