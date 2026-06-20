import { useRef, useEffect, useState } from "react";
import { motion } from "motion/react";
import { Layers, Thermometer, ArrowUp, ArrowDown, Minus } from "lucide-react";

const ZONES_GEO = [
  { name: "Whitefield", x: 0.72, y: 0.38, count: 312, delta: 18, rank: 1, ci: 8.7 },
  { name: "Koramangala", x: 0.52, y: 0.60, count: 287, delta: 5, rank: 2, ci: 7.9 },
  { name: "Hebbal", x: 0.44, y: 0.22, count: 241, delta: -3, rank: 3, ci: 6.8 },
  { name: "Marathahalli", x: 0.67, y: 0.48, count: 228, delta: 12, rank: 4, ci: 6.4 },
  { name: "BTM Layout", x: 0.48, y: 0.68, count: 195, delta: -7, rank: 5, ci: 5.5 },
  { name: "Indiranagar", x: 0.55, y: 0.44, count: 183, delta: 2, rank: 6, ci: 5.2 },
  { name: "Jayanagar", x: 0.45, y: 0.63, count: 161, delta: -4, rank: 7, ci: 4.5 },
  { name: "Rajajinagar", x: 0.36, y: 0.38, count: 147, delta: 8, rank: 8, ci: 4.1 },
  { name: "Yelahanka", x: 0.41, y: 0.18, count: 128, delta: -2, rank: 9, ci: 3.6 },
  { name: "Electronic City", x: 0.54, y: 0.82, count: 115, delta: 15, rank: 10, ci: 3.2 },
];

const LAYERS_CONFIG = [
  { id: "kde", label: "KDE DENSITY" },
  { id: "fir", label: "FIR CLUSTERS" },
  { id: "predict", label: "PREDICTED" },
];

export function GeographicIntelligence() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredZone, setHoveredZone] = useState<(typeof ZONES_GEO)[0] | null>(null);
  const [activeLayers, setActiveLayers] = useState<Set<string>>(new Set(["kde", "fir"]));
  const [intensity, setIntensity] = useState(75);
  const [animFrame, setAnimFrame] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setAnimFrame((f) => f + 1), 50);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // BG grid
    ctx.strokeStyle = "rgba(0,180,255,0.05)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Ring overlays
    const cx = 0.5 * W, cy = 0.5 * H;
    [55, 105, 155, 205].forEach((r) => {
      ctx.strokeStyle = "rgba(0,180,255,0.08)";
      ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    });

    // KDE heat blobs
    if (activeLayers.has("kde")) {
      ZONES_GEO.forEach((zone) => {
        const zx = zone.x * W, zy = zone.y * H;
        const norm = zone.count / 312;
        const r = 30 + norm * 50 * (intensity / 100);
        const alpha = norm * 0.65 * (intensity / 100);
        const grad = ctx.createRadialGradient(zx, zy, 0, zx, zy, r);
        const red = Math.floor(255 * norm);
        const grn = Math.floor(40 * (1 - norm));
        grad.addColorStop(0, `rgba(${red},${grn},0,${alpha})`);
        grad.addColorStop(0.5, `rgba(${red},${grn},0,${alpha * 0.45})`);
        grad.addColorStop(1, `rgba(${red},${grn},0,0)`);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(zx, zy, r, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Predicted overlay
    if (activeLayers.has("predict")) {
      const t = animFrame / 60;
      ZONES_GEO.slice(0, 4).forEach((zone, i) => {
        const zx = zone.x * W, zy = zone.y * H;
        const pulse = ((t * 0.4 + i * 0.25) % 1);
        ctx.strokeStyle = `rgba(192,132,252,${0.7 - pulse * 0.7})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(zx, zy, 15 + pulse * 50, 0, Math.PI * 2); ctx.stroke();
      });
    }

    // FIR cluster dots
    if (activeLayers.has("fir")) {
      ZONES_GEO.forEach((zone) => {
        const zx = zone.x * W, zy = zone.y * H;
        const isHovered = hoveredZone?.name === zone.name;
        const r = 4 + (zone.count / 312) * 7;
        ctx.fillStyle = isHovered ? "#ffffff" : "#00d4ff";
        ctx.globalAlpha = isHovered ? 1 : 0.85;
        ctx.beginPath(); ctx.arc(zx, zy, r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        if (isHovered || zone.rank <= 3) {
          ctx.fillStyle = "rgba(208,216,232,0.95)";
          ctx.font = "500 9px Inter,sans-serif";
          ctx.fillText(zone.name, zx + r + 4, zy - 3);
          ctx.fillStyle = "#00d4ff";
          ctx.font = "8px 'JetBrains Mono',monospace";
          ctx.fillText(String(zone.count), zx + r + 4, zy + 7);
        }
      });
    }
  }, [animFrame, activeLayers, intensity, hoveredZone]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width;
    const my = (e.clientY - rect.top) / rect.height;
    setHoveredZone(ZONES_GEO.find((z) => Math.hypot(z.x - mx, z.y - my) < 0.045) || null);
  };

  const toggleLayer = (id: string) => {
    setActiveLayers((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="grid grid-cols-[1fr_280px] gap-3">
      <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
          <div className="flex items-center gap-2">
            <Layers size={11} className="text-primary" />
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>GEOGRAPHIC INTELLIGENCE — BENGALURU</span>
          </div>
          <div className="flex items-center gap-3">
            {LAYERS_CONFIG.map((l) => (
              <button
                key={l.id}
                onClick={() => toggleLayer(l.id)}
                className={`text-[9px] px-1.5 py-0.5 border rounded-sm transition-colors ${
                  activeLayers.has(l.id) ? "border-primary/50 bg-primary/10 text-primary" : "border-border text-muted-foreground"
                }`}
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {l.label}
              </button>
            ))}
            <div className="flex items-center gap-1.5">
              <Thermometer size={10} className="text-muted-foreground" />
              <input
                type="range" min={20} max={100} value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-20 h-1 accent-cyan-400 cursor-pointer"
              />
              <span className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{intensity}%</span>
            </div>
          </div>
        </div>
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={540}
            height={340}
            className="w-full"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoveredZone(null)}
            style={{ cursor: hoveredZone ? "crosshair" : "default" }}
          />
          {hoveredZone && (
            <div
              className="absolute bg-background border border-primary/40 rounded-sm px-2.5 py-2 pointer-events-none min-w-36"
              style={{ left: `${hoveredZone.x * 100}%`, top: `${hoveredZone.y * 100 - 14}%`, transform: "translate(-50%,-100%)" }}
            >
              <div className="text-[9px] text-primary" style={{ fontFamily: "var(--font-mono)" }}>{hoveredZone.name.toUpperCase()}</div>
              <div className="text-sm text-foreground mt-0.5" style={{ fontFamily: "var(--font-mono)" }}>{hoveredZone.count} incidents</div>
              <div className="text-[9px] text-muted-foreground">CI: {hoveredZone.ci} · Rank #{hoveredZone.rank}</div>
              <div className={`text-[9px] mt-0.5 ${hoveredZone.delta > 0 ? "text-red-400" : "text-green-400"}`} style={{ fontFamily: "var(--font-mono)" }}>
                {hoveredZone.delta > 0 ? "+" : ""}{hoveredZone.delta}% 30d trend
              </div>
            </div>
          )}
          <div className="absolute bottom-2 left-3 flex gap-2">
            {[["#ff3b3b","Critical"],["#ff6b35","High"],["#fbbf24","Medium"],["#00d4ff","Low"]].map(([c,l]) => (
              <div key={l} className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full opacity-70" style={{ background: c }} />
                <span className="text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
        <div className="px-4 py-2.5 border-b border-border">
          <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>ZONE RANKING TABLE</span>
        </div>
        <div className="overflow-y-auto" style={{ maxHeight: 380 }}>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["#", "ZONE", "FIRs", "CI", "Δ30D"].map((h) => (
                  <th key={h} className="text-left px-3 py-1.5 text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ZONES_GEO.map((zone, i) => (
                <motion.tr
                  key={zone.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className={`border-b border-border/50 hover:bg-muted/20 transition-colors cursor-pointer ${hoveredZone?.name === zone.name ? "bg-primary/5" : ""}`}
                  onMouseEnter={() => setHoveredZone(zone)}
                  onMouseLeave={() => setHoveredZone(null)}
                >
                  <td className="px-3 py-1.5 text-muted-foreground/60" style={{ fontFamily: "var(--font-mono)" }}>{zone.rank}</td>
                  <td className="px-3 py-1.5 text-foreground">{zone.name}</td>
                  <td className="px-3 py-1.5 text-primary" style={{ fontFamily: "var(--font-mono)" }}>{zone.count}</td>
                  <td className="px-3 py-1.5 text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{zone.ci}</td>
                  <td className="px-3 py-1.5">
                    <div className={`flex items-center gap-0.5 text-[9px] ${zone.delta > 0 ? "text-red-400" : zone.delta < 0 ? "text-green-400" : "text-muted-foreground"}`} style={{ fontFamily: "var(--font-mono)" }}>
                      {zone.delta > 0 ? <ArrowUp size={9} /> : zone.delta < 0 ? <ArrowDown size={9} /> : <Minus size={9} />}
                      {Math.abs(zone.delta)}%
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 border-t border-border">
          <div className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
            CI = Crime Concentration Index. Values &gt;6 indicate elevated risk zones.
          </div>
        </div>
      </div>
    </div>
  );
}
