import { Loader2 } from "lucide-react";
import BrandLogo from "./BrandLogo";

export function FullPageLoader({ message = "Loading workspace..." }) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-canvas px-4">
      <div className="flex flex-col items-center gap-4">
        <BrandLogo size="lg" subtitle="" />
        <div className="flex items-center gap-2 text-sm font-medium text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin text-brand-600" />
          <span>{message}</span>
        </div>
      </div>
    </div>
  );
}

export default function Loader({ show, label = "Syncing..." }) {
  if (!show) return null;

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-white/70 backdrop-blur-[2px]">
      <div className="flex items-center gap-2.5 rounded-full border border-line bg-white px-4 py-2 shadow-sm">
        <Loader2 className="h-4 w-4 animate-spin text-brand-600" />
        <span className="text-xs font-semibold text-ink-secondary">{label}</span>
      </div>
    </div>
  );
}
