import { cn } from "../../utils/cn";
import { getInitials } from "../../utils/formatters";
import { ROLE_META } from "../../utils/constants";

const SIZE_CLASSES = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-9 w-9 text-xs",
  lg: "h-12 w-12 text-sm",
  xl: "h-16 w-16 text-lg",
};

export default function Avatar({ name, role, size = "md", className }) {
  const roleMeta = ROLE_META[role];
  const colorClass =
    roleMeta?.avatarClass || "bg-gradient-to-br from-brand-600 to-pine-900 text-white";

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-display font-semibold tracking-tight select-none ring-2 ring-white/80 shadow-sm",
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        colorClass,
        className
      )}
      aria-label={name || "User avatar"}
    >
      {getInitials(name)}
    </div>
  );
}
