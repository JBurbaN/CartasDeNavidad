import { Mailbox } from "./Mailbox";

export function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 61.8) % 100}%`,
            width: 3 + (i % 3) * 2,
            height: 3 + (i % 3) * 2,
            animationDuration: `${13 + (i % 5) * 3}s`,
            animationDelay: `${i * -2.3}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Suelo nevado con regalos y el buzón de la familia al pie del árbol. */
export function Ground({ total }: { total: number }) {
  return (
    <div className="ground" aria-hidden="true">
      <svg className="ground__hills" viewBox="0 0 1200 160" preserveAspectRatio="none">
        <path d="M0 70C180 20 330 30 520 64s380 34 680-22v118H0z" fill="#b9d0d6" />
        <path d="M0 104C220 60 420 74 610 96s380 20 590-18v82H0z" fill="#f4f8f6" />
      </svg>
      <svg className="ground__gifts" viewBox="0 0 250 130">
        <path d="M8 46h92v80H8z" fill="#a8322d" />
        <path d="M2 34h104v20H2z" fill="#bd4039" />
        <path d="M46 34h16v92H46z" fill="#ecd2a0" />
        <path
          d="M54 34C30 34 24 8 38 8s16 18 16 26zM54 34c24 0 30-26 16-26S54 26 54 34z"
          fill="none"
          stroke="#ecd2a0"
          strokeWidth="7"
        />
        <path d="M116 70h62v56h-62z" fill="#34638f" />
        <path d="M111 60h72v16h-72z" fill="#4478a6" />
        <path d="M141 60h12v66h-12z" fill="#dfe8ef" />
        <path
          d="M147 60c-18 0-22-20-12-20s12 14 12 20zM147 60c18 0 22-20 12-20s-12 14-12 20z"
          fill="none"
          stroke="#dfe8ef"
          strokeWidth="5"
        />
        <path d="M190 86h54v40h-54z" fill="#dcab4a" />
        <path d="M190 100h54v10h-54zM212 86h10v40h-10z" fill="#8a2623" />
      </svg>
      <Mailbox total={total} className="ground__mailbox" />
    </div>
  );
}
