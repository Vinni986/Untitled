import { motion } from "motion/react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts";
import { Clock, AlertTriangle } from "lucide-react";

const HOURLY = [
  { h: "00", c: 48, label: "00:00" }, { h: "01", c: 62, label: "01:00" },
  { h: "02", c: 71, label: "02:00" }, { h: "03", c: 58, label: "03:00" },
  { h: "04", c: 32, label: "04:00" }, { h: "05", c: 19, label: "05:00" },
  { h: "06", c: 24, label: "06:00" }, { h: "07", c: 38, label: "07:00" },
  { h: "08", c: 45, label: "08:00" }, { h: "09", c: 52, label: "09:00" },
  { h: "10", c: 61, label: "10:00" }, { h: "11", c: 58, label: "11:00" },
  { h: "12", c: 67, label: "12:00" }, { h: "13", c: 72, label: "13:00" },
  { h: "14", c: 68, label: "14:00" }, { h: "15", c: 74, label: "15:00" },
  { h: "16", c: 81, label: "16:00" }, { h: "17", c: 89, label: "17:00" },
  { h: "18", c: 97, label: "18:00" }, { h: "19", c: 108, label: "19:00" },
  { h: "20", c: 124, label: "20:00" }, { h: "21", c: 118, label: "21:00" },
  { h: "22", c: 104, label: "22:00" }, { h: "23", c: 78, label: "23:00" },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS_SPARSE = ["00", "03", "06", "09", "12", "15", "18", "21"];

const DOW_HOUR: Record<string, number[]> = {
  Mon: [22,31,38,28,18,12,15,22,28,35,42,48,52,58,61,65,72,81,89,98,112,107,94,68],
  Tue: [25,34,41,31,21,14,18,25,32,38,45,51,55,62,65,70,78,88,95,104,119,114,101,74],
  Wed: [28,37,44,34,22,15,20,28,35,42,48,55,58,65,68,74,81,91,98,108,122,117,104,77],
  Thu: [31,41,48,38,24,17,22,31,38,45,52,58,62,69,72,78,85,95,103,113,128,121,108,80],
  Fri: [35,46,54,42,27,19,25,35,42,49,57,63,68,75,78,84,92,102,111,122,138,131,117,87],
  Sat: [52,68,79,61,38,27,35,51,61,71,82,91,98,108,113,121,132,148,160,178,198,189,169,125],
  Sun: [61,81,94,72,44,31,41,59,71,82,96,106,114,126,131,141,154,171,186,207,231,219,196,145],
};

function getColor(val: number, max: number) {
  const p = val / max;
  if (p > 0.8) return `rgba(255,59,59,${0.3 + p * 0.6})`;
  if (p > 0.6) return `rgba(255,107,53,${0.25 + p * 0.55})`;
  if (p > 0.4) return `rgba(251,191,36,${0.2 + p * 0.5})`;
  if (p > 0.2) return `rgba(0,212,255,${0.15 + p * 0.5})`;
  return `rgba(0,180,255,${0.08 + p * 0.4})`;
}

const tooltipStyle = {
  contentStyle: { background: "#0d1520", border: "1px solid rgba(0,180,255,0.2)", borderRadius: "2px", padding: "6px 10px" },
  labelStyle: { color: "#9db4cc", fontFamily: "var(--font-mono)", fontSize: "9px" },
  itemStyle: { color: "#d0d8e8", fontFamily: "var(--font-mono)", fontSize: "10px" },
};

const maxDowHour = Math.max(...Object.values(DOW_HOUR).flat());
const peakHour = HOURLY.reduce((best, h) => h.c > best.c ? h : best, HOURLY[0]);

const PATROL_WINDOWS = [
  { window: "20:00 – 02:00", zones: "Whitefield, Koramangala, BTM", priority: "critical" },
  { window: "12:00 – 15:00", zones: "Majestic, Central, Shivajinagar", priority: "high" },
  { window: "17:00 – 19:00", zones: "Indiranagar, Hebbal, Yelahanka", priority: "high" },
  { window: "06:00 – 08:00", zones: "Jayanagar, Banashankari, South", priority: "medium" },
];

const PRIORITY_COLORS = {
  critical: "text-red-400 border-red-500/30 bg-red-500/10",
  high: "text-orange-400 border-orange-500/30 bg-orange-500/10",
  medium: "text-yellow-400 border-yellow-500/30 bg-yellow-500/10",
};

export function CrimeTimePattern() {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-[1fr_260px] gap-3">
        {/* 24h histogram */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
            <div className="flex items-center gap-2">
              <Clock size={11} className="text-primary" />
              <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
                24-HOUR CRIME ACTIVITY — BENGALURU CITY
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <AlertTriangle size={10} className="text-red-400" />
              <span className="text-[9px] text-red-400" style={{ fontFamily: "var(--font-mono)" }}>
                PEAK: {peakHour.label} ({peakHour.c} incidents)
              </span>
            </div>
          </div>
          <div className="p-4 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HOURLY} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="h" tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} labelFormatter={(l) => `${l}:00`} />
                <ReferenceLine y={85} stroke="rgba(255,59,59,0.35)" strokeDasharray="3 3" label={{ value: "HIGH RISK THRESHOLD", fill: "#ff3b3b", fontSize: 7, fontFamily: "var(--font-mono)" }} />
                <Bar dataKey="c" name="Incidents" radius={[2, 2, 0, 0]}>
                  {HOURLY.map((entry, i) => (
                    <Cell key={i} fill={entry.c > 85 ? "#ff3b3b" : entry.c > 65 ? "#ff6b35" : "#00d4ff"} fillOpacity={0.7} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Patrol windows */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-4 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>RECOMMENDED PATROL WINDOWS</span>
          </div>
          <div className="p-4 flex flex-col gap-2.5">
            {PATROL_WINDOWS.map((pw, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`border rounded-sm p-2.5 ${PRIORITY_COLORS[pw.priority]}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px]" style={{ fontFamily: "var(--font-mono)" }}>{pw.window}</span>
                  <span className={`text-[8px] px-1 border rounded-sm ${PRIORITY_COLORS[pw.priority]}`} style={{ fontFamily: "var(--font-mono)" }}>
                    {pw.priority.toUpperCase()}
                  </span>
                </div>
                <div className="text-[9px] text-muted-foreground">{pw.zones}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* DoW × Hour heatmap */}
      <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
        <div className="px-4 py-2.5 border-b border-border">
          <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
            DAY-OF-WEEK × HOUR-OF-DAY CRIME DENSITY
          </span>
        </div>
        <div className="p-4 overflow-x-auto">
          <div className="flex gap-0 mb-1 ml-10">
            {HOURLY.map((h, i) => (
              <div key={h.h} className={`w-9 text-center text-[7px] text-muted-foreground ${!HOURS_SPARSE.includes(h.h) ? "opacity-0" : ""}`} style={{ fontFamily: "var(--font-mono)" }}>
                {h.h}
              </div>
            ))}
          </div>
          {DAYS.map((day) => (
            <div key={day} className="flex items-center gap-0 mb-0.5">
              <div className="w-10 text-[8px] text-muted-foreground text-right pr-2 shrink-0" style={{ fontFamily: "var(--font-mono)" }}>{day}</div>
              {DOW_HOUR[day].map((val, hi) => (
                <motion.div
                  key={hi}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: hi * 0.008 }}
                  className="w-9 h-6 cursor-pointer hover:ring-1 hover:ring-primary/50 hover:z-10 relative transition-all"
                  style={{ background: getColor(val, maxDowHour) }}
                  title={`${day} ${String(hi).padStart(2, "0")}:00 — ${val} incidents`}
                />
              ))}
            </div>
          ))}
          <div className="flex items-center gap-2 mt-3">
            <span className="text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>INTENSITY:</span>
            {[
              { label: "LOW", color: "rgba(0,180,255,0.2)" },
              { label: "MEDIUM", color: "rgba(0,212,255,0.4)" },
              { label: "HIGH", color: "rgba(255,107,53,0.55)" },
              { label: "CRITICAL", color: "rgba(255,59,59,0.75)" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1">
                <div className="w-10 h-3 rounded-sm" style={{ background: item.color }} />
                <span className="text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
