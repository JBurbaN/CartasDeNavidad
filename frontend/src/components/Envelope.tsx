import type { ReactNode } from "react";
import type { DesignVariant } from "../services/designs";
import { Bow, flakePath, Sprig, starPath, WAX } from "./shapes";

interface Palette {
  body: string;
  side: string;
  flap: string;
  line: string;
  liner: string;
  linerMark: string;
  paper: string;
  ink: string;
}

const PALETTES: Record<DesignVariant, Palette> = {
  "classic-gold": {
    body: "#f7e9c8",
    side: "#efdcae",
    flap: "#fbf1d9",
    line: "#c9a24f",
    liner: "#c9a24f",
    linerMark: "#e3c67f",
    paper: "#fffaf0",
    ink: "#c9a24f",
  },
  "enchanted-forest": {
    body: "#23523e",
    side: "#1c4433",
    flap: "#2f674f",
    line: "#f1e7cf",
    liner: "#16352c",
    linerMark: "#5b8f76",
    paper: "#2b5a45",
    ink: "#f3d58b",
  },
  "christmas-eve": {
    body: "#a8322d",
    side: "#922823",
    flap: "#b93e37",
    line: "#e9c98a",
    liner: "#f3e0bd",
    linerMark: "#c9605a",
    paper: "#9b2b27",
    ink: "#f7e3bf",
  },
  "magical-parchment": {
    body: "#dcbf86",
    side: "#cdab6c",
    flap: "#e3ca97",
    line: "#8f6230",
    liner: "#7d5127",
    linerMark: "#b48a52",
    paper: "#ecd8ab",
    ink: "#8f6230",
  },
  "christmas-dream": {
    body: "#fffaf1",
    side: "#f6ebdc",
    flap: "#fdf2ea",
    line: "#d2a08f",
    liner: "#e7beb0",
    linerMark: "#fff6ec",
    paper: "#fffdf8",
    ink: "#d2a08f",
  },
  "winter-sparkle": {
    body: "#34638f",
    side: "#2a5379",
    flap: "#4478a6",
    line: "#dfe8ef",
    liner: "#c9d6e0",
    linerMark: "#8fa9bd",
    paper: "#eef5fa",
    ink: "#6f93b1",
  },
};

const FLAP = "M6 3H294L163 113Q150 123 137 113Z";

interface Props {
  design: DesignVariant;
  /** `open`: solapa abierta y papel asomado. Cambiar entre estados lo anima. */
  open?: boolean;
  className?: string;
}

/** Sobre de 300 × 200. Todo lo decorativo cambia con el diseño; la estructura es la misma. */
export function Envelope({ design, open = false, className = "" }: Props) {
  const c = PALETTES[design];
  return (
    <svg
      viewBox="0 0 300 200"
      className={`envelope ${className}`}
      data-design={design}
      data-open={open || undefined}
      aria-hidden="true"
    >
      <rect x="1" y="1" width="298" height="198" rx="9" fill={c.liner} />
      <g className="envelope__flap-open">
        <path d={FLAP} fill={c.liner} stroke={c.line} strokeWidth="2.5" strokeLinejoin="round" />
        <path d={`${starPath(150, 40, 12)}${starPath(104, 26, 8)}${starPath(196, 26, 8)}`} fill={c.linerMark} />
      </g>
      <g className="envelope__paper">
        <rect x="20" y="10" width="260" height="178" rx="4" fill={c.paper} stroke={c.ink} strokeWidth="2" />
        <rect x="29" y="19" width="242" height="160" rx="2" fill="none" stroke={c.ink} strokeWidth="1.2" opacity="0.7" />
        <path
          d="M52 48h90M52 68h196M52 86h180M52 104h190M52 122h120"
          stroke={c.ink}
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path d={starPath(240, 44, 13)} fill={c.ink} />
      </g>
      <path d="M1 12Q1 3 8 8L150 112 292 8Q299 3 299 12V190Q299 199 290 199H10Q1 199 1 190Z" fill={c.body} />
      <path d="M2 195L126 94 150 112 174 94 298 195Q296 199 290 199H10Q4 199 2 195Z" fill={c.side} />
      <path d="M4 196L126 94M296 196L174 94" stroke={c.line} strokeWidth="1.5" opacity="0.6" />
      {FRONT[design]}
      <g className="envelope__flap">
        <path d={FLAP} fill={c.flap} stroke={c.line} strokeWidth="2.5" strokeLinejoin="round" />
        {FLAP_DECOR[design]}
      </g>
      <rect x="1.5" y="1.5" width="297" height="197" rx="8.5" fill="none" stroke={c.line} strokeWidth="3" />
      <g className="envelope__seal">{SEAL[design]}</g>
    </svg>
  );
}

const FRONT: Record<DesignVariant, ReactNode> = {
  "classic-gold": <rect x="11" y="11" width="278" height="178" rx="4" fill="none" stroke="#c9a24f" strokeWidth="1.5" />,
  "enchanted-forest": (
    <>
      <path
        d="M3 197V178q18-16 38-5 16-14 38-1 20-13 40 2 18-12 38-1 20-14 42 0 18-12 36 0 22-13 42 1 10-6 20 4v12q0 8-8 8H11q-8 0-8-8z"
        fill="#fffaf0"
      />
      <g transform="translate(14 108) rotate(8) scale(0.62)">
        <Sprig color="#7fb295" berries="#d9574e" />
      </g>
      <g transform="translate(286 108) rotate(-8) scale(-0.62 0.62)">
        <Sprig color="#7fb295" berries="#d9574e" />
      </g>
    </>
  ),
  "christmas-eve": (
    <>
      <path d={flakePath(46, 150, 17) + flakePath(254, 150, 17)} stroke="#f7e3bf" strokeWidth="2.4" fill="none" />
      <path d="M137 102l13 10 13-10v96h-26z" fill="#ecd2a0" />
      <path d="M142 106v92M158 106v92" stroke="#c39a52" strokeWidth="1.5" />
    </>
  ),
  "magical-parchment": (
    <>
      <path d="M2 150q20 10 14 48M298 40q-22 6-16 34M298 160q-16 4-30 38" fill="none" stroke="#b08648" strokeWidth="5" opacity="0.45" />
      <path d="M2 128Q150 140 298 126M2 134Q150 146 298 132" fill="none" stroke="#8a5a2b" strokeWidth="2.6" />
    </>
  ),
  "christmas-dream": (
    <path
      d={[
        [40, 92, 9], [66, 150, 7], [30, 168, 5], [98, 172, 8], [258, 96, 8], [232, 152, 9], [272, 160, 6], [196, 174, 6],
      ].map(([x, y, r]) => starPath(x, y, r)).join("")}
      fill="#dcb45e"
    />
  ),
  "winter-sparkle": (
    <path
      d={flakePath(48, 138, 22) + flakePath(252, 138, 22) + flakePath(92, 178, 10) + flakePath(208, 178, 10)}
      stroke="#dfe8ef"
      strokeWidth="2.4"
      fill="none"
    />
  ),
};

const FLAP_DECOR: Record<DesignVariant, ReactNode> = {
  "classic-gold": <path d="M30 12H270L158 106Q150 112 142 106Z" fill="none" stroke="#c9a24f" strokeWidth="1.5" />,
  "enchanted-forest": (
    <path d="M6 3H294L276 18q-10 10-18-1-10 14-22 1-10 9-20-3-10 20-24 2-10 8-18-1-12 22-26 1-10 8-18-1-12 16-24 0-10 10-20 0-12 14-22 0-8 10-20-3z" fill="#fffaf0" />
  ),
  "christmas-eve": <path d="M137 4h26v109l-5 4q-8 5-16 0l-5-4z" fill="#ecd2a0" />,
  "magical-parchment": <path d="M40 10q40 12 70 2M190 12q30 10 66-2" fill="none" stroke="#b08648" strokeWidth="4" opacity="0.4" />,
  "christmas-dream": (
    <path d={starPath(72, 24, 8) + starPath(112, 44, 6) + starPath(228, 24, 8) + starPath(188, 44, 6)} fill="#dcb45e" />
  ),
  "winter-sparkle": <path d="M32 12H268L157 105Q150 110 143 105Z" fill="none" stroke="#dfe8ef" strokeWidth="1.5" strokeDasharray="2 6" strokeLinecap="round" />,
};

const SEAL: Record<DesignVariant, ReactNode> = {
  "classic-gold": (
    <>
      <path d={WAX} transform="translate(120 82) scale(0.94)" fill="#97291f" />
      <circle cx="150" cy="112" r="19" fill="#b03a30" />
      <path d={starPath(150, 112, 13)} fill="#eec88a" />
    </>
  ),
  "enchanted-forest": (
    <>
      <circle cx="150" cy="112" r="27" fill="#f7eeda" stroke="#c9a24f" strokeWidth="3" />
      <path d="M150 92l12 15h-6l10 12h-32l10-12h-6zM147 119h6v8h-6z" fill="#23523e" />
    </>
  ),
  "christmas-eve": (
    <g transform="translate(94 76) scale(1.17)">
      <Bow color="#f3dcae" shade="#c79f58" knot="#f9ebcb" />
    </g>
  ),
  "magical-parchment": (
    <>
      <g transform="translate(150 106) rotate(14) scale(0.66)">
        <Sprig color="#41684a" />
      </g>
      <g transform="translate(150 106) rotate(-14) scale(-0.66 0.66)">
        <Sprig color="#41684a" />
      </g>
      <path d={WAX} transform="translate(126 88) scale(0.75)" fill="#6d2a1b" />
      <path d={starPath(150, 112, 11)} fill="#d3a25f" />
    </>
  ),
  "christmas-dream": (
    <>
      <circle cx="150" cy="112" r="25" fill="#e7beb0" stroke="#fffaf1" strokeWidth="3" />
      <path d={starPath(150, 112, 17)} fill="#fffaf1" />
    </>
  ),
  "winter-sparkle": (
    <>
      <circle cx="150" cy="112" r="26" fill="#dfe8ef" stroke="#a9bccb" strokeWidth="3" />
      <path d={flakePath(150, 112, 18)} stroke="#34638f" strokeWidth="3" strokeLinecap="round" fill="none" />
    </>
  ),
};
