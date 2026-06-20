import { useState } from "react";
import { motion } from "motion/react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  Treemap, Legend,
} from "recharts";
import { Filter, ChevronDown } from "lucide-react";

const CRIME_DATA = [
  { type: "Vehicle Theft", count: 1247, pct: 100, color: "#00d4ff" },
  { type: "Chain Snatching", count: 892, pct: 72, color: "#22d3ee" },
  { type: "Burglary", count: 743, pct: 60, color: "#38bdf8" },
  { type: "Cyber Fraud", count: 687, pct: 55, color: "#ff6b35" },
  { type: "Assault", count: 612, pct: 49, color: "#fb923c" },
  { type: "Robbery", count: 489, pct: 39, color: "#fbbf24" },
  { type: "POCSO", count: 312, pct: 25, color: "#c084fc" },
  { type: "Dacoity", count: 287, pct: 23, color: "#f472b6" },
  { type: "Murder", count: 198, pct: 16, color: "#f87171" },
  { type: "Kidnapping", count: 143, pct: 11, color: "#4ade80" },
];

const TREEMAP_DATA = CRIME_DATA.map((d) => ({
  name: d.type,
  size: d.count,
  color: d.color,
}));

const CITIES = ["All Cities", "Bengaluru", "Mysuru", "Hubballi", "Mangaluru", "Belagavi"];
const ZONES = ["All Zones", "East", "West", "North", "South", "Central"];
const STATUSES = ["All Status", "Open", "Arrested", "Chargesheeted", "Closed"];
const DATE_RANGES = ["Last 7 Days", "Last 30 Days", "Last 90 Days", "Last 1 Year"];

function SelectFilter({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-muted/50 border border-border rounded-sm pl-2 pr-6 py-1 text-[10px] text-foreground outline-none focus:border-primary/50 cursor-pointer"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {options.map((o) => <option key={o} value={o} style={{ background: "#0d1520" }}>{o}</option>)}
      </select>
      <ChevronDown size={9} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
    </div>
  );
}

const CustomTreemapContent = (props: any) => {
  const { x, y, width, height, name, value, color } = props;
  if (width < 30 || height < 20) return null;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={0.5} strokeOpacity={0.5} />
      {width > 55 && height > 30 && (
        <>
          <text x={x + 5} y={y + 14} fill="#d0d8e8" fontSize={9} fontFamily="Inter,sans-serif" fontWeight={500}>{name}</text>
          {height > 44 && <text x={x + 5} y={y + 25} fill={color} fontSize={8} fontFamily="JetBrains Mono,monospace">{value}</text>}
        </>
      )}
    </g>
  );
};

const tooltipStyle = {
  contentStyle: { background: "#0d1520", border: "1px solid rgba(0,180,255,0.2)", borderRadius: "2px", padding: "6px 10px", fontSize: "10px" },
  labelStyle: { color: "#9db4cc", fontFamily: "var(--font-mono)", fontSize: "9px" },
  itemStyle: { color: "#d0d8e8", fontFamily: "var(--font-mono)", fontSize: "10px" },
};

export function CrimeTypeAnalytics() {
  const [view, setView] = useState<"bar" | "treemap">("bar");
  const [city, setCity] = useState("All Cities");
  const [zone, setZone] = useState("All Zones");
  const [status, setStatus] = useState("All Status");
  const [dateRange, setDateRange] = useState("Last 30 Days");

  const sorted = [...CRIME_DATA].sort((a, b) => b.count - a.count);

  return (
    <div
      className="border border-border rounded-sm overflow-hidden"
      style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
        <div className="flex items-center gap-2">
          <Filter size={11} className="text-primary" />
          <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
            CRIME TYPE ANALYTICS
          </span>
        </div>
        <div className="flex items-center gap-2">
          <SelectFilter label="City" options={CITIES} value={city} onChange={setCity} />
          <SelectFilter label="Zone" options={ZONES} value={zone} onChange={setZone} />
          <SelectFilter label="Status" options={STATUSES} value={status} onChange={setStatus} />
          <SelectFilter label="Range" options={DATE_RANGES} value={dateRange} onChange={setDateRange} />
          <div className="flex rounded-sm overflow-hidden border border-border">
            {(["bar", "treemap"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`text-[9px] px-2 py-0.5 transition-colors ${view === v ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"}`}
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {v === "bar" ? "BAR" : "TREE"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_200px] gap-0">
        <div className="p-4">
          {view === "bar" ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sorted} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 80 }}>
                  <XAxis type="number" tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="type" tick={{ fill: "#9db4cc", fontSize: 9, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} width={78} />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="count" radius={[0, 2, 2, 0]}>
                    {sorted.map((entry, i) => (
                      <Cell key={i} fill={entry.color} fillOpacity={0.7} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <Treemap
                  data={TREEMAP_DATA}
                  dataKey="size"
                  content={<CustomTreemapContent />}
                />
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="border-l border-border p-4">
          <div className="text-[9px] text-muted-foreground tracking-widest mb-3" style={{ fontFamily: "var(--font-mono)" }}>TOP CATEGORIES</div>
          <div className="flex flex-col gap-1.5">
            {sorted.slice(0, 6).map((item, i) => (
              <motion.div
                key={item.type}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-2"
              >
                <span className="text-[9px] text-muted-foreground/60 w-3 text-right shrink-0" style={{ fontFamily: "var(--font-mono)" }}>{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] text-foreground truncate">{item.type}</span>
                    <span className="text-[9px] ml-1 shrink-0" style={{ fontFamily: "var(--font-mono)", color: item.color }}>{item.count}</span>
                  </div>
                  <div className="w-full h-0.5 bg-muted rounded-full mt-0.5">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: item.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${item.pct}%` }}
                      transition={{ duration: 0.6, delay: i * 0.05 }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-border">
            <div className="text-[9px] text-muted-foreground tracking-widest mb-2" style={{ fontFamily: "var(--font-mono)" }}>TOTAL FIRs</div>
            <div className="text-xl text-primary" style={{ fontFamily: "var(--font-mono)" }}>
              {sorted.reduce((s, c) => s + c.count, 0).toLocaleString()}
            </div>
            <div className="text-[9px] text-muted-foreground mt-0.5">{dateRange.toLowerCase()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
