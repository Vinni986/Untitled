import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Cpu, ChevronRight, TrendingUp, MapPin, Clock, AlertTriangle } from "lucide-react";

interface MOPattern {
  id: string;
  title: string;
  cluster: string;
  confidence: number;
  severity: "critical" | "high" | "medium";
  narrative: string;
  method: string;
  time: string;
  location: string;
  frequency: number;
  entryMethod: string;
  trend: string;
}

const PATTERNS: MOPattern[] = [
  {
    id: "mo1",
    title: "Rear-Entry Residential Burglary",
    cluster: "Koramangala–BTM Corridor",
    confidence: 92.4,
    severity: "critical",
    narrative: "Most burglaries occur between 23:00–03:00 in Koramangala using rear-entry access points. Suspects target ground-floor flats with unmonitored rear access. 94% share identical MO: no forced lock, entry via unlatched windows or terrace access. Socio-demographic profile: single males, 22–34, operating in 2-person teams.",
    method: "Unlatched window / terrace access",
    time: "23:00 – 03:00",
    location: "Koramangala, BTM, Jayanagar",
    frequency: 38,
    entryMethod: "Rear-access, no forced entry",
    trend: "+23% in 60 days",
  },
  {
    id: "mo2",
    title: "Morning Snatching Spree",
    cluster: "Indiranagar–Hebbal Loop",
    confidence: 88.7,
    severity: "high",
    narrative: "Chain and mobile snatching concentrated between 06:00–08:30 along morning walk routes. Perpetrators operate solo on bicycles, targeting senior citizens and women. STGCN forecasts continued elevation through the next 14 days. Witness narratives translated via IndicTrans2 show consistent descriptions.",
    method: "Bicycle snatch-and-flee",
    time: "06:00 – 08:30",
    location: "Indiranagar, Hebbal, Yelahanka",
    frequency: 24,
    entryMethod: "Open street, high-foot-traffic",
    trend: "+18% week-on-week",
  },
  {
    id: "mo3",
    title: "Pub Corridor Knife Assaults",
    cluster: "Whitefield Entertainment Zone",
    confidence: 85.1,
    severity: "critical",
    narrative: "Knife-related assaults in Whitefield pub corridor surged 18% this week. Incidents cluster between 20:00–02:00, Saturday peak. Gang-linked suspects (Louvain community C1) identified. PageRank analysis shows 3 high-centrality nodes active in area.",
    method: "Bladed weapon, targeted assault",
    time: "20:00 – 02:00",
    location: "Whitefield, ITPL Corridor",
    frequency: 19,
    entryMethod: "Altercation escalation",
    trend: "+18% in 7 days",
  },
  {
    id: "mo4",
    title: "SIM-Swap Cyber Fraud Campaign",
    cluster: "Pan-Bengaluru Urban",
    confidence: 79.3,
    severity: "high",
    narrative: "IndicTrans2 analysis of Kannada FIR narratives reveals coordinated SIM-swap fraud targeting bank customers. Victims report calls posing as telecom executives. Geographic spread across 3 PS areas suggests centralized operation. Cyber Cell linked to 17 FIRs filed in June 2026.",
    method: "Vishing + SIM swap + UPI transfer",
    time: "10:00 – 18:00 (business hours)",
    location: "Across Bengaluru urban, 3 PSes",
    frequency: 17,
    entryMethod: "Telephonic social engineering",
    trend: "+31% in Q2 2026",
  },
];

const SEV_CONFIG = {
  critical: { color: "text-red-400", border: "border-red-500/30", bg: "bg-red-500/10" },
  high: { color: "text-orange-400", border: "border-orange-500/30", bg: "bg-orange-500/10" },
  medium: { color: "text-yellow-400", border: "border-yellow-500/30", bg: "bg-yellow-500/10" },
};

export function ModusOperandi() {
  const [selected, setSelected] = useState<string>(PATTERNS[0].id);

  const activePattern = PATTERNS.find((p) => p.id === selected)!;
  const sev = SEV_CONFIG[activePattern.severity];

  return (
    <div
      className="border border-border rounded-sm overflow-hidden"
      style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}
    >
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border">
        <Cpu size={11} className="text-primary" />
        <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
          MODUS OPERANDI INTELLIGENCE — AI PATTERN DISCOVERY
        </span>
        <div className="ml-auto flex items-center gap-1.5 text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          IndicTrans2 · LangGraph · STGCN
        </div>
      </div>

      <div className="grid grid-cols-[240px_1fr]">
        {/* Pattern list */}
        <div className="border-r border-border">
          {PATTERNS.map((pattern) => {
            const s = SEV_CONFIG[pattern.severity];
            const isActive = pattern.id === selected;
            return (
              <button
                key={pattern.id}
                onClick={() => setSelected(pattern.id)}
                className={`w-full text-left p-3 border-b border-border/50 hover:bg-muted/20 transition-colors ${isActive ? "bg-primary/5 border-l-2 border-l-primary" : "border-l-2 border-l-transparent"}`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span className={`text-[8px] px-1 border rounded-sm ${s.bg} ${s.border} ${s.color}`} style={{ fontFamily: "var(--font-mono)" }}>
                    {pattern.severity.toUpperCase()}
                  </span>
                  <span className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
                    {pattern.confidence}%
                  </span>
                </div>
                <div className={`text-[10px] leading-snug ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                  {pattern.title}
                </div>
                <div className="text-[9px] text-muted-foreground/60 mt-0.5">{pattern.cluster}</div>
              </button>
            );
          })}
        </div>

        {/* Pattern detail */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activePattern.id}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2 }}
            className="p-4 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[9px] px-1.5 py-0.5 border rounded-sm ${sev.bg} ${sev.border} ${sev.color}`} style={{ fontFamily: "var(--font-mono)" }}>
                    {activePattern.severity.toUpperCase()} THREAT
                  </span>
                  <span className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
                    Confidence: {activePattern.confidence}%
                  </span>
                </div>
                <h3 className="text-sm text-foreground">{activePattern.title}</h3>
                <div className="text-[9px] text-muted-foreground mt-0.5">{activePattern.cluster}</div>
              </div>
              <div className={`text-[9px] px-2 py-1 border rounded-sm ${activePattern.trend.startsWith("+") ? "text-red-400 border-red-500/30 bg-red-500/10" : "text-green-400 border-green-500/30 bg-green-500/10"}`} style={{ fontFamily: "var(--font-mono)" }}>
                TREND: {activePattern.trend}
              </div>
            </div>

            <div className={`p-3 border rounded-sm ${sev.border} ${sev.bg}`}>
              <div className="flex items-center gap-1.5 mb-1.5">
                <Cpu size={10} className={sev.color} />
                <span className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>AI NARRATIVE INSIGHT</span>
              </div>
              <p className="text-[11px] text-foreground leading-relaxed">{activePattern.narrative}</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: AlertTriangle, label: "ENTRY METHOD", value: activePattern.entryMethod },
                { icon: TrendingUp, label: "METHOD", value: activePattern.method },
                { icon: Clock, label: "PEAK TIME", value: activePattern.time },
                { icon: MapPin, label: "LOCATIONS", value: activePattern.location },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="p-2 bg-muted/30 border border-border rounded-sm">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <Icon size={9} className="text-primary" />
                    <span className="text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{label}</span>
                  </div>
                  <div className="text-[10px] text-foreground">{value}</div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
                <AlertTriangle size={9} className="text-accent" />
                {activePattern.frequency} incidents in pattern cluster · 30-day window
              </div>
              <button className="flex items-center gap-1 text-[9px] text-primary border border-primary/30 px-2 py-1 rounded-sm hover:bg-primary/10 transition-colors" style={{ fontFamily: "var(--font-mono)" }}>
                FULL REPORT <ChevronRight size={10} />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
