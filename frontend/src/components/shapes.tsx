/** Piezas de dibujo compartidas por los sobres, los papeles y el árbol. */

export function starPath(cx: number, cy: number, r: number): string {
  const points = Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 ? r * 0.45 : r;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    return `${(cx + radius * Math.cos(angle)).toFixed(1)} ${(cy + radius * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

/** Copo de nieve de seis puntas, para trazar con `stroke`. */
export function flakePath(cx: number, cy: number, r: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const at = (radius: number, turn = 0) =>
      `${(cx + radius * Math.cos(angle + turn)).toFixed(1)} ${(cy + radius * Math.sin(angle + turn)).toFixed(1)}`;
    return `M${cx} ${cy}L${at(r)}M${at(r * 0.86, 0.34)}L${at(r * 0.55)}L${at(r * 0.86, -0.34)}`;
  }).join("");
}

const NEEDLES = Array.from({ length: 9 }, (_, i) => {
  const x = 14 + i * 11;
  const y = 18 + i * 2.6;
  const length = 17 - i;
  return `M${x} ${y}l${length * 0.75}-${length}M${x} ${y}l${length * 0.5} ${length}`;
}).join("");

/** Rama de pino con bayas, en un espacio de 130 × 70. */
export function Sprig({ color = "#3d6a4c", berries = "#a8322d" }: { color?: string; berries?: string }) {
  return (
    <>
      <path d={`M4 15Q60 24 118 46${NEEDLES}`} stroke={color} strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <g fill={berries}>
        <circle cx="16" cy="20" r="6" />
        <circle cx="28" cy="15" r="5" />
        <circle cx="26" cy="27" r="5" />
      </g>
    </>
  );
}

/** Moño, en un espacio de 96 × 64. */
export function Bow({ color, shade, knot }: { color: string; shade: string; knot: string }) {
  return (
    <>
      <path d="M46 32L26 62l12-3 6 5 8-30zM50 32l20 30-12-3-6 5-8-30z" fill={shade} />
      <path d="M48 30C34 4 8 0 5 14s18 24 43 18zM48 30C62 4 88 0 91 14S73 38 48 32z" fill={color} />
      <path d="M42 27C32 13 18 10 16 16s10 12 26 13zM54 27c10-14 24-17 26-11S70 28 54 29z" fill={shade} />
      <rect x="39" y="21" width="18" height="18" rx="6" fill={knot} />
    </>
  );
}

export const WAX =
  "M33 3c8-1 10 5 16 8s11 6 11 13-1 9-1 15-4 12-11 14-9 8-17 7-10-5-16-8S4 44 4 36s2-9 3-16S14 9 20 8s7-4 13-5z";
