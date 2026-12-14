import type { ReactNode } from "react";
import { Bell, Gift, Snowflake, Star, TreePine, Trees, type LucideIcon } from "lucide-react";
import type { DesignVariant } from "../services/designs";
import type { Letter } from "../services/letters";
import { Bow, Sprig, starPath, WAX } from "./shapes";

const STAMPS: Record<DesignVariant, LucideIcon> = {
  "classic-gold": Bell,
  "enchanted-forest": Trees,
  "christmas-eve": Gift,
  "magical-parchment": TreePine,
  "christmas-dream": Star,
  "winter-sparkle": Snowflake,
};

const longDate = new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" });
const shortMonth = new Intl.DateTimeFormat("es", { month: "short" });

/**
 * Si la carta ya empieza con su propio saludo ("Querida familia:"), se usa ese
 * para no saludar dos veces. El texto nunca se recorta.
 */
function splitGreeting(content: string): [greeting: string, body: string] {
  const breakAt = content.indexOf("\n");
  const firstLine = (breakAt < 0 ? content : content.slice(0, breakAt)).trim();
  if (/^[¡"“]?\s*(querid|hola|estimad|amig[oa] secret)/i.test(firstLine)) {
    if (breakAt > 0 && firstLine.length <= 60) return [firstLine, content.slice(breakAt).trim()];
    return ["Mi carta de Navidad", content];
  }
  return ["Querido amigo secreto:", content];
}

type PaperContent = Pick<Letter, "participant_name" | "content" | "design_variant" | "created_at">;

export function LetterPaper({ letter, reading = false }: { letter: PaperContent; reading?: boolean }) {
  const date = new Date(letter.created_at);
  const [greeting, body] = splitGreeting(letter.content);
  const size = body.length < 140 ? "corta" : body.length < 500 ? "media" : "larga";
  const variant = letter.design_variant;
  const Stamp = STAMPS[variant];

  return (
    <article className={`letter letter--${variant}`} data-size={size} data-reading={reading || undefined}>
      <div className="letter__sheet">
        <Decoration variant={variant} />
        <header className="letter__header">
          <p className="letter__greeting">{greeting}</p>
          <div className="letter__postage" aria-hidden="true">
            <span className="stamp">
              <Stamp size={30} strokeWidth={1.6} />
            </span>
            <svg className="postmark" viewBox="0 0 92 56">
              <circle cx="28" cy="28" r="25" />
              <circle cx="28" cy="28" r="20.5" strokeWidth="0.8" />
              <path d="M54 16q6-5 12 0t12 0 12 0M55 24q6-5 12 0t12 0 12 0M55 32q6-5 12 0t12 0 12 0M54 40q6-5 12 0t12 0 12 0" />
              <text x="28" y="27">{date.getDate()}</text>
              <text x="28" y="39" className="postmark__month">
                {shortMonth.format(date).replace(".", "")}
              </text>
            </svg>
          </div>
        </header>
        <p className="letter__body">{body}</p>
        <footer className="letter__footer">
          <p>
            <span className="letter__signed">Firmado:</span>
            <span className="letter__signature">{letter.participant_name}</span>
          </p>
          <time dateTime={letter.created_at}>{longDate.format(date)}</time>
        </footer>
      </div>
    </article>
  );
}

function Decoration({ variant }: { variant: DesignVariant }) {
  return (
    <div className="decor" aria-hidden="true">
      {DECORATIONS[variant]}
    </div>
  );
}

const flakes = ["a", "b", "c"].map((place) => (
  <Snowflake key={place} className={`flake flake--${place}`} strokeWidth={1.2} />
));

const DECORATIONS: Record<DesignVariant, ReactNode> = {
  "classic-gold": (
    <>
      {["tl", "tr", "bl", "br"].map((corner) => (
        <svg key={corner} className={`flourish flourish--${corner}`} viewBox="0 0 44 44">
          <path d="M2 42V14C2 6 6 2 14 2h28M8 36V18c0-6 4-10 10-10h18M9 9c8 0 13 5 13 13 0-6 4-9 9-8-1 8-7 11-12 9 3 5 1 10-5 12-2-5 0-9 8-13" />
        </svg>
      ))}
      <svg className="wax" viewBox="0 0 64 64">
        <path d={WAX} fill="#97291f" />
        <circle cx="32" cy="32" r="20" fill="#b03a30" />
        <path d={starPath(32, 32, 13)} fill="#8a2419" />
      </svg>
    </>
  ),
  "enchanted-forest": (
    <>
      <span className="snowcap" />
      <svg className="sprig sprig--bottom" viewBox="0 0 130 70">
        <Sprig color="#7fb295" berries="#d9574e" />
      </svg>
      {flakes}
    </>
  ),
  "christmas-eve": (
    <>
      {flakes}
      <span className="ribbon" />
      <svg className="bow" viewBox="0 0 96 64">
        <Bow color="#f3dcae" shade="#c79f58" knot="#f9ebcb" />
      </svg>
    </>
  ),
  "magical-parchment": (
    <>
      <svg className="sprig sprig--top" viewBox="0 0 130 70">
        <Sprig />
      </svg>
      <svg className="sprig sprig--bottom" viewBox="0 0 130 70">
        <Sprig />
      </svg>
    </>
  ),
  "christmas-dream": [0, 1, 2, 3].map((i) => (
    <span key={i} className="hanging-star">
      <Star fill="currentColor" strokeWidth={0} />
    </span>
  )),
  "winter-sparkle": flakes,
};
