import { useRef, useEffect, useState } from "react";
import { ZoomIn, ZoomOut, Layers, RefreshCw } from "lucide-react";

const ZONES = [
  { name: "Whitefield", x: 0.72, y: 0.38, intensity: 0.95, count: 312 },
  { name: "Koramangala", x: 0.52, y: 0.60, intensity: 0.88, count: 287 },
  { name: "Hebbal", x: 0.44, y: 0.22, intensity: 0.75, count: 241 },
  { name: "Marathahalli", x: 0.67, y: 0.48, intensity: 0.72, count: 228 },
  { name: "BTM Layout", x: 0.48, y: 0.68, intensity: 0.64, count: 195 },
  { name: "Indiranagar", x: 0.55, y: 0.44, intensity: 0.60, count: 183 },
  { name: "Jayanagar", x: 0.45, y: 0.63, intensity: 0.52, count: 161 },
  { name: "Rajajinagar", x: 0.36, y: 0.38, intensity: 0.48, count: 147 },
  { name: "Yelahanka", x: 0.41, y: 0.18, intensity: 0.42, count: 128 },
  { name: "Electronic City", x: 0.54, y: 0.82, intensity: 0.38, count: 115 },
  { name: "Malleswaram", x: 0.40, y: 0.40, intensity: 0.32, count: 98 },
  { name: "Banashankari", x: 0.42, y: 0.72, intensity: 0.28, count: 87 },
];

const ROADS = [
  [[0.3, 0.5], [0.7, 0.5]],
  [[0.5, 0.15], [0.5, 0.85]],
  [[0.3, 0.3], [0.7, 0.7]],
  [[0.7, 0.3], [0.3, 0.7]],
  [[0.35, 0.5], [0.55, 0.25]],
  [[0.65, 0.5], [0.55, 0.75]],
];

type Layer = "heatmap" | "zones" | "predict";

export function CrimeHeatmap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredZone, setHoveredZone] = useState<(typeof ZONES)[0] | null>(null);
  const [activeLayer, setActiveLayer] = useState<Layer>("heatmap");
  const [zoom, setZoom] = useState(1);
  const [animFrame, setAnimFrame] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setAnimFrame((f) => f + 1), 60);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    // Background grid
    ctx.strokeStyle = "rgba(0, 180, 255, 0.06)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 24) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 24) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Road network
    ROADS.forEach(([[x1, y1], [x2, y2]]) => {
      ctx.strokeStyle = "rgba(100, 150, 200, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x1 * W, y1 * H);
      ctx.lineTo(x2 * W, y2 * H);
      ctx.stroke();
    });

    if (activeLayer === "heatmap" || activeLayer === "zones") {
      ZONES.forEach((zone) => {
        const cx = zone.x * W;
        const cy = zone.y * H;
        const r = 28 + zone.intensity * 38;

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        const alpha = zone.intensity * 0.7;
        const r1 = Math.floor(255 * zone.intensity);
        const g1 = Math.floor(50 * (1 - zone.intensity));
        grad.addColorStop(0, `rgba(${r1}, ${g1}, 0, ${alpha})`);
        grad.addColorStop(0.5, `rgba(${r1}, ${g1}, 0, ${alpha * 0.5})`);
        grad.addColorStop(1, `rgba(${r1}, ${g1}, 0, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (activeLayer === "predict") {
      const t = animFrame / 60;
      ZONES.slice(0, 4).forEach((zone, i) => {
        const cx = zone.x * W + Math.sin(t + i) * 3;
        const cy = zone.y * H + Math.cos(t + i) * 3;
        const r = 35 + zone.intensity * 30 + Math.sin(t * 2 + i) * 5;

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        grad.addColorStop(0, `rgba(192, 132, 252, 0.6)`);
        grad.addColorStop(0.6, `rgba(192, 132, 252, 0.2)`);
        grad.addColorStop(1, `rgba(192, 132, 252, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

        // Pulse ring
        const pulse = ((animFrame * 0.02 + i * 0.33) % 1);
        ctx.strokeStyle = `rgba(192, 132, 252, ${0.6 - pulse * 0.6})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r * pulse, 0, Math.PI * 2);
        ctx.stroke();
      });
    }

    // Zone markers
    ZONES.forEach((zone) => {
      const cx = zone.x * W;
      const cy = zone.y * H;
      const isHovered = hoveredZone?.name === zone.name;

      ctx.fillStyle = isHovered ? "#00d4ff" : "rgba(0, 180, 255, 0.8)";
      ctx.beginPath(); ctx.arc(cx, cy, isHovered ? 4.5 : 3, 0, Math.PI * 2); ctx.fill();

      if (isHovered || zone.intensity > 0.7) {
        ctx.fillStyle = isHovered ? "#ffffff" : "rgba(200, 220, 255, 0.9)";
        ctx.font = `${isHovered ? "500 " : ""}9px 'JetBrains Mono', monospace`;
        ctx.fillText(zone.name.toUpperCase(), cx + 6, cy - 4);
        ctx.fillStyle = isHovered ? "#00d4ff" : "rgba(100, 180, 255, 0.7)";
        ctx.fillText(String(zone.count), cx + 6, cy + 6);
      }
    });

    // Center ring (city center)
    const cx2 = 0.5 * W, cy2 = 0.5 * H;
    ctx.strokeStyle = "rgba(0, 180, 255, 0.15)";
    ctx.lineWidth = 0.5;
    [60, 110, 165].forEach((r) => {
      ctx.beginPath(); ctx.arc(cx2, cy2, r * zoom, 0, Math.PI * 2); ctx.stroke();
    });

  }, [animFrame, activeLayer, hoveredZone, zoom]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width;
    const my = (e.clientY - rect.top) / rect.height;
    const hit = ZONES.find((z) => Math.hypot(z.x - mx, z.y - my) < 0.045);
    setHoveredZone(hit || null);
  };

  const layers: { id: Layer; label: string }[] = [
    { id: "heatmap", label: "KDE HEAT" },
    { id: "zones", label: "ZONES" },
    { id: "predict", label: "STGCN PRED" },
  ];

  return (
    <div className="flex flex-col h-full bg-card border border-border rounded-sm overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border shrink-0">
        <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
          CRIME DENSITY MAP — BENGALURU CITY
        </span>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5">
            {layers.map((l) => (
              <button
                key={l.id}
                onClick={() => setActiveLayer(l.id)}
                className={`text-[9px] px-1.5 py-0.5 rounded-sm transition-colors ${
                  activeLayer === l.id ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {l.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setZoom((z) => Math.min(z + 0.2, 2))} className="text-muted-foreground hover:text-foreground transition-colors"><ZoomIn size={11} /></button>
            <button onClick={() => setZoom((z) => Math.max(z - 0.2, 0.5))} className="text-muted-foreground hover:text-foreground transition-colors"><ZoomOut size={11} /></button>
          </div>
        </div>
      </div>

      <div className="relative flex-1 min-h-0">
        <canvas
          ref={canvasRef}
          width={480}
          height={320}
          className="w-full h-full"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredZone(null)}
          style={{ cursor: hoveredZone ? "crosshair" : "default" }}
        />

        {hoveredZone && (
          <div
            className="absolute bg-background border border-primary/40 rounded-sm px-2 py-1.5 pointer-events-none"
            style={{
              left: `${hoveredZone.x * 100}%`,
              top: `${hoveredZone.y * 100 - 12}%`,
              transform: "translate(-50%, -100%)",
            }}
          >
            <div className="text-[9px] text-primary tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>{hoveredZone.name.toUpperCase()}</div>
            <div className="text-xs text-foreground mt-0.5" style={{ fontFamily: "var(--font-mono)" }}>{hoveredZone.count} incidents</div>
            <div className="text-[9px] text-muted-foreground">30-day window</div>
          </div>
        )}

        <div className="absolute bottom-2 left-2 flex items-center gap-2">
          {[
            { color: "bg-red-500", label: "Critical" },
            { color: "bg-orange-500", label: "High" },
            { color: "bg-yellow-500", label: "Medium" },
            { color: "bg-green-500", label: "Low" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${item.color} opacity-70`} />
              <span className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
