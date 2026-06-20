import { useRef, useEffect, useState } from "react";
import { motion } from "motion/react";
import { AlertTriangle, TrendingUp, Zap } from "lucide-react";

type RiskLevel = "critical" | "high" | "medium" | "low";

interface RiskZone {
  name: string;
  x: number;
  y: number;
  risk: RiskLevel;
  score: number;
  delta: string;
  crimeTypes: string;
}

const RISK_ZONES: RiskZone[] = [
  { name: "Whitefield", x: 0.72, y: 0.38, risk: "critical", score: 9.4, delta: "+18%", crimeTypes: "Vehicle theft, Assault, Snatching" },
  { name: "Koramangala", x: 0.52, y: 0.60, risk: "critical", score: 8.8, delta: "+12%", crimeTypes: "Burglary, Snatching, Assault" },
  { name: "Marathahalli", x: 0.67, y: 0.48, risk: "high", score: 7.9, delta: "+14%", crimeTypes: "Vehicle theft, Robbery" },
  { name: "Hebbal", x: 0.44, y: 0.22, risk: "high", score: 7.1, delta: "-2%", crimeTypes: "Snatching, Vehicle theft" },
  { name: "BTM Layout", x: 0.48, y: 0.68, risk: "high", score: 6.4, delta: "-5%", crimeTypes: "Burglary, Auto theft" },
  { name: "Indiranagar", x: 0.55, y: 0.44, risk: "medium", score: 5.8, delta: "+3%", crimeTypes: "Snatching, Wallet theft" },
  { name: "Jayanagar", x: 0.45, y: 0.63, risk: "medium", score: 5.1, delta: "-4%", crimeTypes: "Burglary, Petty theft" },
  { name: "Rajajinagar", x: 0.36, y: 0.38, risk: "medium", score: 4.7, delta: "+8%", crimeTypes: "Vehicle theft" },
  { name: "Yelahanka", x: 0.41, y: 0.18, risk: "low", score: 3.8, delta: "-1%", crimeTypes: "Petty theft" },
  { name: "Electronic City", x: 0.54, y: 0.82, risk: "low", score: 3.2, delta: "+15%", crimeTypes: "Mobile theft" },
];

const RISK_COLORS: Record<RiskLevel, string> = {
  critical: "#ff3b3b",
  high: "#ff6b35",
  medium: "#fbbf24",
  low: "#00ff88",
};

const RISK_GLOW: Record<RiskLevel, string> = {
  critical: "rgba(255,59,59,0.4)",
  high: "rgba(255,107,53,0.35)",
  medium: "rgba(251,191,36,0.3)",
  low: "rgba(0,255,136,0.25)",
};

const BADGE_STYLES: Record<RiskLevel, string> = {
  critical: "text-red-400 border-red-500/40 bg-red-500/10",
  high: "text-orange-400 border-orange-500/40 bg-orange-500/10",
  medium: "text-yellow-400 border-yellow-500/40 bg-yellow-500/10",
  low: "text-green-400 border-green-500/40 bg-green-500/10",
};

export function PredictiveRisk() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [animFrame, setAnimFrame] = useState(0);
  const [hoveredZone, setHoveredZone] = useState<RiskZone | null>(null);

  useEffect(() => {
    const id = setInterval(() => setAnimFrame((f) => f + 1), 55);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = "rgba(0,180,255,0.05)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 22) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Zone risk areas
    RISK_ZONES.forEach((zone) => {
      const zx = zone.x * W, zy = zone.y * H;
      const norm = zone.score / 10;
      const t = animFrame / 60;
      const breathe = 1 + Math.sin(t * 2.5) * 0.04;
      const r = (28 + norm * 44) * breathe;

      const grad = ctx.createRadialGradient(zx, zy, 0, zx, zy, r);
      const [r1, g1, b1] = zone.risk === "critical" ? [255, 59, 59] : zone.risk === "high" ? [255, 107, 53] : zone.risk === "medium" ? [251, 191, 36] : [0, 255, 136];
      grad.addColorStop(0, `rgba(${r1},${g1},${b1},${0.35 * norm})`);
      grad.addColorStop(0.55, `rgba(${r1},${g1},${b1},${0.15 * norm})`);
      grad.addColorStop(1, `rgba(${r1},${g1},${b1},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(zx, zy, r, 0, Math.PI * 2); ctx.fill();
    });

    // Pulse rings for critical
    RISK_ZONES.filter((z) => z.risk === "critical").forEach((zone, i) => {
      const zx = zone.x * W, zy = zone.y * H;
      const t = animFrame / 60;
      const pulse = ((t * 0.5 + i * 0.5) % 1);
      ctx.strokeStyle = `rgba(255,59,59,${0.8 - pulse * 0.8})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(zx, zy, 14 + pulse * 55, 0, Math.PI * 2); ctx.stroke();
    });

    // Zone dots
    RISK_ZONES.forEach((zone) => {
      const zx = zone.x * W, zy = zone.y * H;
      const col = RISK_COLORS[zone.risk];
      const isHovered = hoveredZone?.name === zone.name;
      const r = 4.5 + (zone.score / 10) * 5.5;

      if (isHovered) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.4;
        ctx.beginPath(); ctx.arc(zx, zy, r + 10, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.fillStyle = col;
      ctx.globalAlpha = isHovered ? 1 : 0.85;
      ctx.beginPath(); ctx.arc(zx, zy, r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;

      if (zone.risk === "critical" || zone.risk === "high" || isHovered) {
        ctx.fillStyle = "rgba(208,216,232,0.9)";
        ctx.font = "8px Inter,sans-serif";
        ctx.fillText(zone.name, zx + r + 4, zy - 2);
        ctx.fillStyle = col;
        ctx.font = "8px 'JetBrains Mono',monospace";
        ctx.fillText(String(zone.score), zx + r + 4, zy + 8);
      }
    });
  }, [animFrame, hoveredZone]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width;
    const my = (e.clientY - rect.top) / rect.height;
    setHoveredZone(RISK_ZONES.find((z) => Math.hypot(z.x - mx, z.y - my) < 0.05) || null);
  };

  const sorted = [...RISK_ZONES].sort((a, b) => b.score - a.score);
  const levelCounts = { critical: 0, high: 0, medium: 0, low: 0 };
  RISK_ZONES.forEach((z) => levelCounts[z.risk]++);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-4 gap-3">
        {(Object.entries(levelCounts) as [RiskLevel, number][]).map(([level, count]) => (
          <motion.div
            key={level}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`border rounded-sm p-3 ${BADGE_STYLES[level]}`}
            style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}
          >
            <div className="text-[9px] tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>{level.toUpperCase()}</div>
            <div className="text-xl" style={{ fontFamily: "var(--font-mono)" }}>{count} <span className="text-xs font-normal opacity-70">zones</span></div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_300px] gap-3">
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
            <div className="flex items-center gap-2">
              <Zap size={11} className="text-primary" />
              <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>STGCN RISK MAP — NEXT 72 HOURS</span>
            </div>
            <div className="flex items-center gap-2">
              {(["critical", "high", "medium", "low"] as RiskLevel[]).map((level) => (
                <div key={level} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ background: RISK_COLORS[level] }} />
                  <span className="text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{level.toUpperCase()}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <canvas
              ref={canvasRef}
              width={520}
              height={300}
              className="w-full"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoveredZone(null)}
              style={{ cursor: hoveredZone ? "crosshair" : "default" }}
            />
            {hoveredZone && (
              <div
                className="absolute bg-background border border-primary/40 rounded-sm px-2.5 py-2 pointer-events-none min-w-40"
                style={{ left: `${hoveredZone.x * 100}%`, top: `${hoveredZone.y * 100 - 14}%`, transform: "translate(-50%,-100%)" }}
              >
                <div className={`text-[9px] mb-1 ${BADGE_STYLES[hoveredZone.risk].split(" ")[0]}`} style={{ fontFamily: "var(--font-mono)" }}>{hoveredZone.name.toUpperCase()}</div>
                <div className="text-sm text-foreground" style={{ fontFamily: "var(--font-mono)" }}>Risk: {hoveredZone.score}/10</div>
                <div className="text-[9px] text-muted-foreground mt-0.5">{hoveredZone.crimeTypes}</div>
                <div className={`text-[9px] mt-0.5 ${hoveredZone.delta.startsWith("+") ? "text-red-400" : "text-green-400"}`} style={{ fontFamily: "var(--font-mono)" }}>{hoveredZone.delta}</div>
              </div>
            )}
          </div>
        </div>

        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="px-4 py-2.5 border-b border-border">
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>72H RISK RANKING</span>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: 320 }}>
            {sorted.map((zone, i) => (
              <motion.div
                key={zone.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-2 px-3 py-2 border-b border-border/50 hover:bg-muted/20 transition-colors"
              >
                <span className="text-[9px] text-muted-foreground/50 w-4 shrink-0" style={{ fontFamily: "var(--font-mono)" }}>{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] text-foreground truncate">{zone.name}</span>
                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      <span className={`text-[8px] px-1 border rounded-sm ${BADGE_STYLES[zone.risk]}`} style={{ fontFamily: "var(--font-mono)" }}>
                        {zone.risk.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: RISK_COLORS[zone.risk] }}
                        initial={{ width: 0 }}
                        animate={{ width: `${zone.score * 10}%` }}
                        transition={{ duration: 0.6, delay: i * 0.04 }}
                      />
                    </div>
                    <span className="text-[9px] w-6 shrink-0" style={{ fontFamily: "var(--font-mono)", color: RISK_COLORS[zone.risk] }}>{zone.score}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
