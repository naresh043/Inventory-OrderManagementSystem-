export default function BrandLogo({
  dark = false,
  collapsed = false,
  size = "md",
  subtitle = "Inventory Suite",
}) {
  const iconSize = size === "lg" ? "h-10 w-10" : size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const textSize = size === "lg" ? "text-xl" : size === "sm" ? "text-base" : "text-[17px]";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} relative shrink-0 rounded-xl flex items-center justify-center shadow-sm ${
          dark
            ? "bg-gradient-to-br from-brand-400 via-brand-500 to-brand-700 shadow-brand-500/25"
            : "bg-gradient-to-br from-pine-900 via-pine-800 to-brand-700 shadow-pine-900/20"
        }`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          {/* Isometric stacked cube base */}
          <path
            d="M16 4L27 10.2V21.8L16 28L5 21.8V10.2L16 4Z"
            stroke="white"
            strokeOpacity="0.92"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M5 10.2L16 16.4L27 10.2"
            stroke="white"
            strokeOpacity="0.72"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M16 16.4V28"
            stroke="white"
            strokeOpacity="0.72"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Rising pulse spark */}
          <path
            d="M10.5 19.2L13.2 17.5L15.6 19.8L21.8 14"
            stroke="#FEF3C7"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span
            className={`${textSize} font-display font-bold tracking-tight ${
              dark ? "text-white" : "text-ink"
            }`}
          >
            Stock<span className={dark ? "text-brand-400" : "text-brand-600"}>Pulse</span>
          </span>
          {subtitle && (
            <span
              className={`mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${
                dark ? "text-white/50" : "text-ink-muted"
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
