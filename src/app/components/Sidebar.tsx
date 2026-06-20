import { Map, Search, Users, FileText, AlertTriangle, Database, BarChart3, Settings, LogOut, Crosshair } from "lucide-react";

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const sections = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "query", label: "Query Engine", icon: Search },
  { id: "cases", label: "Case Files", icon: FileText },
  { id: "suspects", label: "Suspects", icon: Users },
  { id: "hotspots", label: "Hotspot Map", icon: Map },
  { id: "alerts", label: "Alerts", icon: AlertTriangle, badge: 4 },
  { id: "targeting", label: "Targeting", icon: Crosshair },
  { id: "database", label: "Data Sources", icon: Database },
];

const statItems = [
  { label: "FIRs Today", value: "247", delta: "+12%", up: true },
  { label: "Open Cases", value: "1,893", delta: "-3%", up: false },
  { label: "Arrests", value: "38", delta: "+8%", up: true },
  { label: "Pending", value: "512", delta: "+2%", up: false },
];

export function Sidebar({ activeSection, onSectionChange }: SidebarProps) {
  return (
    <aside className="w-52 flex flex-col border-r border-border bg-sidebar shrink-0 overflow-y-auto">
      <div className="p-3 border-b border-border">
        <div className="text-[9px] text-muted-foreground tracking-widest mb-2" style={{ fontFamily: "var(--font-mono)" }}>
          JURISDICTION
        </div>
        <div className="text-xs text-foreground leading-tight">Karnataka State Police</div>
        <div className="text-[10px] text-muted-foreground mt-0.5">Bengaluru City Range</div>
        <div className="flex items-center gap-1.5 mt-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
          <span className="text-[10px] text-green-400" style={{ fontFamily: "var(--font-mono)" }}>DB CONNECTED</span>
        </div>
      </div>

      <div className="p-3 border-b border-border">
        <div className="text-[9px] text-muted-foreground tracking-widest mb-2" style={{ fontFamily: "var(--font-mono)" }}>
          TODAY 06 JUN 2026
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {statItems.map((item) => (
            <div key={item.label} className="bg-muted/50 p-1.5 rounded-sm">
              <div className="text-[9px] text-muted-foreground leading-none" style={{ fontFamily: "var(--font-mono)" }}>
                {item.label.toUpperCase()}
              </div>
              <div className="text-sm text-foreground mt-0.5" style={{ fontFamily: "var(--font-mono)" }}>{item.value}</div>
              <div className={`text-[9px] mt-0.5 ${item.up ? "text-green-400" : "text-red-400"}`} style={{ fontFamily: "var(--font-mono)" }}>
                {item.delta}
              </div>
            </div>
          ))}
        </div>
      </div>

      <nav className="flex-1 p-2">
        <div className="text-[9px] text-muted-foreground tracking-widest px-1 mb-1.5" style={{ fontFamily: "var(--font-mono)" }}>
          MODULES
        </div>
        {sections.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            onClick={() => onSectionChange(id)}
            className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-sm text-xs transition-colors relative ${
              activeSection === id
                ? "bg-primary/10 text-primary border-l-2 border-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50 border-l-2 border-transparent"
            }`}
          >
            <Icon size={13} />
            <span>{label}</span>
            {badge && (
              <span className="ml-auto bg-accent text-accent-foreground text-[9px] px-1 rounded" style={{ fontFamily: "var(--font-mono)" }}>
                {badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="p-2 border-t border-border">
        <button className="w-full flex items-center gap-2.5 px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
          <Settings size={13} />
          <span>Settings</span>
        </button>
        <button className="w-full flex items-center gap-2.5 px-2 py-1.5 text-xs text-muted-foreground hover:text-red-400 transition-colors">
          <LogOut size={13} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
