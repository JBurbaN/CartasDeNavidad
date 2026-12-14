/** El buzón de la portada: los sobres se asoman y la bandera sube cuando hay cartas. */
export function Mailbox({ total, className = "" }: { total: number; className?: string }) {
  return (
    <svg viewBox="0 0 320 350" className={className} aria-hidden="true">
      <defs>
        <clipPath id="slot">
          <rect x="60" y="0" width="200" height="146" />
        </clipPath>
        <linearGradient id="red" x1="0" x2="1">
          <stop offset="0" stopColor="#b93a33" />
          <stop offset="0.6" stopColor="#a8322d" />
          <stop offset="1" stopColor="#8a2623" />
        </linearGradient>
      </defs>

      {/* Poste */}
      <path d="M140 240h40v96h-40z" fill="#7a4e2d" />
      <path d="M150 248v84M163 244v70M172 262v70" stroke="#5e3a20" strokeWidth="2" strokeLinecap="round" />

      {/* Bandera */}
      <g className="mailbox-flag" data-up={total > 0 || undefined}>
        <path d="M252 196V128" stroke="#8d6a28" strokeWidth="7" strokeLinecap="round" />
        <path d="M252 124h34l-9 13 9 13h-34z" fill="#d9b257" />
      </g>

      {/* Cuerpo */}
      <path d="M66 256V128a94 94 0 0 1 188 0v128z" fill="url(#red)" />
      <path d="M80 244V128a80 80 0 0 1 160 0v116z" fill="none" stroke="#d9b257" strokeWidth="2" />
      <rect x="53" y="250" width="214" height="17" rx="5" fill="#7f211f" />

      {/* Ranura y cartas */}
      <rect x="98" y="136" width="124" height="19" rx="9.5" fill="#4c1211" />
      <g clipPath="url(#slot)">
        {total > 2 && <Envelope x={112} y={84} rotate={-11} fill="#e6cf9f" />}
        {total > 1 && <Envelope x={136} y={82} rotate={10} fill="#f7eeda" />}
        {total > 0 && <Envelope x={122} y={94} rotate={-2} fill="#fffaf0" />}
      </g>
      <path d="M98 146a9.5 9.5 0 0 0 9.5 9h105a9.5 9.5 0 0 0 9.5-9z" fill="#7f211f" />

      {/* Placa con ramas */}
      <g stroke="#2f6148" strokeWidth="4" strokeLinecap="round" fill="none">
        {[1, -1].map((side) => (
          <path
            key={side}
            transform={`translate(160 178) scale(${side} 1)`}
            d="M4 0C24-6 44-4 60 6M16-3l6-11M16-3l9 9M30-4l8-10M30-4l8 11M44-1l10-8M44-1l4 11"
          />
        ))}
      </g>
      <g fill="#f0c765">
        <circle cx="152" cy="176" r="5" />
        <circle cx="168" cy="176" r="5" />
        <circle cx="160" cy="184" r="5" />
      </g>
      <rect x="98" y="198" width="124" height="34" rx="4" fill="#f7eeda" />
      <text x="160" y="221" textAnchor="middle" fontFamily="'Berkshire Swash', serif" fontSize="17" fill="#7f211f">
        Para la familia
      </text>

      {/* Nieve */}
      <path
        d="M70 84C82 48 116 26 160 26s78 22 90 58c3 9-10 11-13 2-3-7-12-7-14 1-2 11-15 10-17-1-2-9-12-10-15-1-4 10-15 8-17-3-2-9-13-10-16 0-3 12-17 11-19 0-2-8-12-9-15 1-3 10-15 11-17 1-2-8-10-8-13-1-4 10-27 11-24-1z"
        fill="#fffaf0"
      />
      <path d="M78 350c4-20 40-30 82-30s78 10 82 30z" fill="#f4f8f6" />
    </svg>
  );
}

function Envelope({ x, y, rotate, fill }: { x: number; y: number; rotate: number; fill: string }) {
  return (
    <g transform={`rotate(${rotate} ${x + 38} ${y + 40}) translate(${x} ${y})`}>
      <rect width="76" height="70" rx="3" fill={fill} stroke="#c9b68d" />
      <path d="M1 2l37 28L75 2" fill="none" stroke="#c9b68d" strokeWidth="2" />
      <circle cx="38" cy="30" r="8" fill="#a8322d" />
    </g>
  );
}
