import { motion } from "motion/react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Legend,
} from "recharts";

const WEAPON_DIST = [
  { name: "Knife / Sharp Object", value: 892, color: "#ff3b3b" },
  { name: "Blunt Object", value: 643, color: "#ff6b35" },
  { name: "Firearm", value: 287, color: "#fbbf24" },
  { name: "Chemical / Acid", value: 134, color: "#c084fc" },
  { name: "Bare Hands", value: 1247, color: "#00d4ff" },
  { name: "Vehicle", value: 389, color: "#22d3ee" },
  { name: "Other / Unknown", value: 312, color: "#5a7a99" },
];

const CRIME_TYPES_SHORT = ["Robbery", "Assault", "Murder", "POCSO", "Dacoity", "Kidnap"];
const WEAPON_TYPES_SHORT = ["Knife", "Blunt", "Firearm", "Chem", "Hands", "Vehicle"];

const HEATMAP_DATA: number[][] = [
  [82, 45, 12, 5, 28, 31],
  [55, 78, 8, 2, 62, 45],
  [71, 39, 88, 14, 21, 53],
  [12, 8, 4, 91, 6, 9],
  [89, 52, 33, 18, 44, 62],
  [38, 21, 41, 11, 75, 48],
];

const MONTHLY_TREND = [
  { month: "Jan", knife: 68, blunt: 52, firearm: 24, vehicle: 31 },
  { month: "Feb", knife: 72, blunt: 48, firearm: 28, vehicle: 29 },
  { month: "Mar", knife: 78, blunt: 55, firearm: 22, vehicle: 35 },
  { month: "Apr", knife: 84, blunt: 61, firearm: 31, vehicle: 38 },
  { month: "May", knife: 91, blunt: 58, firearm: 29, vehicle: 42 },
  { month: "Jun", knife: 97, blunt: 63, firearm: 34, vehicle: 45 },
];

const tooltipStyle = {
  contentStyle: { background: "#0d1520", border: "1px solid rgba(0,180,255,0.2)", borderRadius: "2px", padding: "6px 10px" },
  labelStyle: { color: "#9db4cc", fontFamily: "var(--font-mono)", fontSize: "9px" },
  itemStyle: { fontFamily: "var(--font-mono)", fontSize: "10px" },
};

const PanelShell = ({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) => (
  <div
    className={`border border-border rounded-sm overflow-hidden ${className}`}
    style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}
  >
    <div className="px-4 py-2.5 border-b border-border">
      <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>{title}</span>
    </div>
    {children}
  </div>
);

const CUSTOM_LABEL = ({ cx, cy, midAngle, innerRadius, outerRadius, name, value, percent }: any) => {
  if (percent < 0.07) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="rgba(208,216,232,0.9)" textAnchor="middle" dominantBaseline="central" fontSize={7} fontFamily="JetBrains Mono,monospace">
      {(percent * 100).toFixed(0)}%
    </text>
  );
};

function getHeatColor(value: number) {
  if (value > 75) return `rgba(255,59,59,${0.3 + value / 200})`;
  if (value > 55) return `rgba(255,107,53,${0.25 + value / 250})`;
  if (value > 35) return `rgba(251,191,36,${0.2 + value / 300})`;
  return `rgba(0,180,255,${0.1 + value / 500})`;
}

export function WeaponIntelligence() {
  const totalWeapons = WEAPON_DIST.reduce((s, w) => s + w.value, 0);
  const mostUsed = [...WEAPON_DIST].sort((a, b) => b.value - a.value)[0];
  const firearm = WEAPON_DIST.find((w) => w.name.includes("Firearm"))!;
  const knife = WEAPON_DIST.find((w) => w.name.includes("Knife"))!;

  return (
    <div className="flex flex-col gap-3">
      {/* KPI Row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "MOST USED WEAPON", value: "Bare Hands", sub: `${mostUsed.value} incidents · 33%`, color: "#00d4ff" },
          { label: "KNIFE / SHARP OBJECT GROWTH", value: "+18%", sub: "Week-on-week · Whitefield concentrated", color: "#ff3b3b" },
          { label: "HIGH-RISK CATEGORY", value: "Firearm", sub: `${firearm.value} cases · 3 linked to gangs`, color: "#fbbf24" },
        ].map(({ label, value, sub, color }) => (
          <div
            key={label}
            className="border border-border rounded-sm p-3"
            style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}
          >
            <div className="text-[9px] text-muted-foreground tracking-widest mb-1.5" style={{ fontFamily: "var(--font-mono)" }}>{label}</div>
            <div className="text-lg" style={{ fontFamily: "var(--font-mono)", color }}>{value}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">{sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[280px_1fr] gap-3">
        {/* Donut chart */}
        <PanelShell title="WEAPON DISTRIBUTION">
          <div className="p-4">
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={WEAPON_DIST} cx="50%" cy="50%" innerRadius={42} outerRadius={70} dataKey="value" labelLine={false} label={<CUSTOM_LABEL />}>
                    {WEAPON_DIST.map((entry, i) => (
                      <Cell key={i} fill={entry.color} fillOpacity={0.75} stroke={entry.color} strokeWidth={0.5} />
                    ))}
                  </Pie>
                  <Tooltip {...tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-1 mt-1">
              {WEAPON_DIST.map((w) => (
                <div key={w.name} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: w.color }} />
                  <span className="text-[9px] text-muted-foreground flex-1 truncate">{w.name}</span>
                  <span className="text-[9px]" style={{ fontFamily: "var(--font-mono)", color: w.color }}>{w.value}</span>
                </div>
              ))}
            </div>
          </div>
        </PanelShell>

        <div className="flex flex-col gap-3">
          {/* Heatmap */}
          <PanelShell title="WEAPON × CRIME TYPE HEATMAP">
            <div className="p-4 overflow-x-auto">
              <div className="flex gap-0 mb-1 ml-16">
                {CRIME_TYPES_SHORT.map((c) => (
                  <div key={c} className="w-12 text-center text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{c}</div>
                ))}
              </div>
              {WEAPON_TYPES_SHORT.map((weapon, wi) => (
                <div key={weapon} className="flex items-center gap-0 mb-0.5">
                  <div className="w-16 text-[8px] text-muted-foreground text-right pr-2 shrink-0" style={{ fontFamily: "var(--font-mono)" }}>{weapon}</div>
                  {HEATMAP_DATA[wi].map((val, ci) => (
                    <motion.div
                      key={ci}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: (wi * 6 + ci) * 0.01 }}
                      className="w-12 h-7 flex items-center justify-center text-[8px] border border-background/20 cursor-pointer hover:scale-110 transition-transform"
                      style={{ background: getHeatColor(val), fontFamily: "var(--font-mono)", color: val > 55 ? "#fff" : "#9db4cc" }}
                      title={`${weapon} × ${CRIME_TYPES_SHORT[ci]}: ${val}%`}
                    >
                      {val}
                    </motion.div>
                  ))}
                </div>
              ))}
              <div className="flex items-center gap-2 mt-2">
                {[
                  { label: "LOW", color: "rgba(0,180,255,0.25)" },
                  { label: "MED", color: "rgba(251,191,36,0.4)" },
                  { label: "HIGH", color: "rgba(255,107,53,0.55)" },
                  { label: "CRITICAL", color: "rgba(255,59,59,0.7)" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-1">
                    <div className="w-8 h-2 rounded-sm" style={{ background: item.color }} />
                    <span className="text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </PanelShell>

          {/* Monthly trend */}
          <PanelShell title="MONTHLY WEAPON TREND — JAN–JUN 2026">
            <div className="p-4 h-36">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={MONTHLY_TREND} margin={{ top: 0, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid stroke="rgba(0,180,255,0.06)" />
                  <XAxis dataKey="month" tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <Tooltip {...tooltipStyle} />
                  <Line type="monotone" dataKey="knife" stroke="#ff3b3b" strokeWidth={1.5} dot={false} name="Knife" />
                  <Line type="monotone" dataKey="blunt" stroke="#ff6b35" strokeWidth={1.5} dot={false} name="Blunt" />
                  <Line type="monotone" dataKey="firearm" stroke="#fbbf24" strokeWidth={1.5} dot={false} name="Firearm" />
                  <Line type="monotone" dataKey="vehicle" stroke="#00d4ff" strokeWidth={1.5} dot={false} name="Vehicle" />
                  <Legend wrapperStyle={{ fontSize: "9px", fontFamily: "var(--font-mono)" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </PanelShell>
        </div>
      </div>
    </div>
  );
}
