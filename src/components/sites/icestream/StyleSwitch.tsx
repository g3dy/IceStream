"use client";

import { setSiteStyle, useSiteStyle, type SiteStyle } from "./site-style";

const OPTIONS: { value: SiteStyle; label: string }[] = [
  { value: "glacier", label: "Glacier" },
  { value: "classic", label: "Classic" },
];

/** Two-way look switch shown in the account menu and the mobile account sheet. */
export function StyleSwitch({ className = "" }: { className?: string }) {
  const style = useSiteStyle();
  return (
    <div className={`look-switch ${className}`} role="radiogroup" aria-label="Look">
      <span className="look-label">Look</span>
      <span className="look-pills">
        {OPTIONS.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={style === o.value}
            className={`pill look-pill${style === o.value ? " pill-active" : ""}`}
            onClick={() => setSiteStyle(o.value)}
          >
            {o.label}
          </button>
        ))}
      </span>
    </div>
  );
}
