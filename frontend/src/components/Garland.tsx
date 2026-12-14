import type { CSSProperties } from "react";

const SWAGS = 3;
const TOP = 8;
const DEPTH = 52;
const COLORS = ["#d9483f", "#f0c765", "#fff3d6", "#6fb08a"];

const wire = Array.from({ length: SWAGS }, (_, i) => {
  const width = 100 / SWAGS;
  return `M${i * width} ${TOP} Q${(i + 0.5) * width} ${TOP + DEPTH * 2} ${(i + 1) * width} ${TOP}`;
}).join(" ");

/** Cada integrante que ya escribió enciende una luz. Siempre queda alguna esperando. */
export function Garland({ lit }: { lit: number }) {
  const total = Math.min(Math.max(12, lit + 3), 27);
  return (
    <div className="garland" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={wire} />
      </svg>
      {Array.from({ length: total }, (_, i) => {
        const x = ((i + 0.5) / total) * 100;
        const u = (x % (100 / SWAGS)) / (100 / SWAGS);
        const y = TOP + 4 * u * (1 - u) * DEPTH;
        const style = { left: `${x}%`, top: `${y}%`, "--bulb": COLORS[i % COLORS.length], "--i": i };
        return <span key={i} className="bulb" data-lit={i < lit || undefined} style={style as CSSProperties} />;
      })}
    </div>
  );
}
