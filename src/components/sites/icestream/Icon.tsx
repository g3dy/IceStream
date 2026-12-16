import { ICONS, type IconName } from "./icon-paths";

type IconProps = {
  name: IconName;
  size?: number;
  className?: string;
};

/** Stroke icon (24×24 grid, 1.75 stroke) matching the source icon set. */
export function Icon({ name, size = 20, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}
