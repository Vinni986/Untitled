import { useRef, useEffect, useState } from "react";

interface Node {
  id: string;
  label: string;
  type: "suspect" | "victim" | "location" | "vehicle" | "fir";
  x: number;
  y: number;
  vx: number;
  vy: number;
  rank: number;
}

interface Edge {
  source: string;
  target: string;
  label: string;
  weight: number;
}

const NODES: Node[] = [
  { id: "n1", label: "Ravi Kumar", type: "suspect", x: 240, y: 160, vx: 0, vy: 0, rank: 0.91 },
  { id: "n2", label: "FIR-2024-4512", type: "fir", x: 340, y: 100, vx: 0, vy: 0, rank: 0.72 },
  { id: "n3", label: "Suresh D.", type: "suspect", x: 160, y: 260, vx: 0, vy: 0, rank: 0.68 },
  { id: "n4", label: "Anand R.", type: "suspect", x: 320, y: 240, vx: 0, vy: 0, rank: 0.55 },
  { id: "n5", label: "Whitefield PS", type: "location", x: 420, y: 180, vx: 0, vy: 0, rank: 0.48 },
  { id: "n6", label: "KA-05-MN-4421", type: "vehicle", x: 140, y: 150, vx: 0, vy: 0, rank: 0.42 },
  { id: "n7", label: "Victim: Priya S.", type: "victim", x: 260, y: 300, vx: 0, vy: 0, rank: 0.31 },
  { id: "n8", label: "FIR-2024-3891", type: "fir", x: 80, y: 200, vx: 0, vy: 0, rank: 0.38 },
  { id: "n9", label: "Manoj K.", type: "suspect", x: 380, y: 300, vx: 0, vy: 0, rank: 0.44 },
  { id: "n10", label: "BTM PS", type: "location", x: 200, y: 360, vx: 0, vy: 0, rank: 0.29 },
];

const EDGES: Edge[] = [
  { source: "n1", target: "n2", label: "accused", weight: 1.0 },
  { source: "n1", target: "n3", label: "associate", weight: 0.85 },
  { source: "n1", target: "n6", label: "owns", weight: 0.9 },
  { source: "n1", target: "n5", label: "arrested_at", weight: 0.7 },
  { source: "n2", target: "n5", label: "filed_at", weight: 0.6 },
  { source: "n3", target: "n8", label: "accused", weight: 0.75 },
  { source: "n3", target: "n7", label: "victim", weight: 0.8 },
  { source: "n4", target: "n2", label: "witness", weight: 0.5 },
  { source: "n4", target: "n9", label: "associate", weight: 0.65 },
  { source: "n9", target: "n7", label: "co-accused", weight: 0.6 },
  { source: "n9", target: "n10", label: "location", weight: 0.45 },
  { source: "n6", target: "n8", label: "spotted_near", weight: 0.5 },
];

const NODE_COLORS: Record<Node["type"], string> = {
  suspect: "#ff6b35",
  victim: "#ff3b3b",
  location: "#00d4ff",
  vehicle: "#ffcc00",
  fir: "#00ff88",
};

export function NetworkGraph() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef(NODES.map((n) => ({ ...n })));
  const [hoveredNode, setHoveredNode] = useState<Node | null>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const simulate = () => {
      const nodes = nodesRef.current;
      const W = canvas.width, H = canvas.height;

      // Force-directed simulation
      nodes.forEach((n) => {
        n.vx *= 0.88;
        n.vy *= 0.88;
        nodes.forEach((m) => {
          if (n.id === m.id) return;
          const dx = n.x - m.x, dy = n.y - m.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 1800 / (dist * dist);
          n.vx += (dx / dist) * force * 0.01;
          n.vy += (dy / dist) * force * 0.01;
        });
        // center attraction
        n.vx += (W / 2 - n.x) * 0.0005;
        n.vy += (H / 2 - n.y) * 0.0005;
      });

      EDGES.forEach((e) => {
        const src = nodes.find((n) => n.id === e.source)!;
        const tgt = nodes.find((n) => n.id === e.target)!;
        if (!src || !tgt) return;
        const dx = tgt.x - src.x, dy = tgt.y - src.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const targetDist = 90 + e.weight * 20;
        const stretch = (dist - targetDist) * 0.03;
        src.vx += (dx / dist) * stretch;
        src.vy += (dy / dist) * stretch;
        tgt.vx -= (dx / dist) * stretch;
        tgt.vy -= (dy / dist) * stretch;
      });

      nodes.forEach((n) => {
        n.x = Math.max(20, Math.min(W - 20, n.x + n.vx));
        n.y = Math.max(20, Math.min(H - 20, n.y + n.vy));
      });

      ctx.clearRect(0, 0, W, H);

      // BG grid
      ctx.strokeStyle = "rgba(0, 180, 255, 0.05)";
      ctx.lineWidth = 0.5;
      for (let x = 0; x < W; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      // Edges
      EDGES.forEach((e) => {
        const src = nodes.find((n) => n.id === e.source)!;
        const tgt = nodes.find((n) => n.id === e.target)!;
        if (!src || !tgt) return;
        const isHighlighted = selectedNode && (selectedNode.id === src.id || selectedNode.id === tgt.id);
        ctx.strokeStyle = isHighlighted ? "rgba(0, 212, 255, 0.7)" : `rgba(100, 150, 200, ${e.weight * 0.3})`;
        ctx.lineWidth = isHighlighted ? 1.5 : 0.8;
        ctx.beginPath(); ctx.moveTo(src.x, src.y); ctx.lineTo(tgt.x, tgt.y); ctx.stroke();

        // Edge label
        if (isHighlighted) {
          const mx = (src.x + tgt.x) / 2, my = (src.y + tgt.y) / 2;
          ctx.fillStyle = "rgba(100, 180, 255, 0.8)";
          ctx.font = "8px 'JetBrains Mono', monospace";
          ctx.fillText(e.label, mx + 3, my - 3);
        }
      });

      // Nodes
      nodes.forEach((n) => {
        const color = NODE_COLORS[n.type];
        const isSelected = selectedNode?.id === n.id;
        const isHovered = hoveredNode?.id === n.id;
        const r = 5 + n.rank * 9;

        if (isSelected || isHovered) {
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.globalAlpha = 0.3;
          ctx.beginPath(); ctx.arc(n.x, n.y, r + 8, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1;
        }

        ctx.fillStyle = color;
        ctx.globalAlpha = isSelected || isHovered ? 1 : 0.8;
        ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = "rgba(210, 225, 245, 0.9)";
        ctx.font = "8px 'Inter', sans-serif";
        ctx.fillText(n.label, n.x + r + 3, n.y + 3);
      });

      rafRef.current = requestAnimationFrame(simulate);
    };

    rafRef.current = requestAnimationFrame(simulate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [hoveredNode, selectedNode]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    const hit = nodesRef.current.find((n) => Math.hypot(n.x - mx, n.y - my) < 14);
    setHoveredNode(hit || null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    const hit = nodesRef.current.find((n) => Math.hypot(n.x - mx, n.y - my) < 14);
    setSelectedNode(hit || null);
  };

  const nodeTypes: { type: Node["type"]; label: string }[] = [
    { type: "suspect", label: "Suspect" },
    { type: "victim", label: "Victim" },
    { type: "fir", label: "FIR" },
    { type: "location", label: "Location" },
    { type: "vehicle", label: "Vehicle" },
  ];

  return (
    <div className="flex flex-col h-full bg-card border border-border rounded-sm overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border shrink-0">
        <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
          NEO4J KNOWLEDGE GRAPH — FIR-2024-4512
        </span>
        <div className="flex items-center gap-2">
          {nodeTypes.map(({ type, label }) => (
            <div key={type} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full" style={{ background: NODE_COLORS[type] }} />
              <span className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex-1 relative min-h-0">
        <canvas
          ref={canvasRef}
          width={480}
          height={280}
          className="w-full h-full"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredNode(null)}
          onClick={handleClick}
          style={{ cursor: hoveredNode ? "pointer" : "default" }}
        />
        {selectedNode && (
          <div className="absolute top-2 right-2 bg-background border border-primary/30 rounded-sm p-2 min-w-36">
            <div className="text-[9px] text-primary tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>
              {selectedNode.type.toUpperCase()}
            </div>
            <div className="text-xs text-foreground">{selectedNode.label}</div>
            <div className="text-[9px] text-muted-foreground mt-1" style={{ fontFamily: "var(--font-mono)" }}>
              PageRank: {selectedNode.rank.toFixed(2)}
            </div>
            <div className="text-[9px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>
              Links: {EDGES.filter((e) => e.source === selectedNode.id || e.target === selectedNode.id).length}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
