import { Bell, Shield, Wifi, Activity, ChevronDown, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect, useRef } from "react";

interface TopBarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const TAB_GROUPS = [
  {
    group: "OPERATIONS",
    tabs: [
      { id: "command", label: "COMMAND CENTER" },
      { id: "intelligence", label: "INTELLIGENCE" },
      { id: "investigate", label: "INVESTIGATE", badge: "WS" },
    ],
  },
  {
    group: "INTELLIGENCE",
    tabs: [
      { id: "network", label: "NETWORK GRAPH" },
      { id: "criminal-net", label: "CRIMINAL NET" },
      { id: "offenders", label: "REPEAT OFFENDERS" },
      { id: "anomaly", label: "ANOMALY AI" },
    ],
  },
  {
    group: "ANALYTICS",
    tabs: [
      { id: "predict", label: "PREDICTIVE" },
      { id: "analytics", label: "ANALYTICS", badge: "NEW" },
      { id: "socio-econ", label: "SOCIO-ECON" },
      { id: "xai", label: "XAI LAYER" },
    ],
  },
  {
    group: "COMMAND",
    tabs: [
      { id: "fusion", label: "FUSION CENTER" },
      { id: "stations", label: "STATIONS" },
      { id: "reports", label: "REPORTS" },
    ],
  },
];

const ALL_TABS = TAB_GROUPS.flatMap((g) => g.tabs);

export function TopBar({ activeTab, onTabChange }: TopBarProps) {
  const [time, setTime] = useState(new Date());
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const scroll = (dir: "left" | "right") => {
    if (navRef.current) navRef.current.scrollBy({ left: dir === "left" ? -180 : 180, behavior: "smooth" });
  };

  return (
    <header className="flex items-center justify-between px-3 border-b border-border bg-card h-11 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 pr-3 border-r border-border shrink-0">
        <Shield size={15} className="text-primary" />
        <span className="text-primary tracking-[0.12em] text-[11px]" style={{ fontFamily: "var(--font-mono)" }}>SCRB·INTEL</span>
        <span className="text-muted-foreground text-[10px]" style={{ fontFamily: "var(--font-mono)" }}>v3.0</span>
      </div>

      {/* Scrollable tabs */}
      <div className="flex items-center flex-1 min-w-0 mx-1">
        <button onClick={() => scroll("left")} className="text-muted-foreground hover:text-foreground transition-colors shrink-0 px-0.5">
          <ChevronLeft size={12} />
        </button>
        <div ref={navRef} className="flex items-center gap-0 overflow-x-auto scrollbar-hide flex-1" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
          {TAB_GROUPS.map((group) => (
            <div key={group.group} className="flex items-center shrink-0">
              <span className="text-[8px] text-muted-foreground/40 px-1.5 border-l border-border/50 select-none" style={{ fontFamily: "var(--font-mono)" }}>
                {group.group}
              </span>
              {group.tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-1 px-2.5 h-11 text-[9px] tracking-widest transition-colors relative shrink-0 ${
                    activeTab === tab.id ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {tab.label}
                  {(tab as any).badge && (
                    <span className="text-[7px] px-0.5 rounded-sm bg-primary/20 text-primary border border-primary/30">
                      {(tab as any).badge}
                    </span>
                  )}
                  {activeTab === tab.id && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>
        <button onClick={() => scroll("right")} className="text-muted-foreground hover:text-foreground transition-colors shrink-0 px-0.5">
          <ChevronRight size={12} />
        </button>
      </div>

      {/* Status bar */}
      <div className="flex items-center gap-3 pl-2 border-l border-border shrink-0">
        <div className="flex items-center gap-1 text-[9px]" style={{ fontFamily: "var(--font-mono)" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-green-400">LIVE</span>
        </div>
        <div className="flex items-center gap-1 text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
          <Wifi size={10} />
          <span>CCTNS</span>
        </div>
        <div className="flex items-center gap-1 text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
          <Clock size={10} />
          <span>{time.toLocaleTimeString("en-IN", { hour12: false })}</span>
        </div>
        <button className="relative">
          <Bell size={12} className="text-muted-foreground hover:text-foreground transition-colors" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-accent text-accent-foreground text-[7px] rounded-full flex items-center justify-center" style={{ fontFamily: "var(--font-mono)" }}>4</span>
        </button>
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-sm bg-primary/20 border border-primary/30 flex items-center justify-center">
            <span className="text-primary text-[8px]" style={{ fontFamily: "var(--font-mono)" }}>SP</span>
          </div>
          <div className="hidden lg:block">
            <div className="text-[10px] text-foreground leading-none">SP Rajesh Kumar</div>
            <div className="text-[9px] text-muted-foreground leading-none mt-0.5">Bengaluru North</div>
          </div>
          <ChevronDown size={10} className="text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}
