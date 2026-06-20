import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Shield, AlertTriangle, TrendingUp, TrendingDown, Map, Target,
  Radio, Zap, Globe, Activity, ChevronRight, ArrowUp, ArrowDown
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, AreaChart, Area, CartesianGrid
} from "recharts";

type ThreatLevel = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

const THREAT_CONFIG: Record<ThreatLevel, { color: string; bg: string; border: string; glow: string; pulse: boolean }> = {
  CRITICAL: { color: "#ff3b3b", bg: "rgba(255,59,59,0.12)", border: "rgba(255,59,59,0.5)", glow: "0 0 24px rgba(255,59,59,0.4)", pulse: true },
  HIGH:     { color: "#ff6b35", bg: "rgba(255,107,53,0.1)",  border: "rgba(255,107,53,0.4)", glow: "0 0 18px rgba(255,107,53,0.3)", pulse: true },
  MEDIUM:   { color: "#fbbf24", bg: "rgba(251,191,36,0.08)", border: "rgba(251,191,36,0.35)", glow: "0 0 12px rgba(251,191,36,0.25)", pulse: false },
  LOW:      { color: "#00ff88", bg: "rgba(0,255,136,0.07)",  border: "rgba(0,255,136,0.3)",  glow: "none", pulse: false },
};

const DISTRICT_RISK = [
  { name: "Bengaluru Urban", rank: 1, score: 9.2, level: "CRITICAL" as ThreatLevel, delta: +12, crimes: 1247, pop: 12.5 },
  { name: "Mysuru", rank: 2, score: 7.8, level: "HIGH" as ThreatLevel, delta: +8, crimes: 834, pop: 3.1 },
  { name: "Dakshina Kannada", rank: 3, score: 7.1, level: "HIGH" as ThreatLevel, delta: +5, crimes: 712, pop: 2.3 },
  { name: "Belagavi", rank: 4, score: 6.8, level: "HIGH" as ThreatLevel, delta: -3, crimes: 689, pop: 5.0 },
  { name: "Tumakuru", rank: 5, score: 6.2, level: "MEDIUM" as ThreatLevel, delta: +2, crimes: 541, pop: 2.7 },
  { name: "Kalaburagi", rank: 6, score: 5.9, level: "MEDIUM" as ThreatLevel, delta: -1, crimes: 498, pop: 2.6 },
  { name: "Hubballi-Dharwad", rank: 7, score: 5.6, level: "MEDIUM" as ThreatLevel, delta: +4, crimes: 467, pop: 2.2 },
  { name: "Shivamogga", rank: 8, score: 4.8, level: "LOW" as ThreatLevel, delta: -5, crimes: 312, pop: 1.8 },
];

const CRIME_FORECAST = [
  { week: "W1", predicted: 1420, actual: 1398 },
  { week: "W2", predicted: 1467, actual: 1489 },
  { week: "W3", predicted: 1512, actual: 1498 },
  { week: "W4", predicted: 1558, actual: null },
  { week: "W5", predicted: 1603, actual: null },
  { week: "W6", predicted: 1571, actual: null },
];

const THREAT_DIMS = [
  { dim: "Organized Crime", score: 82 },
  { dim: "Cyber Crime", score: 74 },
  { dim: "Violent Crime", score: 68 },
  { dim: "Property Crime", score: 91 },
  { dim: "Drug Network", score: 63 },
  { dim: "Human Trafficking", score: 45 },
];

const STRATEGIC_RECS = [
  { priority: "P1", action: "Deploy 3 additional night patrol units to Whitefield–Marathahalli corridor", category: "Resource Deployment", deadline: "72h" },
  { priority: "P1", action: "Arrest warrants for Louvain Community C1 leaders (9 suspects identified)", category: "Criminal Network", deadline: "48h" },
  { priority: "P2", action: "Cybercrime cell SIM-swap task force activation — 17 linked FIRs", category: "Cyber Crime", deadline: "7 days" },
  { priority: "P2", action: "Senior citizen vulnerability alert: morning walk corridor patrols 06:00–08:30", category: "Community Safety", deadline: "Immediate" },
  { priority: "P3", action: "Chargesheet deadline compliance review: 3 FIRs overdue this week", category: "Investigation Quality", deadline: "7 days" },
  { priority: "P3", action: "Cross-district MO match: Hebbal and Yelahanka burglaries — joint investigation", category: "Investigation", deadline: "14 days" },
];

const ORGANIZED_CRIME = [
  { gang: "Vehicle Syndicate Alpha", members: 14, activeFIRs: 38, districts: 3, riskScore: 9.4, leader: "Ravi Kumar" },
  { gang: "Snatching Ring Omega", members: 9, activeFIRs: 22, districts: 2, riskScore: 8.2, leader: "Suresh D." },
  { gang: "Cyber Fraud Cell Delta", members: 6, activeFIRs: 17, districts: 4, riskScore: 7.1, leader: "Unknown" },
  { gang: "Narcotics Cell Beta", members: 11, activeFIRs: 14, districts: 5, riskScore: 6.8, leader: "Under Inv." },
];

const tooltipStyle = {
  contentStyle: { background: "#0d1520", border: "1px solid rgba(0,180,255,0.2)", borderRadius: "2px", padding: "6px 10px" },
  labelStyle: { color: "#9db4cc", fontFamily: "var(--font-mono)", fontSize: "9px" },
  itemStyle: { fontFamily: "var(--font-mono)", fontSize: "10px" },
};

function ThreatBadge({ level }: { level: ThreatLevel }) {
  const cfg = THREAT_CONFIG[level];
  return (
    <span
      className={`text-[9px] px-1.5 py-0.5 border rounded-sm ${cfg.pulse ? "animate-pulse" : ""}`}
      style={{ color: cfg.color, background: cfg.bg, borderColor: cfg.border, fontFamily: "var(--font-mono)" }}
    >
      {level}
    </span>
  );
}

export function FusionCenter() {
  const [currentLevel] = useState<ThreatLevel>("HIGH");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 2000);
    return () => clearInterval(id);
  }, []);

  const cfg = THREAT_CONFIG[currentLevel];

  return (
    <div className="flex flex-col gap-4 pb-4">
      {/* State Threat Level Banner */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="border rounded-sm p-4 relative overflow-hidden"
        style={{ background: cfg.bg, borderColor: cfg.border, boxShadow: cfg.glow }}
      >
        <div className="absolute inset-0 opacity-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="absolute border-l" style={{ left: `${i * 14}%`, top: 0, bottom: 0, borderColor: cfg.color }} />
          ))}
        </div>
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Shield size={32} style={{ color: cfg.color }} />
              {cfg.pulse && <span className="absolute inset-0 animate-ping rounded-full opacity-30" style={{ background: cfg.color }} />}
            </div>
            <div>
              <div className="text-[9px] text-muted-foreground tracking-widest mb-0.5" style={{ fontFamily: "var(--font-mono)" }}>KARNATAKA STATE THREAT LEVEL</div>
              <div className="text-2xl tracking-widest" style={{ fontFamily: "var(--font-mono)", color: cfg.color }}>{currentLevel}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                Elevated due to organized crime activity in Bengaluru Urban · Reviewed 08:00 IST
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {([["LOW","#00ff88"],["MEDIUM","#fbbf24"],["HIGH","#ff6b35"],["CRITICAL","#ff3b3b"]] as [ThreatLevel, string][]).map(([lvl, col]) => (
              <div key={lvl} className={`flex flex-col items-center gap-1 px-3 py-2 border rounded-sm ${lvl === currentLevel ? "ring-1" : "opacity-40"}`}
                style={{ borderColor: col, ringColor: col, background: `${col}10` }}>
                <div className="w-2 h-2 rounded-full" style={{ background: col }} />
                <span className="text-[8px]" style={{ color: col, fontFamily: "var(--font-mono)" }}>{lvl}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Top KPIs */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "STATE FIRs TODAY", value: "1,247", delta: "+8.3%", up: true, color: "#ff6b35" },
          { label: "ACTIVE GANG NETWORKS", value: "4", delta: "+1 new", up: true, color: "#ff3b3b" },
          { label: "DISTRICTS AT HIGH RISK", value: "3", delta: "of 30", up: false, color: "#fbbf24" },
          { label: "WARRANTS PENDING", value: "89", delta: "-12 executed", up: false, color: "#00d4ff" },
        ].map((kpi, i) => (
          <motion.div key={kpi.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="border border-border rounded-sm p-3"
            style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
            <div className="text-[9px] text-muted-foreground tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>{kpi.label}</div>
            <div className="text-xl" style={{ fontFamily: "var(--font-mono)", color: kpi.color }}>{kpi.value}</div>
            <div className={`text-[9px] mt-0.5 flex items-center gap-0.5 ${kpi.up ? "text-red-400" : "text-green-400"}`} style={{ fontFamily: "var(--font-mono)" }}>
              {kpi.up ? <ArrowUp size={9} /> : <ArrowDown size={9} />}{kpi.delta}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_320px] gap-3">
        {/* Crime Forecast */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border">
            <TrendingUp size={11} className="text-primary" />
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>EMERGING CRIME FORECAST — 6-WEEK HORIZON</span>
            <span className="ml-auto text-[9px] text-primary/60" style={{ fontFamily: "var(--font-mono)" }}>STGCN MODEL</span>
          </div>
          <div className="p-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CRIME_FORECAST} margin={{ top: 4, right: 10, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c084fc" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#c084fc" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00d4ff" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#00d4ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(0,180,255,0.05)" />
                <XAxis dataKey="week" tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Area type="monotone" dataKey="predicted" stroke="#c084fc" strokeWidth={1.5} strokeDasharray="4 2" fill="url(#predGrad)" name="Predicted" connectNulls />
                <Area type="monotone" dataKey="actual" stroke="#00d4ff" strokeWidth={1.5} fill="url(#actGrad)" name="Actual" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Threat Radar */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-4 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>STATE THREAT DIMENSIONS</span>
          </div>
          <div className="p-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={THREAT_DIMS} margin={{ top: 0, right: 20, bottom: 0, left: 20 }}>
                <PolarGrid stroke="rgba(0,180,255,0.1)" />
                <PolarAngleAxis dataKey="dim" tick={{ fill: "#5a7a99", fontSize: 7, fontFamily: "var(--font-mono)" }} />
                <Radar dataKey="score" stroke="#ff6b35" fill="#ff6b35" fillOpacity={0.15} strokeWidth={1.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_280px] gap-3">
        {/* District Risk Ranking */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-4 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>DISTRICT RISK RANKING — KARNATAKA</span>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["#","DISTRICT","RISK SCORE","LEVEL","30D CRIMES","POP (M)","ΔTREND"].map((h) => (
                  <th key={h} className="text-left px-3 py-1.5 text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DISTRICT_RISK.map((d, i) => (
                <motion.tr key={d.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                  className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="px-3 py-1.5 text-muted-foreground/60" style={{ fontFamily: "var(--font-mono)" }}>{d.rank}</td>
                  <td className="px-3 py-1.5 text-foreground">{d.name}</td>
                  <td className="px-3 py-1.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-14 h-1 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${d.score * 10}%`, background: THREAT_CONFIG[d.level].color }} />
                      </div>
                      <span style={{ fontFamily: "var(--font-mono)", color: THREAT_CONFIG[d.level].color, fontSize: "10px" }}>{d.score}</span>
                    </div>
                  </td>
                  <td className="px-3 py-1.5"><ThreatBadge level={d.level} /></td>
                  <td className="px-3 py-1.5 text-foreground" style={{ fontFamily: "var(--font-mono)", fontSize: "10px" }}>{d.crimes}</td>
                  <td className="px-3 py-1.5 text-muted-foreground" style={{ fontFamily: "var(--font-mono)", fontSize: "10px" }}>{d.pop}M</td>
                  <td className="px-3 py-1.5">
                    <span className={`text-[9px] flex items-center gap-0.5 ${d.delta > 0 ? "text-red-400" : "text-green-400"}`} style={{ fontFamily: "var(--font-mono)" }}>
                      {d.delta > 0 ? <ArrowUp size={9} /> : <ArrowDown size={9} />}{Math.abs(d.delta)}%
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Organized Crime Monitor */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border">
            <Radio size={11} className="text-accent" />
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>ORGANIZED CRIME MONITOR</span>
          </div>
          <div className="flex flex-col divide-y divide-border/50">
            {ORGANIZED_CRIME.map((gang, i) => (
              <motion.div key={gang.gang} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.08 }} className="p-3 hover:bg-muted/10 transition-colors">
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <div className="text-[10px] text-foreground">{gang.gang}</div>
                    <div className="text-[9px] text-muted-foreground">Leader: {gang.leader}</div>
                  </div>
                  <div className="text-sm" style={{ fontFamily: "var(--font-mono)", color: gang.riskScore > 9 ? "#ff3b3b" : gang.riskScore > 8 ? "#ff6b35" : "#fbbf24" }}>
                    {gang.riskScore}
                  </div>
                </div>
                <div className="flex gap-3">
                  {[["MEMBERS", gang.members],["FIRs", gang.activeFIRs],["DISTRICTS", gang.districts]].map(([l,v]) => (
                    <div key={String(l)}>
                      <div className="text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{l}</div>
                      <div className="text-[10px] text-primary" style={{ fontFamily: "var(--font-mono)" }}>{v}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Strategic Recommendations */}
      <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border">
          <Target size={11} className="text-primary" />
          <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>STRATEGIC RECOMMENDATIONS — AI-GENERATED</span>
        </div>
        <div className="grid grid-cols-2 gap-0 divide-x divide-border">
          {STRATEGIC_RECS.map((rec, i) => (
            <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}
              className="flex items-start gap-3 p-3 border-b border-border/50 hover:bg-muted/10 transition-colors">
              <span className={`text-[9px] px-1.5 py-0.5 border rounded-sm shrink-0 ${
                rec.priority === "P1" ? "text-red-400 border-red-500/30 bg-red-500/10" :
                rec.priority === "P2" ? "text-orange-400 border-orange-500/30 bg-orange-500/10" :
                "text-yellow-400 border-yellow-500/30 bg-yellow-500/10"
              }`} style={{ fontFamily: "var(--font-mono)" }}>{rec.priority}</span>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-foreground leading-snug">{rec.action}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[9px] text-muted-foreground/70">{rec.category}</span>
                  <span className="text-[9px] text-primary" style={{ fontFamily: "var(--font-mono)" }}>DUE: {rec.deadline}</span>
                </div>
              </div>
              <ChevronRight size={11} className="text-muted-foreground/40 shrink-0" />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
