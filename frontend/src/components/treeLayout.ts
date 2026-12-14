/**
 * El árbol se arma por pisos de ramas. Cada piso tiene lugares donde colgar;
 * un lugar sin carta muestra un adorno. Con más cartas el árbol crece hacia
 * abajo, en vez de encoger los sobres.
 */
export interface Place {
  tier: number;
  column: number;
}

const SHAPES = [
  { from: 900, top: [1, 2, 3, 4], rest: [5, 4] },
  { from: 560, top: [1, 2, 3, 4], rest: [3, 4] },
  { from: 0, top: [1, 2, 2, 3], rest: [2, 3] },
];

/** Cuántos sobres caben en cada piso para mostrar `needed` lugares. */
export function tierSizes(width: number, needed: number): number[] {
  const shape = SHAPES.find(({ from }) => width >= from)!;
  const sizes = [...shape.top];
  let total = sizes.reduce((sum, size) => sum + size, 0);
  for (let i = 0; total < needed; i++) {
    const size = shape.rest[i % shape.rest.length];
    sizes.push(size);
    total += size;
  }
  return sizes;
}

/**
 * Orden en que se ocupan los lugares. En la copa, cada carta va al lugar más
 * alejado de las anteriores, para que con pocas el árbol se vea equilibrado.
 */
export function placeOrder(sizes: number[]): Place[] {
  const at = ({ tier, column }: Place) => ({ x: ((column + 0.5) / sizes[tier] - 0.5) * (tier + 2), y: tier * 1.15 });
  const places = sizes.map((size, tier) => Array.from({ length: size }, (_, column) => ({ tier, column })));
  const pending = places.slice(0, 4).flat();
  const order = pending.splice(1, 1);

  while (pending.length) {
    let best = 0;
    let bestDistance = -1;
    pending.forEach((candidate, index) => {
      const a = at(candidate);
      const distance = Math.min(...order.map(at).map((b) => Math.hypot(a.x - b.x, a.y - b.y)));
      if (distance > bestDistance + 0.001) [best, bestDistance] = [index, distance];
    });
    order.push(...pending.splice(best, 1));
  }

  const fromCenter = (place: Place) => Math.abs(place.column - (sizes[place.tier] - 1) / 2);
  for (const tier of places.slice(4)) order.push(...tier.sort((a, b) => fromCenter(a) - fromCenter(b)));
  return order;
}

/** Contorno de un piso de ramas: copa estrecha, bordes caídos y puntas irregulares. */
export function boughPath(width: number, height: number, top: number, inset: number, drop: number): string {
  const left = width * inset;
  const right = width - left;
  const middle = width / 2;
  const tips = Math.max(5, Math.round((right - left) / 44));
  const step = (right - left) / tips;
  const base = (x: number) => height * drop + Math.sin(((x - left) / (right - left)) * Math.PI) * height * 0.09;

  let path = `M${middle - top / 2} 0Q${middle - top / 2 - (middle - left) * 0.22} ${height * drop * 0.62} ${left} ${base(left)}`;
  for (let i = 0; i < tips; i++) {
    const x = left + i * step;
    const length = height * (0.085 + 0.03 * ((i * 7) % 3));
    const tip = x + step * 0.5;
    path += `Q${x + step * 0.3} ${base(tip) + length * 0.3} ${tip} ${base(tip) + length}`;
    path += `Q${x + step * 0.7} ${base(tip) + length * 0.3} ${x + step} ${base(x + step)}`;
  }
  return `${path}Q${middle + top / 2 + (right - middle) * 0.22} ${height * drop * 0.62} ${middle + top / 2} 0Z`;
}

/** Nieve posada sobre algunas puntas del mismo contorno. */
export function snowPath(width: number, height: number, inset: number, drop: number): string {
  const left = width * inset;
  const right = width - left;
  const tips = Math.max(5, Math.round((right - left) / 44));
  const step = (right - left) / tips;
  let path = "";
  for (let i = 0; i < tips; i++) {
    if (i !== 0 && i !== tips - 1 && i % 3 !== 1) continue;
    const x = left + (i + 0.5) * step;
    const y = height * drop + Math.sin(((x - left) / (right - left)) * Math.PI) * height * 0.09 - height * 0.015;
    const w = step * 0.5;
    const h = height * 0.032;
    path += `M${x - w} ${y + h * 0.5}Q${x - w * 0.5} ${y - h} ${x} ${y - h}T${x + w} ${y + h * 0.5}`;
    path += `Q${x + w * 0.75} ${y + h * 1.9} ${x + w * 0.45} ${y + h * 0.7}Q${x + w * 0.1} ${y + h * 2.9} ${x - w * 0.2} ${y + h * 0.8}`;
    path += `Q${x - w * 0.6} ${y + h * 2} ${x - w} ${y + h * 0.5}Z`;
  }
  return path;
}
