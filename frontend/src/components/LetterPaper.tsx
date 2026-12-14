import { Bell, Gift, Snowflake, Star, TreePine, type LucideIcon } from "lucide-react";
import type { DesignVariant, Letter } from "../services/letters";

const STAMPS: Record<DesignVariant, LucideIcon> = {
  dorado: Bell,
  pino: Snowflake,
  sobre: Gift,
  pergamino: TreePine,
  estrellas: Star,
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

export function LetterPaper({ letter, reading = false }: { letter: Letter; reading?: boolean }) {
  const date = new Date(letter.created_at);
  const [greeting, body] = splitGreeting(letter.content);
  const size = body.length < 140 ? "corta" : body.length < 500 ? "media" : "larga";
  const variant = letter.design_variant in STAMPS ? letter.design_variant : "dorado";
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
      {variant === "sobre" && <EnvelopePocket />}
    </article>
  );
}

function Decoration({ variant }: { variant: DesignVariant }) {
  if (variant === "dorado") {
    return (
      <div className="decor" aria-hidden="true">
        {["tl", "tr", "bl", "br"].map((corner) => (
          <svg key={corner} className={`flourish flourish--${corner}`} viewBox="0 0 44 44">
            <path d="M2 42V14C2 6 6 2 14 2h28M8 36V18c0-6 4-10 10-10h18M9 9c8 0 13 5 13 13 0-6 4-9 9-8-1 8-7 11-12 9 3 5 1 10-5 12-2-5 0-9 8-13" />
          </svg>
        ))}
        <svg className="wax" viewBox="0 0 64 64">
          <path d="M33 3c8-1 10 5 16 8s11 6 11 13-1 9-1 15-4 12-11 14-9 8-17 7-10-5-16-8S4 44 4 36s2-9 3-16S14 9 20 8s7-4 13-5z" fill="#97291f" />
          <circle cx="32" cy="32" r="20" fill="#b03a30" />
          <path d="M32 19l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z" fill="#8a2419" />
        </svg>
      </div>
    );
  }
  if (variant === "pino") {
    return (
      <div className="decor" aria-hidden="true">
        <span className="snowcap" />
        <Snowflake className="flake flake--a" strokeWidth={1.2} />
        <Snowflake className="flake flake--b" strokeWidth={1.2} />
        <Snowflake className="flake flake--c" strokeWidth={1.2} />
      </div>
    );
  }
  if (variant === "pergamino") {
    return (
      <div className="decor" aria-hidden="true">
        <PineSprig className="sprig sprig--top" />
        <PineSprig className="sprig sprig--bottom" />
      </div>
    );
  }
  if (variant === "estrellas") {
    return (
      <div className="decor" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="hanging-star">
            <Star fill="currentColor" strokeWidth={0} />
          </span>
        ))}
      </div>
    );
  }
  return null;
}

const NEEDLES = Array.from({ length: 9 }, (_, i) => {
  const x = 14 + i * 11;
  const y = 18 + i * 2.6;
  const length = 17 - i;
  return `M${x} ${y}l${length * 0.75}-${length}M${x} ${y}l${length * 0.5} ${length}`;
}).join("");

function PineSprig({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 130 70">
      <path d={`M4 15Q60 24 118 46${NEEDLES}`} stroke="#3d6a4c" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="16" cy="20" r="6" fill="#a8322d" />
      <circle cx="28" cy="15" r="5" fill="#bd4039" />
      <circle cx="26" cy="27" r="5" fill="#8a2623" />
    </svg>
  );
}

function EnvelopePocket() {
  return (
    <div className="pocket" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 0L50 62 100 0V100H0z" fill="#f6efe2" />
        <path d="M0 0L50 62 100 0M0 100L38 47M100 100L62 47" />
      </svg>
      <span className="ribbon" />
      <svg className="bow" viewBox="0 0 96 64">
        <path d="M46 32L26 62l12-3 6 5 8-30zM50 32l20 30-12-3-6 5-8-30z" fill="#8a2623" />
        <path d="M48 30C34 4 8 0 5 14s18 24 43 18zM48 30C62 4 88 0 91 14S73 38 48 32z" fill="#b5372f" />
        <path d="M42 27C32 13 18 10 16 16s10 12 26 13zM54 27c10-14 24-17 26-11S70 28 54 29z" fill="#8a2623" />
        <rect x="39" y="21" width="18" height="18" rx="6" fill="#c5463d" />
      </svg>
    </div>
  );
}
