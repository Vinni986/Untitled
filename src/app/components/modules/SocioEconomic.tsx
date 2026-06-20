import { useState } from "react";
import { motion } from "motion/react";
import {
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, LineChart, Line, Legend
} from "recharts";
import { Globe, TrendingUp, AlertTriangle, Users } from "lucide-react";

const DISTRICTS = [
  { name: "Bengaluru Urban", pop: 12.5, literacy: 88, unemployment: 4.2, urbanization: 98, crimeRate: 99, migration: 91, dvi: 8.7, svi: 7.9, cpi: 9.2 },
  { name: "Mysuru", pop: 3.1, literacy: 79, unemployment: 6.8, urbanization: 62, crimeRate: 68, migration: 45, dvi: 6.2, svi: 5.8, cpi: 6.9 },
  { name: "Dakshina Kannada", pop: 2.3, literacy: 86, unemployment: 5.1, urbanization: 57, crimeRate: 58, migration: 38, dvi: 5.4, svi: 4.9, cpi: 5.8 },
  { name: "Belagavi", pop: 5.0, literacy: 71, unemployment: 9.2, urbanization: 41, crimeRate: 56, migration: 52, dvi: 7.1, svi: 7.8, cpi: 6.2 },
  { name: "Tumakuru", pop: 2.7, literacy: 74, unemployment: 8.4, urbanization: 38, crimeRate: 44, migration: 34, dvi: 5.8, svi: 6.2, cpi: 5.1 },
  { name: "Kalaburagi", pop: 2.6, literacy: 64, unemployment: 12.1, urbanization: 32, crimeRate: 52, migration: 62, dvi: 7.8, svi: 8.4, cpi: 6.8 },
  { name: "Hubballi-Dharwad", pop: 2.2, literacy: 78, unemployment: 7.3, urbanization: 48, crimeRate: 38, migration: 41, dvi: 5.2, svi: 5.4, cpi: 4.9 },
  { name: "Shivamogga", pop: 1.8, literacy: 81, unemployment: 5.8, urbanization: 44, crimeRate: 26, migration: 28, dvi: 3.9, svi: 4.1, cpi: 3.8 },
  { name: "Bidar", pop: 1.7, literacy: 62, unemployment: 13.4, urbanization: 29, crimeRate: 41, migration: 58, dvi: 7.2, svi: 7.9, cpi: 6.4 },
  { name: "Raichur", pop: 1.9, literacy: 59, unemployment: 14.8, urbanization: 26, crimeRate: 45, migration: 71, dvi: 8.1, svi: 8.7, cpi: 7.2 },
];

type ScatterMetric = "unemployment" | "literacy" | "urbanization" | "migration";

const SCATTER_CONFIGS: Record<ScatterMetric, { xLabel: string; insight: string; color: string }> = {
  unemployment: { xLabel: "Unemployment Rate (%)", insight: "Districts with unemployment >10% show 38% higher violent crime rates. Kalaburagi and Raichur are critical intervention zones.", color: "#ff6b35" },
  literacy: { xLabel: "Literacy Rate (%)", insight: "Each 10% decrease in literacy correlates with a 22% increase in crime rate. Lowest-literacy districts require targeted education-crime prevention programs.", color: "#00d4ff" },
  urbanization: { xLabel: "Urbanization (%)", insight: "Districts with rapid urbanization show 22% higher property-related crime vs state averages. Infrastructure investment lags behind population growth.", color: "#c084fc" },
  migration: { xLabel: "Migration Index", insight: "High in-migration districts show property crime spikes within 18 months. Bengaluru Urban's migration index is 91 — highest in state.", color: "#fbbf24" },
};

const HEATMAP_ROWS = ["Crime Rate", "Unemployment", "Literacy (inv)", "Urbanization", "Migration"];
const HEATMAP_COLS = DISTRICTS.slice(0, 8).map((d) => d.name.split(" ")[0]);
const HEATMAP_DATA: number[][] = [
  [99, 68, 58, 56, 44, 52, 38, 26],
  [4.2, 6.8, 5.1, 9.2, 8.4, 12.1, 7.3, 5.8].map((v) => Math.round(v * 8)),
  [12, 21, 14, 29, 26, 36, 22, 19],
  [98, 62, 57, 41, 38, 32, 48, 44],
  [91, 45, 38, 52, 34, 62, 41, 28],
];

function heatColor(val: number) {
  const n = val / 100;
  if (n > 0.75) return `rgba(255,59,59,${0.2 + n * 0.5})`;
  if (n > 0.55) return `rgba(255,107,53,${0.18 + n * 0.45})`;
  if (n > 0.35) return `rgba(251,191,36,${0.15 + n * 0.4})`;
  return `rgba(0,180,255,${0.08 + n * 0.35})`;
}

const RESOURCE_RECS = [
  { district: "Kalaburagi", priority: "P1", action: "Skill development centers + police community outreach", drivers: "Unemployment 12.1%, literacy 64%", budget: "₹ 8.2Cr" },
  { district: "Raichur", priority: "P1", action: "Rural policing enhancement + migration tracking system", drivers: "Migration 71, unemployment 14.8%", budget: "₹ 6.8Cr" },
  { district: "Bidar", priority: "P2", action: "Night patrol expansion + women safety program", drivers: "DVI 7.2, low literacy", budget: "₹ 4.5Cr" },
  { district: "Bengaluru Urban", priority: "P2", action: "Cyber crime cell expansion + CCTV density increase", drivers: "Urbanization 98%, migration 91", budget: "₹ 22.1Cr" },
];

const tooltipStyle = {
  contentStyle: { background: "#0d1520", border: "1px solid rgba(0,180,255,0.2)", borderRadius: "2px", padding: "6px 10px" },
  labelStyle: { color: "#9db4cc", fontFamily: "var(--font-mono)", fontSize: "9px" },
  itemStyle: { fontFamily: "var(--font-mono)", fontSize: "10px" },
};

export function SocioEconomic() {
  const [metric, setMetric] = useState<ScatterMetric>("unemployment");
  const cfg = SCATTER_CONFIGS[metric];

  const scatterData = DISTRICTS.map((d) => ({
    x: d[metric],
    y: d.crimeRate,
    z: d.pop * 8,
    name: d.name,
  }));

  return (
    <div className="flex flex-col gap-4 pb-4">
      {/* AI Insight Banner */}
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
        className="border border-primary/20 rounded-sm p-3"
        style={{ background: "rgba(0,212,255,0.05)", backdropFilter: "blur(8px)" }}>
        <div className="flex items-start gap-2.5">
          <Globe size={14} className="text-primary mt-0.5 shrink-0" />
          <div>
            <div className="text-[9px] text-primary tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>AI SOCIO-ECONOMIC INTELLIGENCE BRIEF</div>
            <p className="text-[11px] text-foreground leading-relaxed">
              {cfg.insight} Cross-referencing NCRB socio-economic indicators with SCRB crime data reveals <strong className="text-primary">structural vulnerability clusters</strong> in northern Karnataka districts. Districts with DVI &gt;7.0 require immediate resource reallocation.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Index Score Cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "DISTRICT VULNERABILITY INDEX", topDistrict: "Raichur", score: 8.1, color: "#ff3b3b", desc: "Composite of economic, social, and crime pressure" },
          { label: "SOCIAL VULNERABILITY INDEX", topDistrict: "Bidar", score: 8.7, color: "#ff6b35", desc: "Literacy, unemployment, healthcare access" },
          { label: "CRIME PRESSURE INDEX", topDistrict: "Bengaluru Urban", score: 9.2, color: "#fbbf24", desc: "FIR density per 100k population" },
        ].map((idx, i) => (
          <motion.div key={idx.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="border border-border rounded-sm p-3"
            style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
            <div className="text-[9px] text-muted-foreground tracking-widest mb-2" style={{ fontFamily: "var(--font-mono)" }}>{idx.label}</div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xl" style={{ fontFamily: "var(--font-mono)", color: idx.color }}>{idx.score}</div>
                <div className="text-[9px] text-muted-foreground mt-0.5">Highest: {idx.topDistrict}</div>
                <div className="text-[9px] text-muted-foreground/60 mt-0.5">{idx.desc}</div>
              </div>
              <div className="flex flex-col gap-0.5">
                {[8,7,6,5,4].map((n) => (
                  <div key={n} className="h-1.5 w-6 rounded-full" style={{ background: n <= idx.score ? idx.color : "rgba(255,255,255,0.08)" }} />
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_240px] gap-3">
        {/* Scatter Plot */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>CRIME RATE CORRELATION ANALYSIS</span>
            <div className="flex rounded-sm overflow-hidden border border-border">
              {(Object.keys(SCATTER_CONFIGS) as ScatterMetric[]).map((m) => (
                <button key={m} onClick={() => setMetric(m)}
                  className={`text-[9px] px-2 py-0.5 transition-colors ${metric === m ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"}`}
                  style={{ fontFamily: "var(--font-mono)" }}>{m.charAt(0).toUpperCase() + m.slice(1, 6)}</button>
              ))}
            </div>
          </div>
          <div className="p-4">
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 4, right: 10, bottom: 20, left: 0 }}>
                  <CartesianGrid stroke="rgba(0,180,255,0.05)" />
                  <XAxis dataKey="x" name={cfg.xLabel} tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false}
                    label={{ value: cfg.xLabel, position: "insideBottom", offset: -12, fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} />
                  <YAxis dataKey="y" name="Crime Rate" tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false}
                    label={{ value: "Crime Rate", angle: -90, position: "insideLeft", fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} />
                  <ZAxis dataKey="z" range={[30, 200]} />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3", stroke: "rgba(0,180,255,0.3)" }}
                    content={({ payload }) => {
                      if (!payload?.length) return null;
                      const d = payload[0].payload as any;
                      return (
                        <div className="bg-background border border-primary/30 rounded-sm p-2 text-[10px]" style={{ fontFamily: "var(--font-mono)" }}>
                          <div className="text-primary mb-1">{d.name}</div>
                          <div className="text-muted-foreground">{cfg.xLabel}: <span className="text-foreground">{d.x}</span></div>
                          <div className="text-muted-foreground">Crime Rate: <span className="text-foreground">{d.y}</span></div>
                        </div>
                      );
                    }}
                  />
                  <Scatter data={scatterData} fill={cfg.color} fillOpacity={0.7} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Correlation Scores */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-4 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>PEARSON CORRELATION</span>
          </div>
          <div className="p-4 flex flex-col gap-3">
            {[
              { factor: "Population Density", r: 0.87, dir: "+" },
              { factor: "Unemployment Rate", r: 0.79, dir: "+" },
              { factor: "Migration Index", r: 0.74, dir: "+" },
              { factor: "Urbanization Rate", r: 0.68, dir: "+" },
              { factor: "Literacy Rate", r: -0.71, dir: "−" },
            ].map((item, i) => (
              <motion.div key={item.factor} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.07 }} className="flex flex-col gap-0.5">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-muted-foreground">{item.factor}</span>
                  <span className={`text-[9px] ${item.r > 0 ? "text-red-400" : "text-green-400"}`} style={{ fontFamily: "var(--font-mono)" }}>
                    {item.dir}{Math.abs(item.r).toFixed(2)}
                  </span>
                </div>
                <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
                  <motion.div className="h-full rounded-full" initial={{ width: 0 }}
                    animate={{ width: `${Math.abs(item.r) * 100}%` }} transition={{ duration: 0.7, delay: i * 0.07 }}
                    style={{ background: item.r > 0 ? "#ff6b35" : "#00d4ff" }} />
                </div>
              </motion.div>
            ))}
            <div className="mt-2 pt-2 border-t border-border text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
              p &lt; 0.001 · n=30 districts · 2021–2026 data
            </div>
          </div>
        </div>
      </div>

      {/* Correlation Heatmap */}
      <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
        <div className="px-4 py-2.5 border-b border-border">
          <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>SOCIO-ECONOMIC INDICATORS — TOP 8 DISTRICTS HEATMAP</span>
        </div>
        <div className="p-4 overflow-x-auto">
          <div className="flex gap-0 mb-1 ml-28">
            {HEATMAP_COLS.map((c) => <div key={c} className="w-20 text-center text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{c}</div>)}
          </div>
          {HEATMAP_ROWS.map((row, ri) => (
            <div key={row} className="flex items-center mb-0.5">
              <div className="w-28 text-[8px] text-muted-foreground text-right pr-2 shrink-0" style={{ fontFamily: "var(--font-mono)" }}>{row}</div>
              {HEATMAP_DATA[ri].map((val, ci) => (
                <motion.div key={ci} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: (ri * 8 + ci) * 0.01 }}
                  className="w-20 h-8 flex items-center justify-center text-[8px] border border-background/20 cursor-pointer hover:scale-105 transition-transform"
                  style={{ background: heatColor(val), fontFamily: "var(--font-mono)", color: val > 60 ? "#fff" : "#9db4cc" }}
                  title={`${row} · ${HEATMAP_COLS[ci]}: ${val}`}
                >{val}</motion.div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Resource Allocation */}
      <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border">
          <AlertTriangle size={11} className="text-accent" />
          <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>RESOURCE ALLOCATION RECOMMENDATIONS — AI-GENERATED</span>
        </div>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              {["PRIORITY","DISTRICT","RECOMMENDED ACTION","KEY DRIVERS","ESTIMATED BUDGET"].map((h) => (
                <th key={h} className="text-left px-3 py-1.5 text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RESOURCE_RECS.map((r, i) => (
              <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}
                className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                <td className="px-3 py-2">
                  <span className={`text-[9px] px-1.5 py-0.5 border rounded-sm ${r.priority === "P1" ? "text-red-400 border-red-500/30 bg-red-500/10" : "text-orange-400 border-orange-500/30 bg-orange-500/10"}`}
                    style={{ fontFamily: "var(--font-mono)" }}>{r.priority}</span>
                </td>
                <td className="px-3 py-2 text-foreground">{r.district}</td>
                <td className="px-3 py-2 text-muted-foreground text-[10px]">{r.action}</td>
                <td className="px-3 py-2 text-[10px] text-muted-foreground/70">{r.drivers}</td>
                <td className="px-3 py-2 text-primary" style={{ fontFamily: "var(--font-mono)", fontSize: "10px" }}>{r.budget}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
