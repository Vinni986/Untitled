import { motion } from "motion/react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";

const AGE_DIST = [
  { age: "0–10", count: 34, color: "#c084fc" },
  { age: "11–17", count: 89, color: "#a855f7" },
  { age: "18–24", count: 312, color: "#ff6b35" },
  { age: "25–34", count: 487, color: "#ff3b3b" },
  { age: "35–44", count: 428, color: "#fbbf24" },
  { age: "45–54", count: 298, color: "#00d4ff" },
  { age: "55–64", count: 187, color: "#22d3ee" },
  { age: "65+", count: 143, color: "#4ade80" },
];

const GENDER_DATA = [
  { name: "Male", value: 1241, color: "#00d4ff" },
  { name: "Female", value: 698, color: "#c084fc" },
  { name: "Transgender", value: 39, color: "#fbbf24" },
  { name: "Unknown", value: 54, color: "#5a7a99" },
];

const VICTIM_CATS = [
  { category: "Pedestrian", count: 387, pct: 0.77, risk: "high" },
  { category: "Vehicle Owner", count: 312, pct: 0.62, risk: "high" },
  { category: "Senior Citizen", count: 287, pct: 0.57, risk: "critical" },
  { category: "Women Alone", count: 241, pct: 0.48, risk: "critical" },
  { category: "Small Business", count: 198, pct: 0.39, risk: "medium" },
  { category: "Student", count: 143, pct: 0.28, risk: "medium" },
];

const RISK_SEGMENTS = [
  { label: "ULTRA HIGH RISK", criteria: "Senior, Female, Night, Isolated area", count: 312, color: "#ff3b3b" },
  { label: "HIGH RISK", criteria: "Youth 18–24, Dense zones, Evening hours", count: 487, color: "#ff6b35" },
  { label: "MODERATE RISK", criteria: "Working age, Daytime, Commercial zones", count: 698, color: "#fbbf24" },
  { label: "LOW RISK", criteria: "Residential, Daytime, Surveillance active", count: 481, color: "#00d4ff" },
];

const tooltipStyle = {
  contentStyle: { background: "#0d1520", border: "1px solid rgba(0,180,255,0.2)", borderRadius: "2px", padding: "6px 10px" },
  labelStyle: { color: "#9db4cc", fontFamily: "var(--font-mono)", fontSize: "9px" },
  itemStyle: { color: "#d0d8e8", fontFamily: "var(--font-mono)", fontSize: "10px" },
};

const RISK_COLORS = { critical: "text-red-400", high: "text-orange-400", medium: "text-yellow-400" };

export function VictimDemographics() {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-[1fr_240px] gap-3">
        {/* Age histogram */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-4 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>VICTIM AGE DISTRIBUTION</span>
          </div>
          <div className="p-4 h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={AGE_DIST} margin={{ top: 4, right: 10, bottom: 0, left: -20 }}>
                <XAxis dataKey="age" tick={{ fill: "#9db4cc", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="count" name="Victims" radius={[2, 2, 0, 0]}>
                  {AGE_DIST.map((entry, i) => <Cell key={i} fill={entry.color} fillOpacity={0.75} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gender donut */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-4 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>GENDER BREAKDOWN</span>
          </div>
          <div className="p-4">
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={GENDER_DATA} cx="50%" cy="50%" innerRadius={35} outerRadius={52} dataKey="value" labelLine={false}>
                    {GENDER_DATA.map((entry, i) => <Cell key={i} fill={entry.color} fillOpacity={0.75} stroke={entry.color} strokeWidth={0.5} />)}
                  </Pie>
                  <Tooltip {...tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-1 mt-1">
              {GENDER_DATA.map((g) => (
                <div key={g.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: g.color }} />
                    <span className="text-[9px] text-muted-foreground">{g.name}</span>
                  </div>
                  <span className="text-[9px]" style={{ fontFamily: "var(--font-mono)", color: g.color }}>{g.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Victim categories */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-4 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>VICTIM CATEGORY ANALYSIS</span>
          </div>
          <div className="p-4 flex flex-col gap-2">
            {VICTIM_CATS.map((cat, i) => (
              <motion.div key={cat.category} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }} className="flex items-center gap-3">
                <span className="text-[9px] text-muted-foreground w-28 shrink-0">{cat.category}</span>
                <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-primary/60 to-primary"
                    initial={{ width: 0 }} animate={{ width: `${cat.pct * 100}%` }} transition={{ duration: 0.7, delay: i * 0.06 }}
                  />
                </div>
                <span className="text-[9px] w-8 text-right" style={{ fontFamily: "var(--font-mono)", color: cat.risk === "critical" ? "#ff3b3b" : cat.risk === "high" ? "#ff6b35" : "#fbbf24" }}>
                  {cat.count}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Risk segmentation */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-4 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>RISK PROFILE SEGMENTATION</span>
          </div>
          <div className="p-4 flex flex-col gap-2.5">
            {RISK_SEGMENTS.map((seg, i) => (
              <motion.div
                key={seg.label}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-start gap-2.5"
              >
                <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: seg.color }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px]" style={{ fontFamily: "var(--font-mono)", color: seg.color }}>{seg.label}</span>
                    <span className="text-[9px] text-foreground" style={{ fontFamily: "var(--font-mono)" }}>{seg.count}</span>
                  </div>
                  <div className="text-[9px] text-muted-foreground mt-0.5 leading-snug">{seg.criteria}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
