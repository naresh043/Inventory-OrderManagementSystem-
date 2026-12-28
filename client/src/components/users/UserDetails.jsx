import { Calendar, CheckCircle2, Mail, ShieldCheck, Pencil } from "lucide-react";
import Avatar from "../ui/Avatar";
import Badge, { RoleBadge } from "../ui/Badge";
import Button from "../ui/Button";
import { ROLE_META } from "../../utils/constants";
import { formatDate } from "../../utils/formatters";

export default function UserDetails({ user, onEdit }) {
  if (!user) return null;
  const meta = ROLE_META[user.role] || ROLE_META.viewer;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-pine-900 p-5 text-white">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-400/20 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative flex items-center gap-4">
          <Avatar name={user.name} role={user.role} size="lg" className="ring-white/25" />
          <div className="min-w-0">
            <h3 className="text-lg font-display font-bold truncate">{user.name}</h3>
            <p className="text-xs text-white/60 truncate">{user.email}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <RoleBadge role={user.role} dark />
              <Badge tone={user.isActive ? "success" : "danger"} dot>
                {user.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-line bg-white p-3.5 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
            <Mail className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-ink-muted">Email</p>
            <p className="text-xs font-semibold text-ink truncate">{user.email}</p>
          </div>
        </div>
        <div className="rounded-xl border border-line bg-white p-3.5 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
            <Calendar className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-ink-muted">Joined</p>
            <p className="text-xs font-semibold text-ink">
              {formatDate(user.createdAt)}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface-subtle/50 p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted mb-3">
          <ShieldCheck className="h-4 w-4 text-brand-700" />
          Granted Capabilities ({meta.label})
        </p>
        <ul className="space-y-2">
          {meta.permissions.map((perm) => (
            <li key={perm} className="flex items-start gap-2.5 text-xs text-ink-secondary">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>{perm}</span>
            </li>
          ))}
        </ul>
      </div>

      {onEdit && (
        <Button variant="dark" leftIcon={Pencil} className="w-full" onClick={() => onEdit(user)}>
          Change User Role
        </Button>
      )}
    </div>
  );
}
