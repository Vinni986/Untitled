import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Eye, Shield, FileText, BarChart3, Activity, CheckCircle2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const SHAP_FEATURES = [
  { feature: "time_of_day", shap: 0.34, direction: "pos", desc: "Late night hours (22:00–03:00) strongly increase crime probability" },
  { feature: "prior_incident_proximity", shap: 0.28, direction: "pos", desc: "Incidents within 500m in past 30 days significantly raises risk" },
  { feature: "population_density", shap: 0.22, direction: "pos", desc: "High-density zones correlate with property crime clusters" },
  { feature: "surveillance_coverage", shap: -0.19, direction: "neg", desc: "Active CCTV coverage reduces incident likelihood" },
  { feature: "patrol_frequency", shap: -0.17, direction: "neg", desc: "Regular patrol presence suppresses crime by 17% in zone" },
  { feature: "commercial_zone_flag", shap: 0.14, direction: "pos", desc: "Commercial areas raise vehicle theft and snatching risk" },
  { feature: "literacy_index", shap: -0.12, direction: "neg", desc: "Higher education index moderately reduces crime pressure" },
  { feature: "weekend_flag", shap: 0.09, direction: "pos", desc: "Weekends show elevated violent crime, especially Friday-Saturday" },
];

const LIME_EXPLANATION = {
  prediction: "HIGH RISK ZONE — Whitefield Sector 7",
  confidence: 91.4,
  baseValue: 0.42,
  features: [
    { name: "Late night hour (23:00)", weight: +0.28, direction: "pos" },
    { name: "3 prior incidents in 500m", weight: +0.22, direction: "pos" },
    { name: "No active patrol logged", weight: +0.19, direction: "pos" },
    { name: "Commercial zone", weight: +0.11, direction: "pos" },
    { name: "CCTV: 2 of 5 active", weight: +0.09, direction: "pos" },
    { name: "Surveillance gap 18:00–06:00", weight: +0.07, direction: "pos" },
  ],
};

const GNN_NODES = [
  { id: "n1", label: "Ravi Kumar", importance: 0.91, color: "#ff6b35" },
  { id: "n2", label: "FIR-4512", importance: 0.72, color: "#00d4ff" },
  { id: "n3", label: "Suresh D.", importance: 0.68, color: "#ff6b35" },
  { id: "n4", label: "KA-05-MN", importance: 0.61, color: "#fbbf24" },
  { id: "n5", label: "Whitefield PS", importance: 0.48, color: "#00d4ff" },
];

const AUDIT_LOG = [
  { ts: "08:47:22", action: "Prediction generated", model: "STGCN", user: "System", confidence: 91.4, outcome: "Alert issued" },
  { ts: "08:31:05", action: "SHAP explanation computed", model: "XGBoost", user: "SP Rajesh K.", confidence: 94.2, outcome: "Viewed" },
  { ts: "08:12:18", action: "Network risk score updated", model: "GNN", user: "System", confidence: 87.6, outcome: "Dashboard updated" },
  { ts: "07:58:44", action: "Anomaly detected", model: "Isolation Forest", user: "System", confidence: 88.9, outcome: "Alert issued" },
  { ts: "07:30:12", action: "MO pattern matched", model: "LangGraph", user: "SI Prakash K.", confidence: 91.8, outcome: "FIR linked" },
  { ts: "06:00:00", action: "Model retrain scheduled", model: "STGCN", user: "System", confidence: 99.0, outcome: "Completed" },
];

const tooltipStyle = {
  contentStyle: { background: "#0d1520", border: "1px solid rgba(0,180,255,0.2)", borderRadius: "2px", padding: "6px 10px" },
  labelStyle: { color: "#9db4cc", fontFamily: "var(--font-mono)", fontSize: "9px" },
  itemStyle: { fontFamily: "var(--font-mono)", fontSize: "10px" },
};

type XAIPane = "shap" | "lime" | "gnn" | "audit";

export function XAILayer() {
  const [pane, setPane] = useState<XAIPane>("shap");
  const [selectedFeature, setSelectedFeature] = useState(SHAP_FEATURES[0]);

  const PANES: { id: XAIPane; label: string; icon: React.ElementType }[] = [
    { id: "shap", label: "SHAP Visualizer", icon: BarChart3 },
    { id: "lime", label: "LIME Explanation", icon: Eye },
    { id: "gnn", label: "GNNExplainer", icon: Activity },
    { id: "audit", label: "Audit Log", icon: FileText },
  ];

  return (
    <div className="flex flex-col gap-4 pb-4">
      {/* Model confidence cards */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { model: "STGCN Crime Forecast", confidence: 91.4, status: "LIVE", color: "#c084fc" },
          { model: "Isolation Forest Anomaly", confidence: 88.9, status: "LIVE", color: "#ff6b35" },
          { model: "GNN Network Risk", confidence: 87.6, status: "LIVE", color: "#00d4ff" },
          { model: "LangGraph MO Pattern", confidence: 91.8, status: "LIVE", color: "#fbbf24" },
        ].map((m, i) => (
          <motion.div key={m.model} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="border border-border rounded-sm p-3"
            style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[9px] px-1.5 py-0.5 border border-green-500/30 bg-green-500/10 text-green-400 rounded-sm animate-pulse" style={{ fontFamily: "var(--font-mono)" }}>{m.status}</span>
              <Shield size={10} style={{ color: m.color }} />
            </div>
            <div className="text-[9px] text-muted-foreground mb-1">{m.model}</div>
            <div className="text-lg" style={{ fontFamily: "var(--font-mono)", color: m.color }}>{m.confidence}%</div>
            <div className="w-full h-0.5 bg-muted rounded-full mt-1.5">
              <div className="h-full rounded-full" style={{ width: `${m.confidence}%`, background: m.color }} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Pane nav */}
      <div className="flex gap-1 border-b border-border pb-2">
        {PANES.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setPane(id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[9px] border rounded-sm transition-colors ${pane === id ? "border-primary/50 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}
            style={{ fontFamily: "var(--font-mono)" }}>
            <Icon size={10} />
            {label.toUpperCase()}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={pane} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          {pane === "shap" && (
            <div className="grid grid-cols-[1fr_320px] gap-3">
              <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
                <div className="px-4 py-2.5 border-b border-border">
                  <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>SHAP VALUES — CRIME RISK PREDICTION</span>
                </div>
                <div className="p-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={SHAP_FEATURES.sort((a,b)=>b.shap-a.shap)} layout="vertical" margin={{ top:0, right:40, bottom:0, left:120 }}>
                      <XAxis type="number" tick={{ fill:"#5a7a99",fontSize:8,fontFamily:"var(--font-mono)" }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="feature" tick={{ fill:"#9db4cc",fontSize:8,fontFamily:"var(--font-mono)" }} axisLine={false} tickLine={false} width={118} />
                      <Tooltip {...tooltipStyle} />
                      <Bar dataKey="shap" radius={[0,2,2,0]} onClick={(d:any) => setSelectedFeature(d)}>
                        {SHAP_FEATURES.sort((a,b)=>b.shap-a.shap).map((f,i) => (
                          <Cell key={i} fill={f.direction==="pos"?"#ff6b35":"#00d4ff"} fillOpacity={0.75} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="border border-border rounded-sm p-4" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
                <div className="text-[9px] text-muted-foreground tracking-widest mb-3" style={{ fontFamily: "var(--font-mono)" }}>FEATURE EXPLANATION</div>
                <div className="text-[10px] text-primary mb-2" style={{ fontFamily: "var(--font-mono)" }}>{selectedFeature.feature}</div>
                <div className="text-sm mb-3" style={{ fontFamily: "var(--font-mono)", color: selectedFeature.direction === "pos" ? "#ff6b35" : "#00d4ff" }}>
                  SHAP: {selectedFeature.direction === "pos" ? "+" : "-"}{selectedFeature.shap.toFixed(2)}
                </div>
                <p className="text-[10px] text-muted-foreground leading-relaxed">{selectedFeature.desc}</p>
                <div className="mt-3 pt-3 border-t border-border">
                  <div className="flex gap-3">
                    <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-orange-500/60" /><span className="text-[9px] text-muted-foreground">Increases risk</span></div>
                    <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-cyan-500/60" /><span className="text-[9px] text-muted-foreground">Reduces risk</span></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {pane === "lime" && (
            <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
                <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>LIME EXPLANATION — LOCAL INSTANCE PREDICTION</span>
                <span className="text-[9px] text-primary" style={{ fontFamily: "var(--font-mono)" }}>Confidence: {LIME_EXPLANATION.confidence}%</span>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className="px-2 py-1 border border-red-500/40 bg-red-500/10 rounded-sm">
                    <span className="text-[10px] text-red-400" style={{ fontFamily: "var(--font-mono)" }}>{LIME_EXPLANATION.prediction}</span>
                  </div>
                  <span className="text-[9px] text-muted-foreground">Base probability: {LIME_EXPLANATION.baseValue}</span>
                </div>
                <div className="mb-2 text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>EVIDENCE CHAIN</div>
                <div className="flex flex-col gap-1.5">
                  {LIME_EXPLANATION.features.map((f, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                      className="flex items-center gap-3">
                      <span className="text-[9px] text-muted-foreground flex-1">{f.name}</span>
                      <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div className="h-full rounded-full" initial={{ width: 0 }}
                          animate={{ width: `${f.weight / 0.28 * 100}%` }} transition={{ duration: 0.6, delay: i * 0.07 }}
                          style={{ background: f.direction === "pos" ? "#ff6b35" : "#00d4ff" }} />
                      </div>
                      <span className="text-[9px] w-10 text-right" style={{ fontFamily: "var(--font-mono)", color: f.direction === "pos" ? "#ff6b35" : "#00d4ff" }}>
                        +{f.weight.toFixed(2)}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {pane === "gnn" && (
            <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
              <div className="px-4 py-2.5 border-b border-border">
                <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>GNN EXPLAINER — NODE IMPORTANCE SCORES</span>
              </div>
              <div className="p-4">
                <div className="text-[9px] text-muted-foreground mb-3">
                  GNNExplainer identifies which nodes and edges most influenced the network risk prediction for FIR-2024-BLR-4512.
                </div>
                <div className="flex flex-col gap-2">
                  {GNN_NODES.map((node, i) => (
                    <motion.div key={node.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.08 }}
                      className="flex items-center gap-3 p-2.5 border border-border/50 rounded-sm">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ background: node.color }} />
                      <span className="text-[10px] text-foreground flex-1">{node.label}</span>
                      <div className="w-40 h-1.5 bg-muted rounded-full overflow-hidden">
                        <motion.div className="h-full rounded-full" initial={{ width: 0 }}
                          animate={{ width: `${node.importance * 100}%` }} transition={{ duration: 0.7, delay: i * 0.08 }}
                          style={{ background: node.color }} />
                      </div>
                      <span className="text-[9px] w-8 text-right" style={{ fontFamily: "var(--font-mono)", color: node.color }}>{node.importance.toFixed(2)}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {pane === "audit" && (
            <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={11} className="text-green-400" />
                  <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>AI DECISION AUDIT LOG — TODAY</span>
                </div>
                <span className="text-[9px] text-green-400" style={{ fontFamily: "var(--font-mono)" }}>ALL DECISIONS LOGGED · TAMPER-PROOF</span>
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    {["TIME","ACTION","MODEL","USER","CONFIDENCE","OUTCOME"].map(h => (
                      <th key={h} className="text-left px-3 py-1.5 text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {AUDIT_LOG.map((log, i) => (
                    <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                      className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      <td className="px-3 py-1.5 text-muted-foreground" style={{ fontFamily: "var(--font-mono)", fontSize: "9px" }}>{log.ts}</td>
                      <td className="px-3 py-1.5 text-foreground text-[10px]">{log.action}</td>
                      <td className="px-3 py-1.5 text-primary text-[9px]" style={{ fontFamily: "var(--font-mono)" }}>{log.model}</td>
                      <td className="px-3 py-1.5 text-muted-foreground text-[9px]">{log.user}</td>
                      <td className="px-3 py-1.5 text-[9px]" style={{ fontFamily: "var(--font-mono)", color: log.confidence > 90 ? "#00ff88" : "#fbbf24" }}>{log.confidence}%</td>
                      <td className="px-3 py-1.5 text-[9px] text-muted-foreground">{log.outcome}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
