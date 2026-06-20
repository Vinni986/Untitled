import { useState } from "react";
import { TopBar } from "./components/TopBar";
import { Sidebar } from "./components/Sidebar";
import { MetricsGrid } from "./components/MetricsGrid";
import { QueryPanel } from "./components/QueryPanel";
import { CrimeHeatmap } from "./components/CrimeHeatmap";
import { NetworkGraph } from "./components/NetworkGraph";
import { AlertsFeed } from "./components/AlertsFeed";
import { CasesTable } from "./components/CasesTable";
import { PredictivePanel } from "./components/PredictivePanel";
import { AnalyticsTab } from "./components/analytics/AnalyticsTab";
import { FusionCenter } from "./components/modules/FusionCenter";
import { SocioEconomic } from "./components/modules/SocioEconomic";
import { RepeatOffenders } from "./components/modules/RepeatOffenders";
import { AnomalyDetection } from "./components/modules/AnomalyDetection";
import { StationsDrilldown } from "./components/modules/StationsDrilldown";
import { CriminalNetwork } from "./components/modules/CriminalNetwork";
import { InvestigationWorkspace } from "./components/modules/InvestigationWorkspace";
import { XAILayer } from "./components/modules/XAILayer";

const MODULE_LABELS: Record<string, { title: string; subtitle: string }> = {
  command: { title: "COMMAND CENTER", subtitle: "SCRB · Live operational view" },
  intelligence: { title: "CASE INTELLIGENCE", subtitle: "Bengaluru City Range · FIR Registry" },
  network: { title: "NETWORK GRAPH", subtitle: "Neo4j · Louvain · PageRank" },
  predict: { title: "PREDICTIVE ANALYTICS", subtitle: "STGCN · STMGNN-ZINB · KDE" },
  analytics: { title: "ANALYTICS & INSIGHTS", subtitle: "10 intelligence modules" },
  fusion: { title: "FUSION CENTER", subtitle: "Strategic Intelligence · Karnataka State" },
  "socio-econ": { title: "SOCIO-ECONOMIC INTELLIGENCE", subtitle: "District vulnerability · Correlation analysis" },
  offenders: { title: "REPEAT OFFENDER INTELLIGENCE", subtitle: "Criminal profiles · Timeline · Network" },
  anomaly: { title: "AI ANOMALY DETECTION", subtitle: "Isolation Forest · Autoencoder · LOF" },
  stations: { title: "POLICE STATION DRILL-DOWN", subtitle: "State → District → Sub-division → Circle → PS" },
  "criminal-net": { title: "CRIMINAL NETWORK ENGINE", subtitle: "Neo4j GDS · PageRank · Betweenness · Node2Vec" },
  investigate: { title: "INVESTIGATION WORKSPACE", subtitle: "Case timeline · Evidence · Link analysis · AI assistant" },
  xai: { title: "EXPLAINABLE AI LAYER", subtitle: "SHAP · LIME · GNNExplainer · Audit Trail" },
  reports: { title: "REPORT GENERATION", subtitle: "PDF · Excel · Intelligence Brief" },
};

function ModuleShell({ tabId, children }: { tabId: string; children: React.ReactNode }) {
  const meta = MODULE_LABELS[tabId] || { title: tabId.toUpperCase(), subtitle: "" };
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="px-4 py-2 border-b border-border shrink-0 flex items-center justify-between"
        style={{ background: "rgba(10,18,32,0.6)", backdropFilter: "blur(8px)" }}>
        <div className="flex items-center gap-3">
          <div>
            <div className="text-[10px] text-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>{meta.title}</div>
            <div className="text-[9px] text-muted-foreground">{meta.subtitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-green-400">LIVE</span>
          <span className="text-muted-foreground/40">·</span>
          <span>Karnataka State Police</span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {children}
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("command");
  const [activeSection, setActiveSection] = useState("overview");

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden"
      style={{ fontFamily: "var(--font-sans)" }}>
      <TopBar activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="flex flex-1 min-h-0">
        {/* Sidebar only shown on command/intelligence/network/predict */}
        {["command","intelligence","network","predict"].includes(activeTab) && (
          <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />
        )}

        <main className="flex-1 min-w-0 overflow-hidden">
          {activeTab === "command" && (
            <div className="h-full grid grid-cols-[1fr_1fr] grid-rows-[auto_1fr] gap-3 p-3 overflow-y-auto">
              <div className="col-span-2"><MetricsGrid /></div>
              <div className="min-h-0 overflow-y-auto"><QueryPanel /></div>
              <div className="flex flex-col gap-3 min-h-0">
                <div className="flex-1 min-h-0" style={{ minHeight: "280px" }}><CrimeHeatmap /></div>
                <div className="flex-1 min-h-0" style={{ minHeight: "200px" }}><AlertsFeed /></div>
              </div>
            </div>
          )}

          {activeTab === "intelligence" && (
            <div className="h-full flex flex-col gap-3 p-3 overflow-y-auto">
              <div className="flex-1" style={{ minHeight: "400px" }}><CasesTable /></div>
            </div>
          )}

          {activeTab === "network" && (
            <div className="h-full flex flex-col gap-3 p-3">
              <div className="flex gap-3 flex-1 min-h-0">
                <div className="flex-1 min-h-0"><NetworkGraph /></div>
                <div className="w-72 shrink-0"><AlertsFeed /></div>
              </div>
            </div>
          )}

          {activeTab === "predict" && (
            <div className="h-full flex flex-col gap-3 p-3 overflow-y-auto">
              <div className="flex gap-3">
                <div className="flex-1"><PredictivePanel /></div>
                <div className="w-72 shrink-0" style={{ minHeight: "500px" }}><CrimeHeatmap /></div>
              </div>
            </div>
          )}

          {activeTab === "analytics" && (
            <div className="h-full overflow-hidden"><AnalyticsTab /></div>
          )}

          {activeTab === "fusion" && (
            <ModuleShell tabId="fusion"><FusionCenter /></ModuleShell>
          )}

          {activeTab === "socio-econ" && (
            <ModuleShell tabId="socio-econ"><SocioEconomic /></ModuleShell>
          )}

          {activeTab === "offenders" && (
            <ModuleShell tabId="offenders"><RepeatOffenders /></ModuleShell>
          )}

          {activeTab === "anomaly" && (
            <ModuleShell tabId="anomaly"><AnomalyDetection /></ModuleShell>
          )}

          {activeTab === "stations" && (
            <ModuleShell tabId="stations"><StationsDrilldown /></ModuleShell>
          )}

          {activeTab === "criminal-net" && (
            <ModuleShell tabId="criminal-net"><CriminalNetwork /></ModuleShell>
          )}

          {activeTab === "investigate" && (
            <ModuleShell tabId="investigate"><InvestigationWorkspace /></ModuleShell>
          )}

          {activeTab === "xai" && (
            <ModuleShell tabId="xai"><XAILayer /></ModuleShell>
          )}

          {activeTab === "reports" && (
            <div className="h-full flex flex-col items-center justify-center gap-4 p-3">
              <div className="border border-border rounded-sm p-8 text-center max-w-md"
                style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
                <div className="text-[9px] text-muted-foreground tracking-widest mb-3" style={{ fontFamily: "var(--font-mono)" }}>
                  REPORT GENERATION ENGINE
                </div>
                <p className="text-xs text-muted-foreground mb-4">
                  Generate structured investigation reports, FIR summaries, chargesheet drafts, and statistical reports in PDF format with Kannada language support.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {["Daily Crime Summary","Station Wise Report","Suspect Profile Sheet","Hotspot Analysis","Chargesheet Draft","Monthly Statistics"].map((label) => (
                    <button key={label}
                      className="text-[10px] px-3 py-2 border border-border rounded-sm text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors text-left"
                      style={{ fontFamily: "var(--font-mono)" }}>
                      {label.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <div className="px-4 py-1 border-t border-border flex items-center justify-between bg-card shrink-0">
        <div className="flex items-center gap-3 text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
          <span>STATE CRIME INTELLIGENCE FUSION CENTER</span>
          <span className="w-px h-3 bg-border" />
          <span>CCTNS · NCRB · FIR DB · ARREST RECORDS · NEO4J</span>
          <span className="w-px h-3 bg-border" />
          <span>LangGraph v0.2 · IndicTrans2 · STGCN · SHAP · LIME · GNNExplainer</span>
        </div>
        <div className="flex items-center gap-3 text-[8px]" style={{ fontFamily: "var(--font-mono)" }}>
          <span className="text-green-400">DB: ONLINE</span>
          <span className="text-primary">AGENTS: READY</span>
          <span className="text-muted-foreground">AUDIT: ACTIVE</span>
        </div>
      </div>
    </div>
  );
}
