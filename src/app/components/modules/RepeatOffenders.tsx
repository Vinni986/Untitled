import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { User, AlertTriangle, MapPin, Phone, Car, Home, Clock, ChevronRight, Activity } from "lucide-react";

interface Offender {
  id: string;
  name: string;
  age: number;
  alias: string;
  riskScore: number;
  arrests: number;
  activeMonitoring: boolean;
  crossDistrict: boolean;
  crimeHistory: { year: number; type: string; station: string; status: string }[];
  associates: string[];
  vehicles: string[];
  phones: string[];
  addresses: string[];
  moHistory: string[];
  photo: string;
}

const OFFENDERS: Offender[] = [
  {
    id: "ro1", name: "Ravi Kumar", age: 34, alias: "Ravi Thief", riskScore: 9.4,
    arrests: 7, activeMonitoring: true, crossDistrict: true,
    crimeHistory: [
      { year: 2019, type: "Vehicle Theft", station: "Whitefield PS", status: "Convicted" },
      { year: 2020, type: "Robbery", station: "Koramangala PS", status: "Convicted" },
      { year: 2021, type: "Vehicle Theft", station: "Hebbal PS", status: "Acquitted" },
      { year: 2022, type: "Chain Snatching", station: "Marathahalli PS", status: "Convicted" },
      { year: 2023, type: "Burglary", station: "BTM PS", status: "Under Trial" },
      { year: 2024, type: "Robbery", station: "Whitefield PS", status: "Arrested" },
      { year: 2026, type: "Vehicle Theft", station: "Whitefield PS", status: "Active" },
    ],
    associates: ["Suresh Dasappa", "Manoj Kumar", "Unknown (3)"],
    vehicles: ["KA-05-MN-4421", "KA-04-HJ-8812"],
    phones: ["+91-98XXX-XXXXX", "+91-94XXX-XXXXX"],
    addresses: ["Whitefield (current)", "Hebbal (prior)", "Bengaluru (registered)"],
    moHistory: ["Vehicle theft using duplicate keys", "Late night operations 22:00–03:00", "Targets IT corridor parking lots"],
    photo: "RK",
  },
  {
    id: "ro2", name: "Suresh Dasappa", age: 29, alias: "Suru", riskScore: 8.2,
    arrests: 5, activeMonitoring: true, crossDistrict: false,
    crimeHistory: [
      { year: 2020, type: "Burglary", station: "Koramangala PS", status: "Convicted" },
      { year: 2021, type: "Assault", station: "BTM PS", status: "Convicted" },
      { year: 2022, type: "Burglary", station: "Jayanagar PS", status: "Convicted" },
      { year: 2024, type: "Robbery", station: "Hebbal PS", status: "Under Trial" },
      { year: 2026, type: "Burglary", station: "Koramangala PS", status: "Active" },
    ],
    associates: ["Ravi Kumar", "Anand Reddy"],
    vehicles: ["KA-03-VB-1122"],
    phones: ["+91-87XXX-XXXXX"],
    addresses: ["Koramangala (current)", "BTM (prior)"],
    moHistory: ["Rear-entry burglary no forced lock", "Targets ground-floor residences", "Operates with 2-person team"],
    photo: "SD",
  },
  {
    id: "ro3", name: "Manoj Kumar", age: 38, alias: "Manu Boss", riskScore: 7.8,
    arrests: 9, activeMonitoring: true, crossDistrict: true,
    crimeHistory: [
      { year: 2017, type: "Robbery", station: "Mysuru PS", status: "Convicted" },
      { year: 2018, type: "Dacoity", station: "Mysuru PS", status: "Convicted" },
      { year: 2019, type: "Robbery", station: "Belagavi PS", status: "Convicted" },
      { year: 2021, type: "Assault", station: "BTM PS", status: "Acquitted" },
      { year: 2022, type: "Robbery", station: "Electronic City PS", status: "Convicted" },
      { year: 2024, type: "Dacoity", station: "BTM PS", status: "Under Trial" },
      { year: 2025, type: "Robbery", station: "BTM PS", status: "Under Trial" },
      { year: 2026, type: "Robbery", station: "BTM PS", status: "Active" },
    ],
    associates: ["Ravi Kumar", "Unknown (5)"],
    vehicles: ["KA-01-AB-9988", "KA-09-MZ-4412"],
    phones: ["+91-76XXX-XXXXX", "+91-88XXX-XXXXX"],
    addresses: ["BTM Layout (current)", "Mysuru (prior)", "Belagavi (registered)"],
    moHistory: ["Dacoity with blunt weapon", "Targets commercial establishments post-closing", "Cross-district gang coordination"],
    photo: "MK",
  },
];

const KPIS = [
  { label: "REPEAT OFFENDERS", value: "312", sub: "Active in SCRB system", color: "#ff3b3b" },
  { label: "HIGH-RISK OFFENDERS", value: "89", sub: "Risk score ≥ 7.5", color: "#ff6b35" },
  { label: "ACTIVE MONITORING", value: "47", sub: "Under surveillance", color: "#fbbf24" },
  { label: "CROSS-DISTRICT", value: "134", sub: "Multi-jurisdiction active", color: "#00d4ff" },
];

const STATUS_STYLES: Record<string, string> = {
  Convicted: "text-green-400 border-green-500/30 bg-green-500/10",
  "Under Trial": "text-yellow-400 border-yellow-500/30 bg-yellow-500/10",
  Acquitted: "text-muted-foreground border-border",
  Arrested: "text-orange-400 border-orange-500/30 bg-orange-500/10",
  Active: "text-red-400 border-red-500/30 bg-red-500/10 animate-pulse",
};

export function RepeatOffenders() {
  const [selectedId, setSelectedId] = useState<string>(OFFENDERS[0].id);
  const offender = OFFENDERS.find((o) => o.id === selectedId)!;

  return (
    <div className="flex flex-col gap-4 pb-4">
      {/* KPIs */}
      <div className="grid grid-cols-4 gap-3">
        {KPIS.map((kpi, i) => (
          <motion.div key={kpi.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="border border-border rounded-sm p-3"
            style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
            <div className="text-[9px] text-muted-foreground tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>{kpi.label}</div>
            <div className="text-xl" style={{ fontFamily: "var(--font-mono)", color: kpi.color }}>{kpi.value}</div>
            <div className="text-[9px] text-muted-foreground mt-0.5">{kpi.sub}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-[220px_1fr] gap-3" style={{ minHeight: 500 }}>
        {/* Offender list */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-3 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>HIGH RISK OFFENDERS</span>
          </div>
          {OFFENDERS.map((o) => (
            <button key={o.id} onClick={() => setSelectedId(o.id)}
              className={`w-full text-left p-3 border-b border-border/50 hover:bg-muted/20 transition-colors ${selectedId === o.id ? "bg-primary/5 border-l-2 border-l-primary" : "border-l-2 border-l-transparent"}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-sm flex items-center justify-center shrink-0 text-[10px]"
                  style={{ background: "rgba(255,107,53,0.15)", border: "1px solid rgba(255,107,53,0.3)", color: "#ff6b35", fontFamily: "var(--font-mono)" }}>
                  {o.photo}
                </div>
                <div className="min-w-0">
                  <div className={`text-[10px] leading-snug ${selectedId === o.id ? "text-foreground" : "text-muted-foreground"}`}>{o.name}</div>
                  <div className="text-[9px] text-muted-foreground/60">{o.alias} · Age {o.age}</div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="text-[9px]" style={{ fontFamily: "var(--font-mono)", color: o.riskScore > 9 ? "#ff3b3b" : "#ff6b35" }}>
                      Risk: {o.riskScore}
                    </div>
                    <span className="text-[8px] text-muted-foreground/60">{o.arrests} arrests</span>
                    {o.activeMonitoring && <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Offender detail */}
        <AnimatePresence mode="wait">
          <motion.div key={offender.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
            className="flex flex-col gap-3">
            {/* Profile header */}
            <div className="border border-border rounded-sm p-4" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-sm flex items-center justify-center text-lg shrink-0"
                    style={{ background: "rgba(255,107,53,0.15)", border: "1px solid rgba(255,107,53,0.4)", color: "#ff6b35", fontFamily: "var(--font-mono)" }}>
                    {offender.photo}
                  </div>
                  <div>
                    <h3 className="text-sm text-foreground">{offender.name}</h3>
                    <div className="text-[10px] text-muted-foreground">{offender.alias} · Age {offender.age} · {offender.arrests} total arrests</div>
                    <div className="flex items-center gap-2 mt-1.5">
                      {offender.activeMonitoring && (
                        <span className="text-[9px] px-1.5 py-0.5 border border-red-500/30 bg-red-500/10 text-red-400 rounded-sm animate-pulse" style={{ fontFamily: "var(--font-mono)" }}>
                          ACTIVE MONITORING
                        </span>
                      )}
                      {offender.crossDistrict && (
                        <span className="text-[9px] px-1.5 py-0.5 border border-orange-500/30 bg-orange-500/10 text-orange-400 rounded-sm" style={{ fontFamily: "var(--font-mono)" }}>
                          CROSS-DISTRICT
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-[9px] text-muted-foreground tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>RISK SCORE</div>
                  <div className="text-3xl" style={{ fontFamily: "var(--font-mono)", color: offender.riskScore > 9 ? "#ff3b3b" : "#ff6b35" }}>{offender.riskScore}</div>
                  <div className="text-[9px] text-muted-foreground">/10</div>
                </div>
              </div>

              {/* Linkage data */}
              <div className="grid grid-cols-4 gap-3 mt-4 pt-3 border-t border-border">
                {[
                  { icon: Car, label: "VEHICLES", items: offender.vehicles },
                  { icon: Phone, label: "PHONES", items: offender.phones },
                  { icon: Home, label: "ADDRESSES", items: offender.addresses },
                  { icon: User, label: "ASSOCIATES", items: offender.associates },
                ].map(({ icon: Icon, label, items }) => (
                  <div key={label}>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Icon size={10} className="text-primary" />
                      <span className="text-[8px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>{label}</span>
                    </div>
                    {items.map((item, i) => (
                      <div key={i} className="text-[9px] text-muted-foreground py-0.5 border-b border-border/30 last:border-0">{item}</div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-[1fr_220px] gap-3">
              {/* Crime Timeline */}
              <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
                <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border">
                  <Clock size={11} className="text-primary" />
                  <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>CRIME TIMELINE</span>
                </div>
                <div className="p-4 relative">
                  <div className="absolute left-8 top-4 bottom-4 w-px bg-border/50" />
                  <div className="flex flex-col gap-3">
                    {offender.crimeHistory.map((evt, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                        className="flex items-start gap-4 pl-2">
                        <div className="w-10 shrink-0 text-right">
                          <span className="text-[9px] text-muted-foreground/70" style={{ fontFamily: "var(--font-mono)" }}>{evt.year}</span>
                        </div>
                        <div className="relative flex items-center justify-center w-3 mt-0.5 shrink-0">
                          <div className={`w-2 h-2 rounded-full z-10 ${evt.status === "Active" ? "bg-red-400 animate-pulse" : "bg-muted-foreground/40"}`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-foreground">{evt.type}</span>
                            <span className={`text-[8px] px-1 border rounded-sm ${STATUS_STYLES[evt.status] || "text-muted-foreground border-border"}`}
                              style={{ fontFamily: "var(--font-mono)" }}>{evt.status}</span>
                          </div>
                          <div className="text-[9px] text-muted-foreground">{evt.station}</div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* MO History */}
              <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
                <div className="px-4 py-2.5 border-b border-border">
                  <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>MO SIGNATURE</span>
                </div>
                <div className="p-4 flex flex-col gap-2.5">
                  {offender.moHistory.map((mo, i) => (
                    <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.08 }}
                      className="flex items-start gap-2 p-2 bg-muted/20 border border-border/50 rounded-sm">
                      <Activity size={10} className="text-accent mt-0.5 shrink-0" />
                      <span className="text-[10px] text-muted-foreground leading-snug">{mo}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
