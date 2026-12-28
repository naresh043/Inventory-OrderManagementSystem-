import { Eye, Pencil, Trash2, Users } from "lucide-react";
import Avatar from "../ui/Avatar";
import Badge, { RoleBadge } from "../ui/Badge";
import EmptyState from "../ui/EmptyState";
import { TableSkeleton } from "../ui/Skeleton";
import { formatDate } from "../../utils/formatters";

export default function UserList({
  users = [],
  loading = false,
  onView,
  onEdit,
  onDelete,
  emptyAction,
}) {
  if (loading) {
    return <TableSkeleton rows={6} columns={5} />;
  }

  if (users.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No team members found"
        description="Try adjusting your search or role filter, or invite a new user account."
        action={emptyAction}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-surface-subtle/60 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
            <th className="px-5 py-3.5">Team Member</th>
            <th className="px-4 py-3.5">Role</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5">Joined</th>
            <th className="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/70">
          {users.map((row) => (
            <tr key={row.id} className="hover:bg-brand-50/35 transition-colors">
              <td className="px-5 py-3.5 min-w-[220px]">
                <button
                  type="button"
                  onClick={() => onView?.(row)}
                  className="flex items-center gap-3 text-left focus:outline-none group"
                >
                  <Avatar name={row.name} role={row.role} size="md" />
                  <div className="min-w-0">
                    <p className="font-semibold text-ink group-hover:text-brand-700 transition truncate">
                      {row.name}
                    </p>
                    <p className="text-xs text-ink-muted truncate">{row.email}</p>
                  </div>
                </button>
              </td>
              <td className="px-4 py-3.5 whitespace-nowrap">
                <RoleBadge role={row.role} />
              </td>
              <td className="px-4 py-3.5 whitespace-nowrap">
                <Badge tone={row.isActive ? "success" : "danger"} dot>
                  {row.isActive ? "Active" : "Inactive"}
                </Badge>
              </td>
              <td className="px-4 py-3.5 whitespace-nowrap text-xs text-ink-muted">
                {formatDate(row.createdAt)}
              </td>
              <td className="px-5 py-3.5 text-right whitespace-nowrap">
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onView?.(row)}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-brand-50 hover:text-brand-700 transition"
                    title="View profile"
                    aria-label={`View ${row.name}`}
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit?.(row)}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-emerald-50 hover:text-emerald-700 transition"
                    title="Change role"
                    aria-label={`Edit role for ${row.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete?.(row)}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600 transition"
                    title="Deactivate user"
                    aria-label={`Deactivate ${row.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
