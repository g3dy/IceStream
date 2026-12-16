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
        <g className="mark-hat" transform="translate(3.2 2.6) rotate(-16)" stroke="rgba(9, 13, 21, 0.45)" strokeWidth={0.6} strokeLinejoin="round">
          <path fill="#e5484d" d="M1.2 7.6C1.6 3.6 4.4.9 7.6.8c2.2-.1 3.6 1.3 4.4 3.2-1.4-.6-2.6-.3-3.2.9-.5 1-.6 1.9-.6 2.7z" />
          <rect fill="#f3f6fb" x="0.2" y="6.9" width="9.6" height="2.7" rx="1.35" />
          <circle fill="#f3f6fb" cx="12.4" cy="4.6" r="1.3" />
        </g>
      ) : null}
    </svg>
  );
}

export const WORDMARK = "ICESTREAM";
