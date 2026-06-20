import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GitMerge, Target, Zap, TrendingDown } from "lucide-react";

interface NetNode {
  id: string;
  label: string;
  type: "boss" | "lieutenant" | "member" | "associate" | "fir" | "location";
  gang: string;
  x: number; y: number; vx: number; vy: number;
  pagerank: number;
  betweenness: number;
  community: number;
}

interface NetEdge { source: string; target: string; weight: number }

const NODES: NetNode[] = [
  { id: "n1", label: "Ravi Kumar", type: "boss", gang: "Alpha", x: 250, y: 180, vx:0, vy:0, pagerank:0.91, betweenness:0.87, community:0 },
  { id: "n2", label: "Suresh D.", type: "lieutenant", gang: "Alpha", x: 180, y: 120, vx:0, vy:0, pagerank:0.74, betweenness:0.62, community:0 },
  { id: "n3", label: "Manoj K.", type: "lieutenant", gang: "Alpha", x: 320, y: 120, vx:0, vy:0, pagerank:0.71, betweenness:0.58, community:0 },
  { id: "n4", label: "Anand R.", type: "member", gang: "Alpha", x: 140, y: 200, vx:0, vy:0, pagerank:0.52, betweenness:0.34, community:0 },
  { id: "n5", label: "Deepak M.", type: "member", gang: "Alpha", x: 190, y: 260, vx:0, vy:0, pagerank:0.48, betweenness:0.29, community:0 },
  { id: "n6", label: "Kiran S.", type: "member", gang: "Alpha", x: 310, y: 240, vx:0, vy:0, pagerank:0.45, betweenness:0.27, community:0 },
  { id: "n7", label: "Sanjay P.", type: "associate", gang: "Alpha", x: 380, y: 180, vx:0, vy:0, pagerank:0.38, betweenness:0.19, community:0 },
  { id: "n8", label: "Prem Naik", type: "boss", gang: "Omega", x: 500, y: 150, vx:0, vy:0, pagerank:0.84, betweenness:0.78, community:1 },
  { id: "n9", label: "Vikram T.", type: "lieutenant", gang: "Omega", x: 460, y: 220, vx:0, vy:0, pagerank:0.67, betweenness:0.55, community:1 },
  { id: "n10", label: "Ganesh B.", type: "member", gang: "Omega", x: 540, y: 220, vx:0, vy:0, pagerank:0.54, betweenness:0.41, community:1 },
  { id: "n11", label: "Raj Kumar", type: "member", gang: "Omega", x: 520, y: 280, vx:0, vy:0, pagerank:0.49, betweenness:0.33, community:1 },
  { id: "n12", label: "Arun V.", type: "boss", gang: "Delta", x: 360, y: 320, vx:0, vy:0, pagerank:0.76, betweenness:0.69, community:2 },
  { id: "n13", label: "FIR-4512", type: "fir", gang: "Alpha", x: 220, y: 310, vx:0, vy:0, pagerank:0.31, betweenness:0.18, community:0 },
  { id: "n14", label: "Whitefield PS", type: "location", gang: "", x: 280, y: 80, vx:0, vy:0, pagerank:0.22, betweenness:0.14, community:-1 },
];

const EDGES: NetEdge[] = [
  { source:"n1",target:"n2",weight:0.9 },{ source:"n1",target:"n3",weight:0.9 },
  { source:"n2",target:"n4",weight:0.7 },{ source:"n2",target:"n5",weight:0.65 },
  { source:"n3",target:"n6",weight:0.7 },{ source:"n3",target:"n7",weight:0.6 },
  { source:"n1",target:"n13",weight:0.8 },{ source:"n2",target:"n13",weight:0.6 },
  { source:"n1",target:"n14",weight:0.5 },{ source:"n3",target:"n14",weight:0.5 },
  { source:"n8",target:"n9",weight:0.85 },{ source:"n8",target:"n10",weight:0.75 },
  { source:"n9",target:"n11",weight:0.65 },{ source:"n8",target:"n12",weight:0.4 },
  { source:"n3",target:"n9",weight:0.35 },{ source:"n12",target:"n5",weight:0.3 },
];

const COMMUNITY_COLORS = ["#ff6b35","#c084fc","#00d4ff","#fbbf24"];
const TYPE_SHAPES: Record<NetNode["type"], { r: number; strokeWidth: number }> = {
  boss: { r: 12, strokeWidth: 2 },
  lieutenant: { r: 9, strokeWidth: 1.5 },
  member: { r: 7, strokeWidth: 1 },
  associate: { r: 5, strokeWidth: 1 },
  fir: { r: 6, strokeWidth: 1 },
  location: { r: 6, strokeWidth: 1 },
};

const GANGS = [
  { id: "Alpha", label: "Vehicle Syndicate Alpha", members: 7, riskScore: 9.4, leader: "Ravi Kumar", leaderPR: 0.91, impactRemoval: 48, color: "#ff6b35" },
  { id: "Omega", label: "Snatching Ring Omega", members: 4, riskScore: 8.2, leader: "Prem Naik", leaderPR: 0.84, impactRemoval: 41, color: "#c084fc" },
  { id: "Delta", label: "Cyber Fraud Delta", members: 3, riskScore: 7.6, leader: "Arun V.", leaderPR: 0.76, impactRemoval: 35, color: "#00d4ff" },
];

export function CriminalNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef(NODES.map(n => ({ ...n })));
  const [hovered, setHovered] = useState<NetNode | null>(null);
  const [selected, setSelected] = useState<NetNode | null>(null);
  const [selectedGang, setSelectedGang] = useState<string | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const run = () => {
      const nodes = nodesRef.current;
      const W = canvas.width, H = canvas.height;

      nodes.forEach(n => {
        n.vx *= 0.88; n.vy *= 0.88;
        nodes.forEach(m => {
          if (n.id === m.id) return;
          const dx = n.x - m.x, dy = n.y - m.y;
          const d = Math.sqrt(dx*dx+dy*dy)||1;
          const repulse = 2200/(d*d);
          n.vx += (dx/d)*repulse*0.01; n.vy += (dy/d)*repulse*0.01;
        });
        n.vx += (W/2 - n.x)*0.0004; n.vy += (H/2 - n.y)*0.0004;
      });

      EDGES.forEach(e => {
        const s = nodes.find(n=>n.id===e.source)!;
        const t = nodes.find(n=>n.id===e.target)!;
        if (!s||!t) return;
        const dx=t.x-s.x, dy=t.y-s.y, d=Math.sqrt(dx*dx+dy*dy)||1;
        const tDist = 80+e.weight*30;
        const stretch=(d-tDist)*0.025;
        s.vx+=(dx/d)*stretch; s.vy+=(dy/d)*stretch;
        t.vx-=(dx/d)*stretch; t.vy-=(dy/d)*stretch;
      });

      nodes.forEach(n => {
        n.x = Math.max(15,Math.min(W-15,n.x+n.vx));
        n.y = Math.max(15,Math.min(H-15,n.y+n.vy));
      });

      ctx.clearRect(0,0,W,H);
      ctx.strokeStyle="rgba(0,180,255,0.04)";
      ctx.lineWidth=0.5;
      for(let x=0;x<W;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
      for(let y=0;y<H;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}

      EDGES.forEach(e => {
        const s=nodes.find(n=>n.id===e.source)!;
        const t=nodes.find(n=>n.id===e.target)!;
        if(!s||!t) return;
        const isHighlighted = selected && (selected.id===s.id||selected.id===t.id);
        const gangMatch = selectedGang && (NODES.find(n=>n.id===s.id)?.gang===selectedGang||NODES.find(n=>n.id===t.id)?.gang===selectedGang);
        ctx.strokeStyle = isHighlighted ? "rgba(0,212,255,0.85)" : gangMatch ? "rgba(255,107,53,0.5)" : `rgba(100,150,200,${e.weight*0.25})`;
        ctx.lineWidth = isHighlighted ? 2 : 0.8;
        ctx.beginPath(); ctx.moveTo(s.x,s.y); ctx.lineTo(t.x,t.y); ctx.stroke();
      });

      nodes.forEach(n => {
        const comm = n.community >= 0 ? n.community : -1;
        const color = comm >= 0 ? COMMUNITY_COLORS[comm % COMMUNITY_COLORS.length] : "#5a7a99";
        const isSelected = selected?.id===n.id;
        const isHovered = hovered?.id===n.id;
        const cfg = TYPE_SHAPES[n.type];

        if(isSelected||isHovered){
          ctx.strokeStyle=color; ctx.lineWidth=1; ctx.globalAlpha=0.25;
          ctx.beginPath(); ctx.arc(n.x,n.y,cfg.r+12,0,Math.PI*2); ctx.stroke();
          ctx.globalAlpha=1;
        }
        ctx.fillStyle=color;
        ctx.globalAlpha=selectedGang&&n.gang!==selectedGang&&n.gang!==''?0.3:isSelected||isHovered?1:0.8;
        ctx.beginPath(); ctx.arc(n.x,n.y,cfg.r,0,Math.PI*2); ctx.fill();
        ctx.strokeStyle=color; ctx.lineWidth=cfg.strokeWidth; ctx.globalAlpha=0.5;
        ctx.stroke(); ctx.globalAlpha=1;

        if(n.type==="boss"||isSelected||isHovered){
          ctx.fillStyle="rgba(208,216,232,0.9)";
          ctx.font=`${isSelected?"500 ":""}8px Inter,sans-serif`;
          ctx.fillText(n.label,n.x+cfg.r+3,n.y+3);
          if(n.type==="boss"){
            ctx.fillStyle=color;
            ctx.font="7px 'JetBrains Mono',monospace";
            ctx.fillText(`PR:${n.pagerank.toFixed(2)}`,n.x+cfg.r+3,n.y+12);
          }
        }
      });

      rafRef.current=requestAnimationFrame(run);
    };
    rafRef.current=requestAnimationFrame(run);
    return ()=>cancelAnimationFrame(rafRef.current);
  },[hovered,selected,selectedGang]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas=canvasRef.current; if(!canvas) return;
    const rect=canvas.getBoundingClientRect();
    const mx=(e.clientX-rect.left)*(canvas.width/rect.width);
    const my=(e.clientY-rect.top)*(canvas.height/rect.height);
    setHovered(nodesRef.current.find(n=>Math.hypot(n.x-mx,n.y-my)<16)||null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas=canvasRef.current; if(!canvas) return;
    const rect=canvas.getBoundingClientRect();
    const mx=(e.clientX-rect.left)*(canvas.width/rect.width);
    const my=(e.clientY-rect.top)*(canvas.height/rect.height);
    const hit=nodesRef.current.find(n=>Math.hypot(n.x-mx,n.y-my)<16)||null;
    setSelected(hit); if(hit) setSelectedGang(null);
  };

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="grid grid-cols-3 gap-3">
        {GANGS.map((gang, i) => (
          <motion.button key={gang.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            onClick={() => { setSelectedGang(selectedGang === gang.id ? null : gang.id); setSelected(null); }}
            className={`border rounded-sm p-3 text-left transition-all ${selectedGang === gang.id ? "ring-1" : ""}`}
            style={{ background: selectedGang === gang.id ? `${gang.color}10` : "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)", borderColor: selectedGang === gang.id ? `${gang.color}50` : "rgba(0,180,255,0.12)" }}>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: gang.color }} />
              <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>COMMUNITY {i}</span>
            </div>
            <div className="text-[10px] text-foreground mb-1">{gang.label}</div>
            <div className="text-lg mb-1" style={{ fontFamily: "var(--font-mono)", color: gang.color }}>Risk: {gang.riskScore}</div>
            <div className="text-[9px] text-muted-foreground">Leader: {gang.leader} · PR {gang.leaderPR}</div>
            <div className="text-[9px] text-muted-foreground">{gang.members} members</div>
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_280px] gap-3">
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
            <div className="flex items-center gap-2">
              <GitMerge size={11} className="text-primary" />
              <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
                CRIMINAL NETWORK GRAPH — NEO4J GDS · LOUVAIN · PAGERANK
              </span>
            </div>
            <div className="flex gap-2">
              {[["boss","Leader"],["lieutenant","Lt."],["member","Member"],["associate","Assoc."]].map(([type,label],i)=>(
                <div key={type} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ background: COMMUNITY_COLORS[0], opacity: 0.7 }} />
                  <span className="text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <canvas ref={canvasRef} width={560} height={320} className="w-full"
              onMouseMove={handleMouseMove} onMouseLeave={() => setHovered(null)} onClick={handleClick}
              style={{ cursor: hovered ? "pointer" : "default" }} />
            {hovered && (
              <div className="absolute bg-background border border-primary/40 rounded-sm px-2.5 py-2 pointer-events-none text-[9px]"
                style={{ left: `${(hovered.x/560)*100}%`, top: `${(hovered.y/320)*100 - 12}%`, transform: "translate(-50%,-100%)", fontFamily: "var(--font-mono)" }}>
                <div className="text-primary">{hovered.label}</div>
                <div className="text-muted-foreground">{hovered.type} · {hovered.gang || "N/A"}</div>
                <div className="text-foreground">PageRank: {hovered.pagerank.toFixed(2)}</div>
                <div className="text-foreground">Betweenness: {hovered.betweenness.toFixed(2)}</div>
              </div>
            )}
          </div>
        </div>

        {/* Network Risk Propagation */}
        <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border">
            <Zap size={11} className="text-accent" />
            <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>NETWORK RISK PROPAGATION</span>
          </div>
          <div className="p-4 flex flex-col gap-4">
            {GANGS.map((gang) => (
              <div key={gang.id} className="border border-border/50 rounded-sm p-3"
                style={{ background: `${gang.color}08` }}>
                <div className="text-[9px] tracking-widest mb-0.5" style={{ fontFamily: "var(--font-mono)", color: gang.color }}>{gang.id} GANG</div>
                <div className="text-[10px] text-foreground">{gang.label}</div>
                <div className="my-2">
                  <div className="text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>LEADER RISK SCORE</div>
                  <div className="text-xl" style={{ fontFamily: "var(--font-mono)", color: gang.color }}>{gang.riskScore * 10}%</div>
                </div>
                <div className="p-2 bg-muted/20 rounded-sm border border-border/50">
                  <div className="flex items-center gap-1.5 mb-1">
                    <TrendingDown size={9} className="text-green-400" />
                    <span className="text-[8px] text-green-400 tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>IF LEADER REMOVED</span>
                  </div>
                  <div className="text-base text-green-400" style={{ fontFamily: "var(--font-mono)" }}>{gang.impactRemoval}% reduction</div>
                  <div className="text-[9px] text-muted-foreground">estimated criminal activity</div>
                </div>
                <div className="mt-2">
                  <div className="text-[8px] text-muted-foreground mb-1" style={{ fontFamily: "var(--font-mono)" }}>TOP ASSOCIATES</div>
                  {EDGES.filter(e => {
                    const src = NODES.find(n=>n.id===e.source);
                    const tgt = NODES.find(n=>n.id===e.target);
                    return (src?.type==="boss"&&src.gang===gang.id)||(tgt?.type==="boss"&&tgt.gang===gang.id);
                  }).slice(0,3).map(e => {
                    const other = NODES.find(n=>n.id===e.source)?.type==="boss" ? NODES.find(n=>n.id===e.target) : NODES.find(n=>n.id===e.source);
                    return other ? (
                      <div key={other.id} className="text-[9px] text-muted-foreground py-0.5 border-b border-border/30 last:border-0">{other.label}</div>
                    ) : null;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Influence Rankings */}
      <div className="border border-border rounded-sm overflow-hidden" style={{ background: "rgba(13,21,32,0.85)", backdropFilter: "blur(8px)" }}>
        <div className="px-4 py-2.5 border-b border-border">
          <span className="text-[9px] text-muted-foreground tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>NETWORK INFLUENCE RANKING — PAGERANK + BETWEENNESS CENTRALITY</span>
        </div>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              {["#","NAME","GANG","TYPE","PAGERANK","BETWEENNESS","COMMUNITY"].map(h=>(
                <th key={h} className="text-left px-3 py-1.5 text-[8px] text-muted-foreground" style={{ fontFamily: "var(--font-mono)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...NODES].filter(n=>n.community>=0).sort((a,b)=>b.pagerank-a.pagerank).slice(0,8).map((n,i)=>{
              const color = COMMUNITY_COLORS[n.community % COMMUNITY_COLORS.length];
              return (
                <motion.tr key={n.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i*0.04 }}
                  onClick={()=>setSelected(n)}
                  className="border-b border-border/50 hover:bg-muted/20 transition-colors cursor-pointer">
                  <td className="px-3 py-1.5 text-muted-foreground/60" style={{ fontFamily: "var(--font-mono)" }}>{i+1}</td>
                  <td className="px-3 py-1.5 text-foreground">{n.label}</td>
                  <td className="px-3 py-1.5"><span className="text-[9px]" style={{ color, fontFamily: "var(--font-mono)" }}>{n.gang}</span></td>
                  <td className="px-3 py-1.5 text-muted-foreground capitalize">{n.type}</td>
                  <td className="px-3 py-1.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-14 h-1 bg-muted rounded-full"><div className="h-full rounded-full" style={{ width:`${n.pagerank*100}%`, background: color }} /></div>
                      <span className="text-[9px]" style={{ fontFamily:"var(--font-mono)", color }}>{n.pagerank.toFixed(2)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-1.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-14 h-1 bg-muted rounded-full"><div className="h-full rounded-full" style={{ width:`${n.betweenness*100}%`, background:"#00d4ff" }} /></div>
                      <span className="text-[9px] text-primary" style={{ fontFamily:"var(--font-mono)" }}>{n.betweenness.toFixed(2)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-1.5">
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full" style={{ background:color }} /><span className="text-[9px] text-muted-foreground" style={{ fontFamily:"var(--font-mono)" }}>C{n.community}</span></div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
