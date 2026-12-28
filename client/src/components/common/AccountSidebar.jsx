import { Link } from "react-router-dom";
import {
  CheckCircle2,
  LogOut,
  UserCircle2,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Drawer from "../ui/Drawer";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import { RoleBadge } from "../ui/Badge";
import { ROLE_META } from "../../utils/constants";
import useAuth from "../../hooks/useAuth";

export default function AccountSidebar({ visible, onHide, onLogout }) {
  const { user } = useAuth();
  const meta = ROLE_META[user?.role] || ROLE_META.viewer;

  return (
    <Drawer
      open={visible}
      onClose={onHide}
      title="Account & Access"
      subtitle="Active session & role permissions"
      icon={ShieldCheck}
      size="sm"
      footer={
        <Button
          variant="dangerSoft"
          className="w-full"
          leftIcon={LogOut}
          onClick={onLogout}
        >
          Sign Out Securely
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Profile Summary Card */}
        <div className="relative overflow-hidden rounded-2xl bg-pine-900 p-5 text-white">
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-400/20 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative flex items-center gap-3.5">
            <Avatar name={user?.name} role={user?.role} size="lg" className="ring-white/25" />
            <div className="min-w-0">
              <h3 className="truncate text-base font-display font-bold text-white">
                {user?.name || "User"}
              </h3>
              <p className="truncate text-xs text-white/60">{user?.email || "—"}</p>
              <div className="mt-2">
                <RoleBadge role={user?.role} dark />
              </div>
            </div>
          </div>
          <p className="relative mt-4 text-xs leading-relaxed text-white/65 border-t border-white/10 pt-3">
            {meta.tagline}
          </p>
        </div>

        {/* Quick Navigation */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted px-1">
            Quick Links
          </p>
          <Link
            to="/profile"
            onClick={onHide}
            className="flex items-center justify-between rounded-xl border border-line bg-surface-subtle/50 px-3.5 py-2.5 text-sm font-medium text-ink hover:border-brand-300 hover:bg-brand-50/50 transition"
          >
            <span className="flex items-center gap-2.5">
              <UserCircle2 className="h-4 w-4 text-brand-700" />
              Profile &amp; Settings
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-ink-subtle" />
          </Link>
          <Link
            to="/ai-assistant"
            onClick={onHide}
            className="flex items-center justify-between rounded-xl border border-line bg-surface-subtle/50 px-3.5 py-2.5 text-sm font-medium text-ink hover:border-brand-300 hover:bg-brand-50/50 transition"
          >
            <span className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-brand-700" />
              AI Operations Copilot
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-ink-subtle" />
          </Link>
          <Link
            to="/"
            onClick={onHide}
            className="flex items-center justify-between rounded-xl border border-line bg-surface-subtle/50 px-3.5 py-2.5 text-sm font-medium text-ink hover:border-brand-300 hover:bg-brand-50/50 transition"
          >
            <span className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-brand-700" />
              StockPulse Landing Page
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-ink-subtle" />
          </Link>
        </div>

        {/* Permissions List */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted px-1 mb-2.5">
            Active Role Permissions
          </p>
          <ul className="space-y-2">
            {meta.permissions.map((perm) => (
              <li
                key={perm}
                className="flex items-start gap-2.5 rounded-xl border border-line/80 bg-white px-3 py-2 text-xs text-ink-secondary"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{perm}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Drawer>
  );
}
