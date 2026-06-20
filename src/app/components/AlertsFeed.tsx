import { AlertTriangle, CheckCircle2, Clock, MapPin, User, ArrowRight } from "lucide-react";
import { useState } from "react";

interface Alert {
  id: string;
  severity: "critical" | "high" | "medium" | "info";
  type: string;
  description: string;
  location: string;
  time: string;
  read: boolean;
}

const ALERTS: Alert[] = [
  {
    id: "a1",
    severity: "critical",
    type: "HOTSPOT SPIKE",
    description: "Incident cluster detected — Whitefield PS. 14 incidents in 2hrs exceeds 3σ threshold.",
    location: "Whitefield, Zone 7",
    time: "08:42",
    read: false,
  },
  {
    id: "a2",
    severity: "critical",
    type: "WANTED PERSON",
    description: "CCTNS match: Ravi Kumar (CR-2024-0891) spotted near Majestic bus stand. PageRank 0.91.",
    location: "Majestic, Central",
    time: "08:31",
    read: false,
  },
  {
    id: "a3",
    severity: "high",
    type: "REPEAT OFFENDER",
    description: "Suresh Dasappa re-arrested. 4th arrest this year. STMGNN model flagged 72h recidivism risk.",
    location: "Koramangala PS",
    time: "07:58",
    read: false,
  },
  {
    id: "a4",
    severity: "high",
    type: "VEHICLE ALERT",
    description: "Stolen vehicle KA-05-MN-4421 detected via ANPR at Silk Board junction.",
    location: "Silk Board, BTM",
    time: "07:44",
    read: false,
  },
  {
    id: "a5",
    severity: "medium",
    type: "PENDING CHARGESHEET",
    description: "FIR-2025-BLR-8823 chargesheet due in 3 days. Officer: SI Prakash Kumar.",
    location: "HSR Layout PS",
    time: "06:15",
    read: true,
  },
  {
    id: "a6",
    severity: "info",
    type: "SYSTEM",
    description: "CCTNS sync completed. 247 FIRs imported. Schema embeddings refreshed.",
    location: "SCRB Server Farm",
    time: "06:00",
    read: true,
  },
];

const SEVERITY_COLORS = {
  critical: { bar: "bg-red-500", text: "text-red-400", badge: "bg-red-500/10 border-red-500/30 text-red-400" },
  high: { bar: "bg-orange-500", text: "text-orange-400", badge: "bg-orange-500/10 border-orange-500/30 text-orange-400" },
  medium: { bar: "bg-yellow-500", text: "text-yellow-400", badge: "bg-yellow-500/10 border-yellow-500/30 text-yellow-400" },
  info: { bar: "bg-cyan-500", text: "text-cyan-400", badge: "bg-cyan-500/10 border-cyan-500/30 text-cyan-400" },
};

export function AlertsFeed() {
  const [alerts, setAlerts] = useState(ALERTS);
  const [filter, setFilter] = useState<string>("all");

  const markRead = (id: string) => {
    setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, read: true } : a));
  };

  const filtered = filter === "all" ? alerts : filter === "unread" ? alerts.filter((a) => !a.read) : alerts.filter((a) => a.severity === filter);
  const unread = alerts.filter((a) => !a.read).length;

  const filters = [
    { id: "all", label: "ALL" },
    { id: "unread", label: `UNREAD (${unread})` },
    { id: "critical", label: "CRITICAL" },
    { id: "high", label: "HIGH" },
  ];

  return (
    <div className="flex flex-col h-full bg-card border border-border rounded-sm overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <AlertTriangle size={11} className="text-accent" />
          <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
            LIVE ALERTS
          </span>
          {unread > 0 && (
            <span className="bg-accent text-accent-foreground text-[9px] px-1 rounded" style={{ fontFamily: "var(--font-mono)" }}>
              {unread}
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`text-[9px] px-1.5 py-0.5 rounded-sm transition-colors ${
                filter === f.id ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filtered.map((alert) => {
          const colors = SEVERITY_COLORS[alert.severity];
          return (
            <div
              key={alert.id}
              onClick={() => markRead(alert.id)}
              className={`flex gap-2.5 px-3 py-2.5 border-b border-border/50 cursor-pointer hover:bg-muted/20 transition-colors ${
                !alert.read ? "bg-muted/10" : ""
              }`}
            >
              <div className={`w-0.5 rounded-full shrink-0 ${colors.bar}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`text-[9px] px-1 border rounded-sm ${colors.badge}`} style={{ fontFamily: "var(--font-mono)" }}>
                    {alert.type}
                  </span>
                  {!alert.read && (
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  )}
                </div>
                <p className="text-[10px] text-foreground leading-snug">{alert.description}</p>
                <div className="flex items-center gap-3 mt-1">
                  <div className="flex items-center gap-1 text-[9px] text-muted-foreground">
                    <MapPin size={9} />
                    <span>{alert.location}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] text-muted-foreground">
                    <Clock size={9} />
                    <span style={{ fontFamily: "var(--font-mono)" }}>{alert.time}</span>
                  </div>
                </div>
              </div>
              {!alert.read && (
                <div className="shrink-0 self-center">
                  <ArrowRight size={11} className="text-muted-foreground/40" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
