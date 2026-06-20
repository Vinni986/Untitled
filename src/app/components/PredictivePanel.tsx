import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, Cell } from "recharts";

const FORECAST = [
  { zone: "Whitefield", today: 42, tomorrow: 47, d2: 51, d3: 48, risk: 0.91 },
  { zone: "Koramangala", today: 38, tomorrow: 40, d2: 43, d3: 39, risk: 0.82 },
  { zone: "Hebbal", today: 31, tomorrow: 35, d2: 33, d3: 36, risk: 0.70 },
  { zone: "Marathahalli", today: 29, tomorrow: 31, d2: 34, d3: 32, risk: 0.65 },
  { zone: "BTM Layout", today: 24, tomorrow: 26, d2: 25, d3: 27, risk: 0.58 },
];

const BEHAVIORAL = [
  { subject: "Prior Offenses", A: 88 },
  { subject: "Recidivism Risk", A: 74 },
  { subject: "Gang Links", A: 62 },
  { subject: "Geographic Spread", A: 70 },
  { subject: "Weapon Use", A: 45 },
  { subject: "Violence Index", A: 55 },
];

const HOTSPOT_TIMES = [
  { time: "00", count: 12 }, { time: "02", count: 18 }, { time: "04", count: 8 },
  { time: "06", count: 14 }, { time: "08", count: 28 }, { time: "10", count: 35 },
  { time: "12", count: 42 }, { time: "14", count: 38 }, { time: "16", count: 45 },
  { time: "18", count: 62 }, { time: "20", count: 71 }, { time: "22", count: 48 },
];

const chartTooltipStyle = {
  contentStyle: { background: "#0d1520", border: "1px solid rgba(0,180,255,0.2)", borderRadius: "2px", padding: "4px 8px", fontSize: "10px" },
  labelStyle: { color: "#9db4cc", fontFamily: "var(--font-mono)", fontSize: "9px" },
  itemStyle: { color: "#d0d8e8", fontFamily: "var(--font-mono)", fontSize: "10px" },
};

export function PredictivePanel() {
  return (
    <div className="flex flex-col gap-3 h-full overflow-y-auto">
      <div className="bg-card border border-border rounded-sm p-3">
        <div className="text-[9px] text-muted-foreground tracking-widest mb-3" style={{ fontFamily: "var(--font-mono)" }}>
          STGCN CRIME FORECAST — NEXT 3 DAYS · TOP ZONES
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["ZONE", "TODAY", "+1D", "+2D", "+3D", "RISK SCORE"].map((h) => (
                  <th key={h} className="text-left px-2 py-1.5 text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FORECAST.map((row) => (
                <tr key={row.zone} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="px-2 py-1.5 text-foreground">{row.zone}</td>
                  <td className="px-2 py-1.5 text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{row.today}</td>
                  <td className="px-2 py-1.5 text-orange-400" style={{ fontFamily: "var(--font-mono)" }}>{row.tomorrow}</td>
                  <td className="px-2 py-1.5 text-orange-400/80" style={{ fontFamily: "var(--font-mono)" }}>{row.d2}</td>
                  <td className="px-2 py-1.5 text-orange-400/60" style={{ fontFamily: "var(--font-mono)" }}>{row.d3}</td>
                  <td className="px-2 py-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${row.risk * 100}%`,
                            background: row.risk > 0.8 ? "#ff3b3b" : row.risk > 0.65 ? "#ff6b35" : "#ffcc00",
                          }}
                        />
                      </div>
                      <span className="text-[9px] text-foreground" style={{ fontFamily: "var(--font-mono)" }}>
                        {(row.risk * 100).toFixed(0)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-card border border-border rounded-sm p-3">
          <div className="text-[9px] text-muted-foreground tracking-widest mb-3" style={{ fontFamily: "var(--font-mono)" }}>
            TEMPORAL CRIME PATTERN — BENGALURU 24H
          </div>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HOTSPOT_TIMES} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="time" tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <Tooltip {...chartTooltipStyle} />
                <Bar dataKey="count" radius={[1, 1, 0, 0]}>
                  {HOTSPOT_TIMES.map((entry, i) => (
                    <Cell key={i} fill={entry.count > 50 ? "#ff3b3b" : entry.count > 35 ? "#ff6b35" : "#00d4ff"} fillOpacity={0.7} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border rounded-sm p-3">
          <div className="text-[9px] text-muted-foreground tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>
            BEHAVIORAL PROFILING — COHORT A (REPEAT)
          </div>
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={BEHAVIORAL} margin={{ top: 0, right: 20, bottom: 0, left: 20 }}>
                <PolarGrid stroke="rgba(0, 180, 255, 0.15)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "#5a7a99", fontSize: 7, fontFamily: "var(--font-mono)" }} />
                <Radar name="Profile" dataKey="A" stroke="#c084fc" fill="#c084fc" fillOpacity={0.15} strokeWidth={1.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-sm p-3">
        <div className="text-[9px] text-muted-foreground tracking-widest mb-2" style={{ fontFamily: "var(--font-mono)" }}>
          LOUVAIN COMMUNITY DETECTION — 3 ACTIVE CLUSTERS
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: "C1", label: "Vehicle Syndicate", members: 14, firs: 38, density: 0.82, color: "#ff6b35" },
            { id: "C2", label: "Snatching Ring", members: 9, firs: 22, density: 0.67, color: "#c084fc" },
            { id: "C3", label: "Cyber Fraud Cell", members: 6, firs: 17, density: 0.54, color: "#00d4ff" },
          ].map((cluster) => (
            <div key={cluster.id} className="border border-border rounded-sm p-2 hover:border-primary/30 transition-colors">
              <div className="flex items-center gap-1.5 mb-1">
                <div className="w-2 h-2 rounded-full" style={{ background: cluster.color }} />
                <span className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{cluster.id}</span>
              </div>
              <div className="text-xs text-foreground leading-tight">{cluster.label}</div>
              <div className="flex gap-3 mt-1.5">
                <div>
                  <div className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>MEMBERS</div>
                  <div className="text-xs" style={{ fontFamily: "var(--font-mono)", color: cluster.color }}>{cluster.members}</div>
                </div>
                <div>
                  <div className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>FIRs</div>
                  <div className="text-xs" style={{ fontFamily: "var(--font-mono)", color: cluster.color }}>{cluster.firs}</div>
                </div>
                <div>
                  <div className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>DENSITY</div>
                  <div className="text-xs" style={{ fontFamily: "var(--font-mono)", color: cluster.color }}>{(cluster.density * 100).toFixed(0)}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
