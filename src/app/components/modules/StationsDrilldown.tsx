import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight, ChevronDown, MapPin, Activity, TrendingUp, TrendingDown } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line } from "recharts";

const HIERARCHY = {
  state: "Karnataka",
  districts: [
    {
      id: "d1", name: "Bengaluru Urban", riskScore: 9.2,
      subdivisions: [
        {
          id: "sd1", name: "Bengaluru East", riskScore: 8.9,
          circles: [
            {
              id: "c1", name: "Whitefield Circle", riskScore: 9.1,
              stations: [
                { id: "ps1", name: "Whitefield PS", firs30d: 312, pending: 89, cleared: 223, efficiency: 71.5, officers: 42, farscore: 8.7 },
                { id: "ps2", name: "Marathahalli PS", firs30d: 228, pending: 67, cleared: 161, efficiency: 70.6, officers: 38, farscore: 7.9 },
              ]
            },
            {
              id: "c2", name: "Indiranagar Circle", riskScore: 7.2,
              stations: [
                { id: "ps3", name: "Indiranagar PS", firs30d: 183, pending: 51, cleared: 132, efficiency: 72.1, officers: 35, farscore: 7.1 },
                { id: "ps4", name: "HAL PS", firs30d: 142, pending: 39, cleared: 103, efficiency: 72.5, officers: 31, farscore: 6.8 },
              ]
            },
          ]
        },
        {
          id: "sd2", name: "Bengaluru South", riskScore: 7.8,
          circles: [
            {
              id: "c3", name: "BTM Circle", riskScore: 7.9,
              stations: [
                { id: "ps5", name: "BTM PS", firs30d: 195, pending: 58, cleared: 137, efficiency: 70.3, officers: 36, farscore: 7.4 },
                { id: "ps6", name: "Koramangala PS", firs30d: 287, pending: 84, cleared: 203, efficiency: 70.7, officers: 44, farscore: 8.1 },
              ]
            },
          ]
        },
      ]
    },
    {
      id: "d2", name: "Mysuru", riskScore: 7.8,
      subdivisions: [
        {
          id: "sd3", name: "Mysuru North", riskScore: 7.2,
          circles: [
            {
              id: "c4", name: "Mysuru Central Circle", riskScore: 7.4,
              stations: [
                { id: "ps7", name: "Mandi Mohalla PS", firs30d: 178, pending: 52, cleared: 126, efficiency: 70.8, officers: 33, farscore: 7.1 },
              ]
            },
          ]
        },
      ]
    },
  ]
};

type Selection = { district?: string; subdivision?: string; circle?: string; station?: string };

interface Station { id: string; name: string; firs30d: number; pending: number; cleared: number; efficiency: number; officers: number; farscore: number }

const STATION_TREND = [
  { w: "W1", firs: 68 }, { w: "W2", firs: 74 }, { w: "W3", firs: 81 }, { w: "W4", firs: 89 },
];

const tooltipStyle = {
  contentStyle: { background: "#0d1520", border: "1px solid rgba(0,180,255,0.2)", borderRadius: "2px", padding: "6px 10px" },
  labelStyle: { color: "#9db4cc", fontFamily: "var(--font-mono)", fontSize: "9px" },
  itemStyle: { fontFamily: "var(--font-mono)", fontSize: "10px" },
};

function scoreColor(s: number) { return s > 8 ? "#ff3b3b" : s > 6.5 ? "#ff6b35" : "#fbbf24"; }

function StationCard({ station }: { station: Station }) {
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
      className="border border-border rounded-sm p-4"
      style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-sm text-foreground">{station.name}</h3>
          <div className="text-[9px] text-muted-foreground mt-0.5">{station.officers} officers assigned</div>
        </div>
        <div className="text-center">
          <div className="text-[8px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>RISK</div>
          <div className="text-xl" style={{ fontFamily: "var(--font-mono)", color: scoreColor(station.farscore) }}>{station.farscore}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 mb-3">
        {[
          { l: "FIRs 30D", v: station.firs30d, c: "#00d4ff" },
          { l: "PENDING", v: station.pending, c: "#ff6b35" },
          { l: "CLEARED", v: station.cleared, c: "#00ff88" },
          { l: "EFFICIENCY", v: `${station.efficiency}%`, c: "#c084fc" },
        ].map(({ l, v, c }) => (
          <div key={l} className="bg-muted/30 rounded-sm p-2 border border-border/50">
            <div className="text-[8px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>{l}</div>
            <div className="text-sm mt-0.5" style={{ fontFamily: "var(--font-mono)", color: c }}>{v}</div>
          </div>
        ))}
      </div>
      <div className="h-20">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={STATION_TREND} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
            <XAxis dataKey="w" tick={{ fill: "#5a7a99", fontSize: 7, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#5a7a99", fontSize: 7, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipStyle} />
            <Line type="monotone" dataKey="firs" stroke="#00d4ff" strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

export function StationsDrilldown() {
  const [sel, setSel] = useState<Selection>({ district: "d1", subdivision: "sd1" });
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["d1"]));

  const toggle = (id: string) => setExpanded((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  // Collect all stations from current selection
  let stations: Station[] = [];
  for (const dist of HIERARCHY.districts) {
    for (const sub of dist.subdivisions) {
      for (const circle of sub.circles) {
        stations.push(...circle.stations);
      }
    }
  }
  // Filter by selection
  if (sel.station) { stations = stations.filter((s) => s.id === sel.station); }
  else if (sel.circle) {
    for (const dist of HIERARCHY.districts) for (const sub of dist.subdivisions) for (const circle of sub.circles) if (circle.id === sel.circle) stations = circle.stations;
  }
  else if (sel.subdivision) {
    stations = [];
    for (const dist of HIERARCHY.districts) for (const sub of dist.subdivisions) if (sub.id === sel.subdivision) for (const circle of sub.circles) stations.push(...circle.stations);
  }
  else if (sel.district) {
    stations = [];
    for (const dist of HIERARCHY.districts) if (dist.id === sel.district) for (const sub of dist.subdivisions) for (const circle of sub.circles) stations.push(...circle.stations);
  }

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="grid grid-cols-[220px_1fr] gap-3" style={{ minHeight: 500 }}>
        {/* Tree nav */}
        <div className="border border-border rounded-sm overflow-y-auto" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-3 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>HIERARCHY NAVIGATOR</span>
          </div>
          <div className="p-2">
            {/* State */}
            <div className="flex items-center gap-1.5 px-2 py-1">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-[10px] text-primary" style={{ fontFamily: "var(--font-mono)" }}>KARNATAKA</span>
            </div>
            {/* Districts */}
            {HIERARCHY.districts.map((dist) => (
              <div key={dist.id}>
                <button onClick={() => { toggle(dist.id); setSel({ district: dist.id }); }}
                  className={`w-full flex items-center gap-1.5 px-2 py-1 rounded-sm hover:bg-muted/20 transition-colors ${sel.district === dist.id ? "text-foreground" : "text-muted-foreground"}`}>
                  {expanded.has(dist.id) ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
                  <span className="text-[10px]">{dist.name}</span>
                  <span className="ml-auto text-[8px]" style={{ fontFamily: "var(--font-mono)", color: scoreColor(dist.riskScore) }}>{dist.riskScore}</span>
                </button>
                {expanded.has(dist.id) && dist.subdivisions.map((sub) => (
                  <div key={sub.id} className="pl-4">
                    <button onClick={() => { toggle(sub.id); setSel({ district: dist.id, subdivision: sub.id }); }}
                      className={`w-full flex items-center gap-1.5 px-2 py-1 rounded-sm hover:bg-muted/20 transition-colors ${sel.subdivision === sub.id ? "text-foreground" : "text-muted-foreground/70"}`}>
                      {expanded.has(sub.id) ? <ChevronDown size={9} /> : <ChevronRight size={9} />}
                      <span className="text-[9px]">{sub.name}</span>
                    </button>
                    {expanded.has(sub.id) && sub.circles.map((circle) => (
                      <div key={circle.id} className="pl-4">
                        <button onClick={() => { toggle(circle.id); setSel({ district: dist.id, subdivision: sub.id, circle: circle.id }); }}
                          className={`w-full flex items-center gap-1.5 px-2 py-1 rounded-sm hover:bg-muted/20 transition-colors ${sel.circle === circle.id ? "text-foreground" : "text-muted-foreground/60"}`}>
                          {expanded.has(circle.id) ? <ChevronDown size={9} /> : <ChevronRight size={9} />}
                          <span className="text-[9px]">{circle.name}</span>
                        </button>
                        {expanded.has(circle.id) && circle.stations.map((ps) => (
                          <button key={ps.id} onClick={() => setSel({ district: dist.id, subdivision: sub.id, circle: circle.id, station: ps.id })}
                            className={`w-full flex items-center gap-1.5 pl-6 px-2 py-1 rounded-sm hover:bg-muted/20 transition-colors ${sel.station === ps.id ? "text-primary" : "text-muted-foreground/50"}`}>
                            <MapPin size={8} />
                            <span className="text-[9px]">{ps.name}</span>
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Station cards */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
            <MapPin size={10} className="text-primary" />
            <span>Karnataka → {sel.district ? HIERARCHY.districts.find(d=>d.id===sel.district)?.name : "All"}</span>
            {sel.subdivision && <><ChevronRight size={9} /><span>{HIERARCHY.districts.flatMap(d=>d.subdivisions).find(s=>s.id===sel.subdivision)?.name}</span></>}
            {sel.circle && <><ChevronRight size={9} /><span>{HIERARCHY.districts.flatMap(d=>d.subdivisions).flatMap(s=>s.circles).find(c=>c.id===sel.circle)?.name}</span></>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {stations.map((ps) => <StationCard key={ps.id} station={ps} />)}
          </div>
          {stations.length > 1 && (
            <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
              <div className="px-4 py-2.5 border-b border-border">
                <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>COMPARATIVE FIR VOLUME</span>
              </div>
              <div className="p-4 h-36">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stations.map(s => ({ name: s.name.replace(" PS",""), firs: s.firs30d, pending: s.pending }))} margin={{ top: 0, right: 10, bottom: 0, left: -20 }}>
                    <XAxis dataKey="name" tick={{ fill: "#9db4cc", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#5a7a99", fontSize: 8, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
                    <Tooltip {...tooltipStyle} />
                    <Bar dataKey="firs" fill="#00d4ff" fillOpacity={0.7} radius={[2,2,0,0]} name="Total FIRs" />
                    <Bar dataKey="pending" fill="#ff6b35" fillOpacity={0.7} radius={[2,2,0,0]} name="Pending" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
