import { memo, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Letter } from "../services/letters";
import { Envelope } from "./Envelope";
import { starPath } from "./shapes";
import { boughPath, placeOrder, snowPath, tierSizes } from "./treeLayout";

const LIGHTS = ["#ff6a5c", "#ffd36b", "#fff3d6", "#8fd0ff"];
const SAG = 20;
const BOUGH_HEIGHT = 240;

interface Props {
  letters: Letter[];
  /** Carta que está fuera del árbol: abierta o todavía en camino. */
  awayId: string | null;
  /** Carta recién colgada: se balancea con más fuerza y suelta destellos. */
  freshId: string | null;
  /** Carta recién eliminada, mientras cae. */
  fallingId: string | null;
  onOpen: (letter: Letter) => void;
}

/**
 * Asigna un lugar a cada carta, de la más antigua a la más nueva, y lo mantiene
 * durante la visita: al eliminar una, las demás no cambian de rama.
 */
function usePlaces(letters: Letter[]): Map<string, number> {
  const places = useRef(new Map<string, number>());
  return useMemo(() => {
    const ids = new Set(letters.map((letter) => letter.id));
    const next = new Map([...places.current].filter(([id]) => ids.has(id)));
    const taken = new Set(next.values());
    let free = 0;
    for (const letter of [...letters].reverse()) {
      if (next.has(letter.id)) continue;
      while (taken.has(free)) free++;
      next.set(letter.id, free);
      taken.add(free);
    }
    places.current = next;
    return next;
  }, [letters]);
}

export function Tree({ letters, awayId, freshId, fallingId, onOpen }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(360);
  const places = usePlaces(letters);

  useLayoutEffect(() => {
    const measure = () => setWidth(root.current!.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  const needed = Math.max(0, ...places.values()) + 1;
  const sizes = useMemo(() => tierSizes(width, needed), [width, needed]);
  const byPlace = useMemo(() => {
    const order = placeOrder(sizes);
    return new Map(
      letters.map((letter) => {
        const { tier, column } = order[places.get(letter.id)!];
        return [`${tier}-${column}`, letter];
      }),
    );
  }, [letters, places, sizes]);

  const compact = width < 560;
  const narrow = width * (compact ? 0.62 : 0.4);
  const wide = width * (compact ? 1.14 : 1);

  const widthOf = (tier: number) =>
    Math.max(narrow + ((wide - narrow) * tier) / (sizes.length - 1), sizes[tier] * (compact ? 104 : 124));

  return (
    <div ref={root} className="tree" data-celebrating={!!freshId || undefined}>
      <svg className="tree__star" viewBox="0 0 120 120" aria-hidden="true">
        <path d={starPath(60, 62, 52)} fill="#f6cf6d" />
        <path
          d="M60 62L60.0 10.0L46.2 43.1ZM60 62L109.5 45.9L73.8 43.1ZM60 62L90.6 104.1L82.3 69.2ZM60 62L29.4 104.1L60.0 85.4ZM60 62L10.5 45.9L37.7 69.2Z"
          fill="#d9a73d"
          opacity="0.7"
        />
      </svg>
      {sizes.map((size, tier) => {
        const tierWidth = widthOf(tier);
        const inner = Math.min(tierWidth - (compact ? 8 : 40), width - 8);
        // La cuerda va de borde a borde de las ramas que tiene justo encima.
        const bough = tier ? widthOf(tier - 1) * 0.96 : tierWidth * 0.56;
        const rope = Math.min(inner, Math.max(bough, inner * (1 - 1 / size) + 36));
        return (
          <div key={tier} className="tier">
            <Boughs width={Math.round(tierWidth)} apex={tier === 0} level={sizes.length - tier} />
            <div className="tier__places" style={{ width: inner }}>
              <Rope width={rope} size={size} tier={tier} />
              {Array.from({ length: size }, (_, column) => {
                const letter = byPlace.get(`${tier}-${column}`);
                const u = 0.5 + (((column + 0.5) / size - 0.5) * inner) / rope;
                const style = {
                  "--sag": `${SAG * 4 * u * (1 - u)}px`,
                  "--string": `${14 + ((tier * 5 + column * 7) % 3) * 8}px`,
                  "--sway": `${-((tier * 1.7 + column * 2.3) % 6)}s`,
                } as CSSProperties;
                return (
                  <div key={column} className="place" style={style}>
                    {letter ? (
                      <HangingLetter
                        key={letter.id}
                        letter={letter}
                        state={
                          letter.id === awayId
                            ? "away"
                            : letter.id === fallingId
                              ? "falling"
                              : letter.id === freshId
                                ? "fresh"
                                : undefined
                        }
                        onOpen={onOpen}
                      />
                    ) : (
                      <Bauble kind={(tier * 2 + column) % 4} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="tree__trunk" aria-hidden="true" />
    </div>
  );
}

const Boughs = memo(function Boughs({ width, apex, level }: { width: number; apex: boolean; level: number }) {
  const top = apex ? 4 : width * 0.42;
  return (
    <svg
      className="boughs"
      data-apex={apex || undefined}
      viewBox={`0 0 ${width} ${BOUGH_HEIGHT}`}
      preserveAspectRatio="none"
      style={{ width, zIndex: level }}
      aria-hidden="true"
    >
      <path d={boughPath(width, BOUGH_HEIGHT, top, 0, 0.8)} fill="#1b4a37" />
      <path d={snowPath(width, BOUGH_HEIGHT, 0, 0.8)} fill="#f4f8f6" />
      <path d={boughPath(width, BOUGH_HEIGHT, top * 0.9, 0.07, 0.56)} fill="#246047" />
      <path d={snowPath(width, BOUGH_HEIGHT, 0.07, 0.56)} fill="#f4f8f6" opacity="0.92" />
      <path d={boughPath(width, BOUGH_HEIGHT, top * 0.8, 0.15, 0.31)} fill="#2f7557" />
    </svg>
  );
});

function Rope({ width, size, tier }: { width: number; size: number; tier: number }) {
  const bulbs = size * 2 + 2;
  return (
    <div className="rope" style={{ width }} aria-hidden="true">
      <svg viewBox="0 0 100 24" preserveAspectRatio="none">
        <path d={`M0 1Q50 ${1 + SAG * 2} 100 1`} />
      </svg>
      {Array.from({ length: bulbs }, (_, i) => {
        const u = (i + 0.5) / bulbs;
        const style = {
          left: `${u * 100}%`,
          top: SAG * 4 * u * (1 - u) + 1,
          "--bulb": LIGHTS[(i + tier) % LIGHTS.length],
          "--i": i + tier * 3,
        } as CSSProperties;
        return <span key={i} className="bulb" style={style} />;
      })}
    </div>
  );
}

interface HangingProps {
  letter: Letter;
  state?: "away" | "falling" | "fresh";
  onOpen: (letter: Letter) => void;
}

function HangingLetter({ letter, state, onOpen }: HangingProps) {
  return (
    <button
      type="button"
      className="hanging"
      data-letter={letter.id}
      data-state={state}
      onClick={() => onOpen(letter)}
      aria-label={`Abrir la carta de ${letter.participant_name}`}
    >
      <span className="hanging__string" />
      <Envelope design={letter.design_variant} />
      <span className="hanging__tag">
        <span>{letter.participant_name}</span>
      </span>
      {state === "fresh" && <Sparkles />}
    </button>
  );
}

export function Sparkles() {
  return (
    <span className="sparkles" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" style={{ "--turn": `${i * 30}deg`, "--far": `${70 + (i % 3) * 22}px` } as CSSProperties}>
          <path d={starPath(10, 10, 9)} />
        </svg>
      ))}
    </span>
  );
}

const BAUBLES = [
  { fill: "#b5372f", shade: "#8a2623" },
  { fill: "#dcab4a", shade: "#b2812a" },
  { fill: "#e9eef2", shade: "#b6c4cf" },
  { fill: "#3c77a8", shade: "#2a5679" },
];

function Bauble({ kind }: { kind: number }) {
  const { fill, shade } = BAUBLES[kind];
  return (
    <span className="bauble" aria-hidden="true">
      <span className="hanging__string" />
      <svg viewBox="0 0 40 46">
        <rect x="15" y="0" width="10" height="8" rx="2" fill="#d9b257" />
        <circle cx="20" cy="26" r="19" fill={fill} />
        <path d="M34 13A19 19 0 1 1 7 40 22 22 0 0 0 34 13Z" fill={shade} opacity="0.75" />
        {kind % 2 === 0 && <path d="M2 22q9 7 18 0t18 0v8q-9 7-18 0t-18 0z" fill={kind ? "#b5372f" : "#f7e3bf"} />}
        <ellipse cx="13" cy="17" rx="4" ry="6" fill="#fff" opacity="0.55" transform="rotate(28 13 17)" />
      </svg>
    </span>
  );
}
