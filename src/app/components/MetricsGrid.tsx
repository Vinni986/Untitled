import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const crimeWeekly = [
  { d: "Mon", v: 198 }, { d: "Tue", v: 223 }, { d: "Wed", v: 187 },
  { d: "Thu", v: 241 }, { d: "Fri", v: 265 }, { d: "Sat", v: 302 }, { d: "Sun", v: 247 },
];
const arrestWeekly = [
  { d: "Mon", v: 28 }, { d: "Tue", v: 35 }, { d: "Wed", v: 31 },
  { d: "Thu", v: 42 }, { d: "Fri", v: 38 }, { d: "Sat", v: 45 }, { d: "Sun", v: 38 },
];

interface MetricCardProps {
  label: string;
  value: string;
  sub: string;
  delta: string;
  trend: "up" | "down" | "flat";
  color: string;
  data: { d: string; v: number }[];
}

function MetricCard({ label, value, sub, delta, trend, color, data }: MetricCardProps) {
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const trendColor = trend === "up" ? "#ff3b3b" : trend === "down" ? "#00ff88" : "#ffcc00";

  return (
    <div className="bg-card border border-border rounded-sm p-3 flex flex-col gap-2 hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
            {label}
          </div>
          <div className="text-xl text-foreground mt-0.5" style={{ fontFamily: "var(--font-mono)", color }}>
            {value}
          </div>
          <div className="text-[10px] text-muted-foreground mt-0.5">{sub}</div>
        </div>
        <div className="flex items-center gap-1" style={{ color: trendColor }}>
          <TrendIcon size={11} />
          <span className="text-[10px]" style={{ fontFamily: "var(--font-mono)" }}>{delta}</span>
        </div>
      </div>
      <div className="h-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`grad-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#grad-${label})`} dot={false} />
            <Tooltip
              contentStyle={{ background: "#0d1520", border: "1px solid rgba(0,180,255,0.2)", borderRadius: "2px", padding: "4px 8px" }}
              labelStyle={{ display: "none" }}
              itemStyle={{ color, fontSize: "10px", fontFamily: "var(--font-mono)" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const CRIME_TYPES = [
  { type: "Vehicle Theft", count: 478, pct: 0.78 },
  { type: "Chain Snatching", count: 312, pct: 0.51 },
  { type: "Burglary", count: 265, pct: 0.43 },
  { type: "Assault", count: 198, pct: 0.32 },
  { type: "Fraud/Cyber", count: 187, pct: 0.30 },
  { type: "Robbery", count: 143, pct: 0.23 },
];

export function MetricsGrid() {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          label="FIRs REGISTERED"
          value="247"
          sub="Today across all stations"
          delta="+12.3% vs last week"
          trend="up"
          color="#ff6b35"
          data={crimeWeekly}
        />
        <MetricCard
          label="ARRESTS MADE"
          value="38"
          sub="Today across BLR City"
          delta="+8.1% vs last week"
          trend="up"
          color="#00d4ff"
          data={arrestWeekly}
        />
        <MetricCard
          label="OPEN CASES"
          value="1,893"
          sub="Pending investigation"
          delta="-3.2% this month"
          trend="down"
          color="#00ff88"
          data={[
            { d: "W1", v: 1960 }, { d: "W2", v: 1940 }, { d: "W3", v: 1920 },
            { d: "W4", v: 1900 }, { d: "W5", v: 1893 },
          ]}
        />
        <MetricCard
          label="CONVICTION RATE"
          value="74.2%"
          sub="YTD 2026"
          delta="+1.8pp vs 2025"
          trend="down"
          color="#c084fc"
          data={[
            { d: "Q1", v: 71 }, { d: "Q2", v: 72 }, { d: "Q3", v: 73 }, { d: "Q4", v: 74 }, { d: "YTD", v: 74.2 },
          ]}
        />
      </div>

      <div className="bg-card border border-border rounded-sm p-3">
        <div className="text-[9px] text-muted-foreground tracking-widest mb-3" style={{ fontFamily: "var(--font-mono)" }}>
          CRIME TYPE BREAKDOWN — LAST 30 DAYS · BENGALURU CITY
        </div>
        <div className="flex flex-col gap-1.5">
          {CRIME_TYPES.map((c) => (
            <div key={c.type} className="flex items-center gap-3">
              <span className="text-[10px] text-muted-foreground w-32 shrink-0">{c.type}</span>
              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary/60 to-primary transition-all duration-700"
                  style={{ width: `${c.pct * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-foreground w-8 text-right shrink-0" style={{ fontFamily: "var(--font-mono)" }}>
                {c.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
