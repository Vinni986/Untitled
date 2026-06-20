import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { RefreshCw, Brain, Shield, AlertTriangle, TrendingUp, Zap, Download } from "lucide-react";

interface BriefEntry {
  id: number;
  time: string;
  confidence: number;
  severity: "critical" | "high" | "medium";
  summary: string;
  bullets: string[];
  model: string;
  tokens: number;
}

const BRIEFS: BriefEntry[] = [
  {
    id: 1,
    time: "08:47 IST",
    confidence: 94.2,
    severity: "critical",
    model: "Claude-3.5 + LangGraph",
    tokens: 1842,
    summary:
      "Crime volume increased 12% this week in East Division. Knife-related assaults surged 18% in Whitefield between 20:00–01:00 hrs. STGCN forecast indicates elevated risk for the next 72 hours across 4 high-density zones.",
    bullets: [
      "Whitefield Zone 7 has exceeded the 3σ threshold for vehicle theft — 14 incidents logged in the past 120 minutes. Immediate patrol surge recommended.",
      "Network analysis of FIR-2024-4512 identifies a 9-node gang cluster with Louvain community density 0.82. Ravi Kumar (PageRank 0.91) assessed as key hub; arrest warrant processing.",
      "Knife assault incidents near Koramangala pub corridor rose 18% week-on-week, concentrated 20:00–01:00. KDE density map shows migration from BTM corridor.",
      "Cyber fraud FIRs increased 31% in Q2 2026. IndicTrans2 analysis of Kannada complaint narratives reveals new SIM-swap pattern linked to 3 PSes.",
      "CCTNS sync: 247 FIRs ingested today. 4 auto-matched to existing NCRB warrant records. Chargesheet deadline alert: 3 FIRs due in 72 hours.",
    ],
  },
  {
    id: 2,
    time: "07:30 IST",
    confidence: 91.7,
    severity: "high",
    model: "Claude-3.5 + LangGraph",
    tokens: 1614,
    summary:
      "Overnight analysis: Hebbal flyover corridor shows 23% increase in snatching incidents. Two linked FIRs from Yelahanka and Hebbal PS share suspect vehicle KA-05-MN-4421.",
    bullets: [
      "Hebbal–Yelahanka corridor elevated: 23% snatching increase overnight. Likely linked to closure of Lal Bagh PS night patrol route.",
      "Suspect vehicle KA-05-MN-4421 spotted on ANPR at 3 locations within 40 minutes. High probability of active crime spree — broadcast issued.",
      "BTM Layout burglary cluster: 6 incidents in 72 hours, all rear-entry access, no forced lock. Behavioral profiling suggests inside-knowledge suspect.",
      "Indiranagar chain snatching: 5 incidents clustered at 06:15–07:45 window, targeting morning walkers. Demographic: elderly victims 60–75 years.",
    ],
  },
];

const SEV_CONFIG = {
  critical: { color: "text-red-400", border: "border-red-500/30", bg: "bg-red-500/10", label: "CRITICAL THREAT" },
  high: { color: "text-orange-400", border: "border-orange-500/30", bg: "bg-orange-500/10", label: "HIGH PRIORITY" },
  medium: { color: "text-yellow-400", border: "border-yellow-500/30", bg: "bg-yellow-500/10", label: "MEDIUM RISK" },
};

export function AIBrief() {
  const [briefIdx, setBriefIdx] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [lastRefresh, setLastRefresh] = useState(0);

  const brief = BRIEFS[briefIdx];
  const sev = SEV_CONFIG[brief.severity];

  const simulateStream = useCallback((text: string) => {
    setStreaming(true);
    setStreamedText("");
    let i = 0;
    const interval = setInterval(() => {
      i += Math.floor(Math.random() * 4) + 2;
      setStreamedText(text.slice(0, i));
      if (i >= text.length) {
        setStreamedText(text);
        setStreaming(false);
        clearInterval(interval);
      }
    }, 18);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    simulateStream(brief.summary);
  }, [briefIdx, simulateStream, brief.summary]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setBriefIdx((i) => (i + 1) % BRIEFS.length);
      setRefreshing(false);
      setLastRefresh(Date.now());
    }, 900);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`relative border rounded-sm overflow-hidden ${sev.border}`}
      style={{
        background: "linear-gradient(135deg, rgba(13,21,32,0.95) 0%, rgba(8,13,20,0.98) 100%)",
        backdropFilter: "blur(12px)",
      }}
    >
      {/* Top accent line */}
      <div className={`h-0.5 w-full ${brief.severity === "critical" ? "bg-gradient-to-r from-red-500 via-orange-500 to-red-500" : "bg-gradient-to-r from-orange-500 via-yellow-500 to-orange-500"}`} />

      <div className="p-4">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-sm ${sev.bg} ${sev.border} border`}>
              <Brain size={14} className={sev.color} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-foreground" style={{ fontFamily: "var(--font-sans)", fontWeight: 500 }}>
                  AI INTELLIGENCE BRIEF
                </span>
                <span className={`text-[9px] px-1.5 py-0.5 border rounded-sm ${sev.bg} ${sev.border} ${sev.color}`} style={{ fontFamily: "var(--font-mono)" }}>
                  {sev.label}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
                  Generated {brief.time} · {brief.model}
                </span>
                <span className="text-[9px] text-muted-foreground/60" style={{ fontFamily: "var(--font-mono)" }}>
                  {brief.tokens} tokens
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5">
              <div className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>CONFIDENCE</div>
              <div className="flex items-center gap-1">
                <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-primary/70 to-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${brief.confidence}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
                <span className="text-[10px] text-primary" style={{ fontFamily: "var(--font-mono)" }}>{brief.confidence}%</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-1 text-[9px] px-2 py-1 border border-border rounded-sm text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors disabled:opacity-50"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                <RefreshCw size={10} className={refreshing ? "animate-spin" : ""} />
                {refreshing ? "SYNCING…" : "REFRESH"}
              </button>
              <button className="flex items-center gap-1 text-[9px] px-2 py-1 border border-border rounded-sm text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors" style={{ fontFamily: "var(--font-mono)" }}>
                <Download size={10} />
                EXPORT
              </button>
            </div>
          </div>
        </div>

        <div className="mb-3 p-3 bg-muted/20 border border-border/50 rounded-sm">
          <p className="text-sm text-foreground leading-relaxed" style={{ fontFamily: "var(--font-sans)" }}>
            {streamedText}
            {streaming && <span className="inline-block w-0.5 h-3.5 bg-primary ml-0.5 animate-pulse align-text-bottom" />}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {brief.bullets.map((bullet, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.08, duration: 0.3 }}
              className="flex items-start gap-2.5"
            >
              <div className={`mt-1.5 w-1 h-1 rounded-full shrink-0 ${i === 0 ? "bg-red-400" : i === 1 ? "bg-orange-400" : "bg-primary/60"}`} />
              <p className="text-[11px] text-muted-foreground leading-snug">{bullet}</p>
            </motion.div>
          ))}
        </div>

        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border/50">
          {[
            { icon: Shield, label: "Security Guard", status: "PASS" },
            { icon: Zap, label: "XAI Explained", status: "SHAP+LIME" },
            { icon: TrendingUp, label: "Audit Trail", status: "LOGGED" },
          ].map(({ icon: Icon, label, status }) => (
            <div key={label} className="flex items-center gap-1.5">
              <Icon size={10} className="text-primary/60" />
              <span className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{label}:</span>
              <span className="text-[9px] text-green-400" style={{ fontFamily: "var(--font-mono)" }}>{status}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
