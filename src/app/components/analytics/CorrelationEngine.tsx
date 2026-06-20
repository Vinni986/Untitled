import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GitMerge, ChevronRight, TrendingUp } from "lucide-react";

type DimKey = "CrimeType" | "Weapon" | "Time" | "Location" | "VictimDemo";
const DIMS: DimKey[] = ["CrimeType", "Weapon", "Time", "Location", "VictimDemo"];

const DIM_LABELS: Record<DimKey, string> = {
  CrimeType: "Crime Type",
  Weapon: "Weapon",
  Time: "Time of Day",
  Location: "Location Zone",
  VictimDemo: "Victim Demo",
};

// Symmetric correlation matrix (0–100)
const CORR_MATRIX: Record<DimKey, Record<DimKey, number>> = {
  CrimeType: { CrimeType: 100, Weapon: 82, Time: 74, Location: 91, VictimDemo: 68 },
  Weapon:    { CrimeType: 82, Weapon: 100, Time: 71, Location: 63, VictimDemo: 59 },
  Time:      { CrimeType: 74, Weapon: 71, Time: 100, Location: 78, VictimDemo: 52 },
  Location:  { CrimeType: 91, Weapon: 63, Time: 78, Location: 100, VictimDemo: 76 },
  VictimDemo:{ CrimeType: 68, Weapon: 59, Time: 52, Location: 76, VictimDemo: 100 },
};

function getCorrColor(val: number) {
  if (val === 100) return { bg: "rgba(0,212,255,0.08)", text: "#5a7a99" };
  if (val >= 85) return { bg: "rgba(255,59,59,0.3)", text: "#ff3b3b" };
  if (val >= 75) return { bg: "rgba(255,107,53,0.25)", text: "#ff6b35" };
  if (val >= 65) return { bg: "rgba(251,191,36,0.2)", text: "#fbbf24" };
  if (val >= 55) return { bg: "rgba(0,212,255,0.18)", text: "#00d4ff" };
  return { bg: "rgba(0,180,255,0.08)", text: "#5a7a99" };
}

interface DrilldownData {
  dimA: DimKey;
  dimB: DimKey;
  corr: number;
  insights: string[];
  keyDrivers: { label: string; strength: number }[];
}

const DRILLDOWN_MAP: Partial<Record<string, DrilldownData>> = {
  "CrimeType-Location": {
    dimA: "CrimeType", dimB: "Location", corr: 91,
    insights: [
      "Vehicle theft is 3.4× more likely in Whitefield and Marathahalli IT corridors vs city average.",
      "Chain snatching concentrated in Koramangala–Indiranagar pub corridor (r=0.89).",
      "Burglary correlates strongly with low-surveillance residential zones in south Bengaluru.",
    ],
    keyDrivers: [
      { label: "Whitefield → Vehicle Theft", strength: 92 },
      { label: "Koramangala → Snatching", strength: 87 },
      { label: "BTM → Burglary", strength: 78 },
      { label: "Hebbal → Mobile Theft", strength: 71 },
    ],
  },
  "CrimeType-Weapon": {
    dimA: "CrimeType", dimB: "Weapon", corr: 82,
    insights: [
      "Knife use in assault incidents correlates 88% with gang-linked perpetrators.",
      "Vehicle theft primarily uses no weapons (72% bare hands / tool-based).",
      "POCSO and kidnapping show strong correlation with vehicle use (r=0.78).",
    ],
    keyDrivers: [
      { label: "Assault ↔ Knife", strength: 88 },
      { label: "Robbery ↔ Blunt", strength: 81 },
      { label: "Vehicle Theft ↔ Tool", strength: 74 },
      { label: "POCSO ↔ Vehicle", strength: 78 },
    ],
  },
  "Time-Location": {
    dimA: "Time", dimB: "Location", corr: 78,
    insights: [
      "Night hours (20:00–03:00) dominate in entertainment zones: Whitefield, Koramangala, Indiranagar.",
      "Morning snatching (06:00–08:30) concentrated in residential corridors with elderly population.",
      "Business-hours cyber fraud shows uniform distribution across tech corridors.",
    ],
    keyDrivers: [
      { label: "20:00–02:00 → Whitefield", strength: 91 },
      { label: "06:00–08:30 → Indiranagar", strength: 84 },
      { label: "12:00–14:00 → Majestic", strength: 72 },
      { label: "10:00–18:00 → Pan-Urban", strength: 69 },
    ],
  },
};

const DEFAULT_DRILLDOWN: DrilldownData = {
  dimA: "CrimeType", dimB: "Location", corr: 91,
  insights: ["Select a correlation cell to drill down into detailed intelligence."],
  keyDrivers: [],
};

export function CorrelationEngine() {
  const [selected, setSelected] = useState<{ a: DimKey; b: DimKey } | null>(null);
  const [hovered, setHovered] = useState<{ a: DimKey; b: DimKey } | null>(null);

  const drillKey = selected ? `${selected.a}-${selected.b}` : null;
  const reversedKey = selected ? `${selected.b}-${selected.a}` : null;
  const drilldata = drillKey
    ? (DRILLDOWN_MAP[drillKey] || DRILLDOWN_MAP[reversedKey!] || DEFAULT_DRILLDOWN)
    : DEFAULT_DRILLDOWN;

  return (
    <div
      className="border border-border rounded-sm overflow-hidden"
      style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}
    >
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border">
        <GitMerge size={11} className="text-primary" />
        <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
          INTELLIGENCE CORRELATION ENGINE
        </span>
        <span className="ml-auto text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
          Click any cell to drill down
        </span>
      </div>

      <div className="grid grid-cols-[auto_1fr] gap-0">
        {/* Matrix */}
        <div className="p-4 border-r border-border">
          <div className="text-[9px] text-muted-foreground tracking-widest mb-3" style={{ fontFamily: "var(--font-mono)" }}>CORRELATION MATRIX</div>

          <div className="flex flex-col gap-0">
            {/* Column headers */}
            <div className="flex items-center mb-1">
              <div className="w-24 shrink-0" />
              {DIMS.map((col) => (
                <div key={col} className="w-20 text-center text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
                  {DIM_LABELS[col].split(" ").map((w, i) => <div key={i}>{w}</div>)}
                </div>
              ))}
            </div>

            {DIMS.map((rowDim) => (
              <div key={rowDim} className="flex items-center mb-1">
                <div className="w-24 text-[8px] text-muted-foreground text-right pr-2 shrink-0" style={{ fontFamily: "var(--font-mono)" }}>
                  {DIM_LABELS[rowDim]}
                </div>
                {DIMS.map((colDim) => {
                  const val = CORR_MATRIX[rowDim][colDim];
                  const { bg, text } = getCorrColor(val);
                  const isSelected = selected?.a === rowDim && selected?.b === colDim;
                  const isHovered = hovered?.a === rowDim && hovered?.b === colDim;
                  const isDiag = rowDim === colDim;

                  return (
                    <motion.div
                      key={colDim}
                      className={`w-20 h-12 flex items-center justify-center cursor-pointer border transition-all ${
                        isSelected ? "border-primary/80 ring-1 ring-primary/40" : isHovered ? "border-primary/30" : "border-transparent"
                      }`}
                      style={{ background: bg }}
                      onClick={() => !isDiag && setSelected({ a: rowDim, b: colDim })}
                      onMouseEnter={() => !isDiag && setHovered({ a: rowDim, b: colDim })}
                      onMouseLeave={() => setHovered(null)}
                      whileHover={!isDiag ? { scale: 1.05, zIndex: 10 } : {}}
                      title={`${DIM_LABELS[rowDim]} ↔ ${DIM_LABELS[colDim]}: ${val}%`}
                    >
                      <span className="text-xs" style={{ fontFamily: "var(--font-mono)", color: isDiag ? "#3a5a7a" : text }}>
                        {isDiag ? "—" : `${val}%`}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 mt-3">
            {[
              { label: "STRONG (≥85%)", bg: "rgba(255,59,59,0.3)", text: "#ff3b3b" },
              { label: "HIGH (≥75%)", bg: "rgba(255,107,53,0.25)", text: "#ff6b35" },
              { label: "MODERATE (≥65%)", bg: "rgba(251,191,36,0.2)", text: "#fbbf24" },
              { label: "WEAK (<65%)", bg: "rgba(0,180,255,0.08)", text: "#5a7a99" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1">
                <div className="w-8 h-3 rounded-sm" style={{ background: item.bg }} />
                <span className="text-[8px]" style={{ fontFamily: "var(--font-mono)", color: item.text }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Drill-down panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={drillKey || "default"}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2 }}
            className="p-4"
          >
            {selected ? (
              <>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs text-primary" style={{ fontFamily: "var(--font-mono)" }}>
                    {DIM_LABELS[drilldata.dimA]}
                  </span>
                  <ChevronRight size={12} className="text-muted-foreground" />
                  <span className="text-xs text-primary" style={{ fontFamily: "var(--font-mono)" }}>
                    {DIM_LABELS[drilldata.dimB]}
                  </span>
                  <span className="ml-auto text-sm text-red-400" style={{ fontFamily: "var(--font-mono)" }}>
                    r = {drilldata.corr}%
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 mb-3">
                  {drilldata.insights.map((insight, i) => (
                    <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.08 }} className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full bg-primary/60 mt-1.5 shrink-0" />
                      <p className="text-[10px] text-muted-foreground leading-snug">{insight}</p>
                    </motion.div>
                  ))}
                </div>

                {drilldata.keyDrivers.length > 0 && (
                  <>
                    <div className="text-[9px] text-muted-foreground tracking-widest mb-2" style={{ fontFamily: "var(--font-mono)" }}>KEY DRIVERS</div>
                    <div className="flex flex-col gap-1.5">
                      {drilldata.keyDrivers.map((driver, i) => (
                        <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.06 }} className="flex items-center gap-2">
                          <TrendingUp size={9} className="text-primary shrink-0" />
                          <span className="text-[9px] text-foreground w-40 shrink-0">{driver.label}</span>
                          <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                            <motion.div
                              className="h-full rounded-full bg-gradient-to-r from-primary/60 to-primary"
                              initial={{ width: 0 }}
                              animate={{ width: `${driver.strength}%` }}
                              transition={{ duration: 0.5, delay: 0.2 + i * 0.06 }}
                            />
                          </div>
                          <span className="text-[9px] text-primary w-8 text-right" style={{ fontFamily: "var(--font-mono)" }}>{driver.strength}%</span>
                        </motion.div>
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center gap-3 opacity-40">
                <GitMerge size={28} className="text-primary" />
                <div className="text-center">
                  <div className="text-[10px] text-foreground">Select a correlation cell</div>
                  <div className="text-[9px] text-muted-foreground mt-0.5">to drill down into intelligence insights</div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
