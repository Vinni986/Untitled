import { motion } from "motion/react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Clock, TrendingDown, AlertCircle } from "lucide-react";

const RESOLUTION_TREND = [
  { month: "Jan", open: 1820, closed: 387 },
  { month: "Feb", open: 1798, closed: 412 },
  { month: "Mar", open: 1842, closed: 398 },
  { month: "Apr", open: 1910, closed: 421 },
  { month: "May", open: 1938, closed: 445 },
  { month: "Jun", open: 1893, closed: 467 },
];

const PENDING_FIRs = [
  { fir: "2024-BLR-0112", station: "Whitefield", type: "Murder", days: 842, io: "SI Venkatesh R." },
  { fir: "2024-BLR-0298", station: "Koramangala", type: "POCSO", days: 761, io: "SI Priya Nair" },
  { fir: "2024-BLR-0445", station: "Hebbal", type: "Kidnapping", days: 698, io: "SI Rajan M." },
  { fir: "2024-BLR-0512", station: "BTM Layout", type: "Robbery", days: 642, io: "SI Deepak S." },
  { fir: "2024-BLR-0634", station: "Indiranagar", type: "Assault", days: 589, io: "SI Kavitha G." },
];

const KPIS = [
  { label: "AVG CLOSURE DURATION", value: "47.3d", sub: "-3.2 days vs last quarter", icon: Clock, delta: "down", color: "#00d4ff" },
  { label: "INVESTIGATION BACKLOG", value: "1,893", sub: "+38 cases vs last month", icon: TrendingDown, delta: "up", color: "#ff6b35" },
  { label: "CLOSURE EFFICIENCY SCORE", value: "74.2%", sub: "+1.8pp year-on-year", icon: AlertCircle, delta: "down", color: "#00ff88" },
];

const tooltipStyle = {
  contentStyle: { background: "#0d1520", border: "1px solid rgba(0,180,255,0.2)", borderRadius: "2px", padding: "6px 10px" },
  labelStyle: { color: "#9db4cc", fontFamily: "var(--font-mono)", fontSize: "9px" },
  itemStyle: { fontFamily: "var(--font-mono)", fontSize: "10px" },
};

export function CaseResolution() {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-3">
        {KPIS.map(({ label, value, sub, icon: Icon, delta, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="border border-border rounded-sm p-3"
            style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}
          >
            <div className="flex items-start justify-between mb-2">
              <Icon size={13} style={{ color }} />
              <span className={`text-[9px] px-1.5 py-0.5 border rounded-sm ${delta === "down" ? "text-green-400 border-green-500/30 bg-green-500/10" : "text-red-400 border-red-500/30 bg-red-500/10"}`} style={{ fontFamily: "var(--font-mono)" }}>
                {delta === "down" ? "▼ IMPROVING" : "▲ GROWING"}
              </span>
            </div>
            <div className="text-[9px] text-muted-foreground tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>{label}</div>
            <div className="text-xl" style={{ fontFamily: "var(--font-mono)", color }}>{value}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">{sub}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_320px] gap-3">
        {/* Open vs Closed trend */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-4 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>OPEN VS CLOSED CASES — JAN–JUN 2026</span>
          </div>
          <div className="p-4 h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={RESOLUTION_TREND} margin={{ top: 4, right: 10, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="openGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff6b35" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#ff6b35" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="closedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00ff88" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#00ff88" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(0,180,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Area type="monotone" dataKey="open" stroke="#ff6b35" strokeWidth={1.5} fill="url(#openGrad)" name="Open Cases" />
                <Area type="monotone" dataKey="closed" stroke="#00ff88" strokeWidth={1.5} fill="url(#closedGrad)" name="Closed" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Longest pending */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-4 py-2.5 border-b border-border flex items-center gap-2">
            <AlertCircle size={11} className="text-red-400" />
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>LONGEST PENDING FIRs</span>
          </div>
          <div className="overflow-y-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  {["FIR", "TYPE", "DAYS", "I/O"].map((h) => (
                    <th key={h} className="text-left px-3 py-1.5 text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PENDING_FIRs.map((row, i) => (
                  <motion.tr
                    key={row.fir}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.06 }}
                    className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-3 py-1.5 text-[9px] text-primary" style={{ fontFamily: "var(--font-mono)" }}>{row.fir.split("-").slice(-1)[0]}</td>
                    <td className="px-3 py-1.5 text-[9px] text-foreground">{row.type}</td>
                    <td className="px-3 py-1.5">
                      <span className={`text-[9px] ${row.days > 700 ? "text-red-400" : row.days > 600 ? "text-orange-400" : "text-yellow-400"}`} style={{ fontFamily: "var(--font-mono)" }}>
                        {row.days}d
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-[9px] text-muted-foreground">{row.io}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2 border-t border-border">
            <div className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
              SCRB deadline monitoring active · 3 FIRs require immediate attention
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
