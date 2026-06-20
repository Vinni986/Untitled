import { useState } from "react";
import { Search, ChevronDown, ChevronUp, ExternalLink, Filter } from "lucide-react";

interface Case {
  firNo: string;
  station: string;
  date: string;
  crimeType: string;
  accused: string;
  status: "Open" | "Arrested" | "Chargesheeted" | "Closed";
  severity: number;
}

const CASES: Case[] = [
  { firNo: "2026-BLR-1241", station: "Whitefield", date: "2026-06-05", crimeType: "Vehicle Theft", accused: "Ravi Kumar", status: "Arrested", severity: 0.8 },
  { firNo: "2026-BLR-1238", station: "Koramangala", date: "2026-06-05", crimeType: "Chain Snatching", accused: "Unknown", status: "Open", severity: 0.65 },
  { firNo: "2026-BLR-1224", station: "Hebbal", date: "2026-06-04", crimeType: "Burglary", accused: "Suresh Dasappa", status: "Arrested", severity: 0.75 },
  { firNo: "2026-BLR-1218", station: "BTM Layout", date: "2026-06-04", crimeType: "Robbery", accused: "Manoj Kumar", status: "Chargesheeted", severity: 0.9 },
  { firNo: "2026-BLR-1207", station: "Marathahalli", date: "2026-06-03", crimeType: "Cyber Fraud", accused: "Anand Reddy", status: "Open", severity: 0.55 },
  { firNo: "2026-BLR-1191", station: "Indiranagar", date: "2026-06-03", crimeType: "Assault", accused: "Kiran Shetty", status: "Closed", severity: 0.45 },
  { firNo: "2026-BLR-1182", station: "Rajajinagar", date: "2026-06-02", crimeType: "POCSO", accused: "Under Investigation", status: "Open", severity: 1.0 },
  { firNo: "2026-BLR-1175", station: "Yelahanka", date: "2026-06-02", crimeType: "Vehicle Theft", accused: "Deepak M.", status: "Chargesheeted", severity: 0.6 },
];

const STATUS_STYLES = {
  Open: "text-orange-400 border-orange-400/30 bg-orange-400/10",
  Arrested: "text-green-400 border-green-400/30 bg-green-400/10",
  Chargesheeted: "text-cyan-400 border-cyan-400/30 bg-cyan-400/10",
  Closed: "text-muted-foreground border-border bg-muted/30",
};

type SortKey = keyof Case;

export function CasesTable() {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
  };

  const filtered = CASES
    .filter((c) => {
      const q = search.toLowerCase();
      if (q && !c.firNo.toLowerCase().includes(q) && !c.accused.toLowerCase().includes(q) && !c.crimeType.toLowerCase().includes(q) && !c.station.toLowerCase().includes(q)) return false;
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      return true;
    })
    .sort((a, b) => {
      const av = a[sortKey] as string | number;
      const bv = b[sortKey] as string | number;
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === "asc" ? cmp : -cmp;
    });

  const cols: { key: SortKey; label: string }[] = [
    { key: "firNo", label: "FIR NO." },
    { key: "date", label: "DATE" },
    { key: "station", label: "STATION" },
    { key: "crimeType", label: "CRIME TYPE" },
    { key: "accused", label: "ACCUSED" },
    { key: "severity", label: "RISK" },
    { key: "status", label: "STATUS" },
  ];

  return (
    <div className="flex flex-col h-full bg-card border border-border rounded-sm overflow-hidden">
      <div className="px-3 py-2 border-b border-border shrink-0">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[9px] text-muted-foreground tracking-widest shrink-0" style={{ fontFamily: "var(--font-mono)" }}>
            CASE REGISTRY — {filtered.length} RESULTS
          </span>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5">
              {(["all", "Open", "Arrested", "Chargesheeted", "Closed"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`text-[9px] px-1.5 py-0.5 rounded-sm transition-colors ${
                    statusFilter === s ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {s === "all" ? "ALL" : s.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search FIR, accused, station…"
                className="bg-muted/50 border border-border rounded-sm pl-6 pr-3 py-1 text-[10px] text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary/50 w-52"
                style={{ fontFamily: "var(--font-mono)" }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-xs min-w-max">
          <thead className="sticky top-0 bg-card">
            <tr className="border-b border-border">
              {cols.map(({ key, label }) => (
                <th
                  key={key}
                  onClick={() => handleSort(key)}
                  className="text-left px-3 py-2 text-[9px] text-muted-foreground tracking-widest cursor-pointer hover:text-foreground transition-colors select-none"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  <div className="flex items-center gap-1">
                    {label}
                    {sortKey === key && (sortDir === "asc" ? <ChevronUp size={9} /> : <ChevronDown size={9} />)}
                  </div>
                </th>
              ))}
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.firNo} className="border-b border-border/50 hover:bg-muted/20 transition-colors group">
                <td className="px-3 py-2 text-primary" style={{ fontFamily: "var(--font-mono)" }}>{c.firNo}</td>
                <td className="px-3 py-2 text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{c.date}</td>
                <td className="px-3 py-2 text-foreground">{c.station}</td>
                <td className="px-3 py-2 text-foreground">{c.crimeType}</td>
                <td className="px-3 py-2 text-foreground">{c.accused}</td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-16 h-1 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${c.severity * 100}%`,
                          background: c.severity > 0.8 ? "#ff3b3b" : c.severity > 0.6 ? "#ff6b35" : c.severity > 0.4 ? "#ffcc00" : "#00ff88",
                        }}
                      />
                    </div>
                    <span className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
                      {(c.severity * 10).toFixed(1)}
                    </span>
                  </div>
                </td>
                <td className="px-3 py-2">
                  <span className={`text-[9px] px-1.5 py-0.5 border rounded-sm ${STATUS_STYLES[c.status]}`} style={{ fontFamily: "var(--font-mono)" }}>
                    {c.status.toUpperCase()}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <button className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary">
                    <ExternalLink size={11} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
