import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Brain, BarChart3, Shield, Clock, Map, Users, CheckCircle2,
  Crosshair, TrendingUp, GitMerge, Download, FileText, Table2
} from "lucide-react";
import { AIBrief } from "./AIBrief";
import { CrimeTypeAnalytics } from "./CrimeTypeAnalytics";
import { WeaponIntelligence } from "./WeaponIntelligence";
import { CrimeTimePattern } from "./CrimeTimePattern";
import { GeographicIntelligence } from "./GeographicIntelligence";
import { VictimDemographics } from "./VictimDemographics";
import { CaseResolution } from "./CaseResolution";
import { ModusOperandi } from "./ModusOperandi";
import { PredictiveRisk } from "./PredictiveRisk";
import { CorrelationEngine } from "./CorrelationEngine";

interface Section {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  component: React.ReactNode;
  badge?: string;
}

export function AnalyticsTab() {
  const [activeSection, setActiveSection] = useState("brief");
  const [exporting, setExporting] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleExport = (type: string) => {
    setExporting(type);
    setTimeout(() => setExporting(null), 1500);
  };

  const sections: Section[] = [
    {
      id: "brief",
      label: "AI Intelligence Brief",
      shortLabel: "AI BRIEF",
      icon: Brain,
      component: <AIBrief />,
      badge: "LIVE",
    },
    {
      id: "crime-type",
      label: "Crime Type Analytics",
      shortLabel: "CRIME TYPES",
      icon: BarChart3,
      component: <CrimeTypeAnalytics />,
    },
    {
      id: "weapons",
      label: "Weapon Intelligence",
      shortLabel: "WEAPONS",
      icon: Shield,
      component: <WeaponIntelligence />,
    },
    {
      id: "time",
      label: "Crime Time Patterns",
      shortLabel: "TIME PATTERNS",
      icon: Clock,
      component: <CrimeTimePattern />,
    },
    {
      id: "geo",
      label: "Geographic Intelligence",
      shortLabel: "GEO INTEL",
      icon: Map,
      component: <GeographicIntelligence />,
    },
    {
      id: "victims",
      label: "Victim Demographics",
      shortLabel: "VICTIMS",
      icon: Users,
      component: <VictimDemographics />,
    },
    {
      id: "resolution",
      label: "Case Resolution",
      shortLabel: "RESOLUTION",
      icon: CheckCircle2,
      component: <CaseResolution />,
    },
    {
      id: "modus",
      label: "Modus Operandi",
      shortLabel: "MODUS OP.",
      icon: Crosshair,
      component: <ModusOperandi />,
    },
    {
      id: "predict",
      label: "Predictive Risk",
      shortLabel: "PREDICTIVE",
      icon: TrendingUp,
      component: <PredictiveRisk />,
      badge: "72H",
    },
    {
      id: "correlation",
      label: "Correlation Engine",
      shortLabel: "CORRELATION",
      icon: GitMerge,
      component: <CorrelationEngine />,
    },
  ];

  const active = sections.find((s) => s.id === activeSection)!;

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left nav rail */}
      <aside className="w-44 shrink-0 border-r border-border flex flex-col" style={{ background: "rgba(10,18,32,0.95)" }}>
        <div className="px-3 py-2.5 border-b border-border">
          <div className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>ANALYTICS & INSIGHTS</div>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[9px] text-primary" style={{ fontFamily: "var(--font-mono)" }}>10 MODULES ACTIVE</span>
          </div>
        </div>

        <nav className="flex-1 py-1 overflow-y-auto">
          {sections.map((section) => {
            const Icon = section.icon;
            const isActive = section.id === activeSection;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-left transition-all border-l-2 ${
                  isActive
                    ? "border-l-primary bg-primary/8 text-foreground"
                    : "border-l-transparent text-muted-foreground hover:text-foreground hover:bg-muted/20"
                }`}
                style={{ borderLeftColor: isActive ? "#00d4ff" : "transparent" }}
              >
                <Icon size={12} className={isActive ? "text-primary" : "text-muted-foreground/60"} />
                <span className="text-[10px] leading-snug flex-1">{section.label}</span>
                {section.badge && (
                  <span
                    className={`text-[8px] px-1 rounded-sm shrink-0 ${
                      section.badge === "LIVE"
                        ? "bg-green-500/20 text-green-400 border border-green-500/30"
                        : "bg-primary/20 text-primary border border-primary/30"
                    }`}
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {section.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-3 py-2.5 border-t border-border">
          <div className="text-[9px] text-muted-foreground tracking-widest mb-1.5" style={{ fontFamily: "var(--font-mono)" }}>EXPORT</div>
          <div className="flex flex-col gap-1">
            {[
              { type: "pdf", icon: FileText, label: "PDF Brief" },
              { type: "excel", icon: Table2, label: "Excel Report" },
              { type: "intel", icon: Brain, label: "Intel Package" },
            ].map(({ type, icon: Icon, label }) => (
              <button
                key={type}
                onClick={() => handleExport(type)}
                className={`flex items-center gap-1.5 text-[9px] px-2 py-1 border border-border rounded-sm transition-colors w-full ${
                  exporting === type
                    ? "border-primary/50 text-primary bg-primary/10"
                    : "text-muted-foreground hover:border-primary/30 hover:text-foreground"
                }`}
                style={{ fontFamily: "var(--font-mono)" }}
              >
                <Icon size={10} />
                {exporting === type ? "GENERATING…" : label.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Section header */}
        <div
          className="flex items-center justify-between px-4 py-2.5 border-b border-border shrink-0"
          style={{ background: "rgba(10,18,32,0.8)", backdropFilter: "blur(8px)" }}
        >
          <div className="flex items-center gap-2.5">
            <active.icon size={13} className="text-primary" />
            <span className="text-xs text-foreground" style={{ fontFamily: "var(--font-sans)", fontWeight: 500 }}>
              {active.label}
            </span>
            <div className="h-3 w-px bg-border" />
            <span className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
              SCRB · Karnataka State Police · Bengaluru City Range
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              LIVE DATA
            </div>
            <button
              onClick={() => handleExport("pdf")}
              className="flex items-center gap-1.5 text-[9px] px-2 py-1 border border-border rounded-sm text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              <Download size={10} />
              {exporting ? "EXPORTING…" : "EXPORT SECTION"}
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div ref={contentRef} className="flex-1 overflow-y-auto p-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              {active.component}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div
          className="px-4 py-1.5 border-t border-border flex items-center justify-between shrink-0"
          style={{ background: "rgba(10,18,32,0.95)" }}
        >
          <div className="flex items-center gap-3 text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
            <span>LangGraph Agents · IndicTrans2 · STGCN · STMGNN-ZINB</span>
            <span className="w-px h-3 bg-border" />
            <span>SHAP · LIME · GNNExplainer · Audit Trail Active</span>
          </div>
          <div className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
            Neo4j 5.x · Vector DB · CCTNS · NCRB Integration
          </div>
        </div>
      </div>
    </div>
  );
}
