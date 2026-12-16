type MarkProps = {
  size?: number;
  className?: string;
  /** Seasonal hat perched on the mark (Christmas season). */
  hat?: boolean;
};

const ARMS = [30, 90, 150, 210, 270, 330];

/**
 * IceStream mark: a six-armed ice crystal around a play glyph.
 * Drawn in currentColor so it follows the surrounding ink colour.
 */
export function IceStreamMark({ size = 26, className, hat = true }: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label="IceStream"
      overflow="visible"
      className={className}
    >
      <g stroke="currentColor" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round">
        {ARMS.map((deg) => (
          <g key={deg} transform={`rotate(${deg} 16 16)`}>
            <path d="M16 6.6V1.8" />
            <path d="M16 4.6 13.6 2.6M16 4.6l2.4-2" />
          </g>
        ))}
        <path d="M16 7.4a8.6 8.6 0 1 1 0 17.2 8.6 8.6 0 0 1 0-17.2Z" strokeWidth={2.1} />
      </g>
      <path d="M13.9 12.2v7.6l6.4-3.8z" fill="currentColor" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" />
      {hat ? (
        <>
          <g className="mark-acc acc-christmas" transform="translate(3.2 2.6) rotate(-16)" stroke="rgba(9, 13, 21, 0.45)" strokeWidth={0.6} strokeLinejoin="round">
            <path fill="#e5484d" d="M1.2 7.6C1.6 3.6 4.4.9 7.6.8c2.2-.1 3.6 1.3 4.4 3.2-1.4-.6-2.6-.3-3.2.9-.5 1-.6 1.9-.6 2.7z" />
            <rect fill="#f3f6fb" x="0.2" y="6.9" width="9.6" height="2.7" rx="1.35" />
            <circle fill="#f3f6fb" cx="12.4" cy="4.6" r="1.3" />
          </g>
          <g className="mark-acc acc-halloween" transform="translate(2.4 -1.2) rotate(-14)" stroke="rgba(9, 6, 14, 0.5)" strokeWidth={0.6} strokeLinejoin="round">
            <path fill="#2a1638" d="M5.4 8.6 8.6 1.2c.4-.9 1.6-.8 1.9.1l.5 1.6c.2.6.9.9 1.4.6l.7-.4-1.4 6.1z" />
            <ellipse fill="#3a1f4e" cx="8.4" cy="8.9" rx="7.6" ry="1.8" />
            <rect fill="#ff8a2b" x="5.6" y="7" width="6.4" height="1.3" rx="0.4" />
          </g>
          <g className="mark-acc acc-easter" stroke="rgba(30, 20, 50, 0.35)" strokeWidth={0.5}>
            <path fill="#f6f1ff" d="M10.6 8.2C9 4.6 8.8.6 10.6.2c1.8-.4 2.6 3.8 2.2 8z" />
            <path fill="#ffb3c7" d="M11 7.6c-.9-2.6-1-5.4-.2-5.7.9-.3 1.4 2.6 1.2 5.6z" stroke="none" />
            <path fill="#f6f1ff" d="M19.2 8.4c.4-4 1.4-8 3.2-7.8 1.9.2 1.4 4.4-.4 8z" />
            <path fill="#ffb3c7" d="M19.9 7.9c.3-2.8.9-5.6 1.9-5.5.9.1.6 3-.6 5.7z" stroke="none" />
          </g>
          <g className="mark-acc acc-valentine" transform="translate(22 -0.6)">
            <path fill="#ff4d79" stroke="rgba(40, 6, 20, 0.4)" strokeWidth={0.5} d="M4 8.6S0 6.2 0 3.4C0 2.1 1 1 2.2 1c.8 0 1.5.4 1.8 1.1C4.3 1.4 5 1 5.8 1 7 1 8 2.1 8 3.4c0 2.8-4 5.2-4 5.2Z" />
          </g>
          <g className="mark-acc acc-newyear" transform="translate(4.6 -2.4) rotate(-14)" stroke="rgba(20, 14, 4, 0.45)" strokeWidth={0.5} strokeLinejoin="round">
            <path fill="#ffd27a" d="M1 9.6 5.2.8 9.4 9.6z" />
            <path d="M2.6 6.2 7.4 4.6M2 8.2l6.6-2" stroke="#ff8fb1" strokeWidth={0.9} />
            <circle fill="#ff8fb1" cx="5.2" cy="0.8" r="1.3" />
          </g>
        </>
      ) : null}
    </svg>
  );
}

export const WORDMARK = "ICESTREAM";
