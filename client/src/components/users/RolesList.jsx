import { CheckCircle2, Minus, Shield, ShoppingBag, Boxes, Eye } from "lucide-react";
import { RBAC_MATRIX, ROLE_META } from "../../utils/constants";
import { RoleBadge } from "../ui/Badge";
import { Card } from "../ui/Card";

const ROLE_ICONS = {
  admin: Shield,
  sales: ShoppingBag,
  warehouse: Boxes,
  viewer: Eye,
};

function CellState({ value }) {
  if (value === true) {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 className="h-4 w-4" />
      </span>
    );
  }
  if (value === "own") {
    return (
      <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
        Own Only
      </span>
    );
  }
  return (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-surface-subtle text-ink-subtle">
      <Minus className="h-3.5 w-3.5" />
    </span>
  );
}

export default function RolesList() {
  const roleKeys = ["admin", "sales", "warehouse", "viewer"];

  return (
    <div className="space-y-6 p-5">
      {/* 4 Role Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {roleKeys.map((key) => {
          const meta = ROLE_META[key];
          const Icon = ROLE_ICONS[key] || Shield;

          return (
            <div
              key={key}
              className="rounded-2xl border border-line bg-white p-5 shadow-sm hover:border-brand-300/80 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${meta.avatarClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-ink">
                      {meta.label}
                    </h3>
                    <p className="text-xs text-ink-muted">{meta.tagline}</p>
                  </div>
                </div>
                <RoleBadge role={key} />
              </div>

              <p className="mt-3 text-xs text-ink-secondary leading-relaxed">
                {meta.description}
              </p>

              <ul className="mt-4 space-y-1.5 border-t border-line/80 pt-3">
                {meta.permissions.map((perm) => (
                  <li
                    key={perm}
                    className="flex items-center gap-2 text-xs text-ink-secondary"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{perm}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Complete Backend-Aligned RBAC Matrix */}
      <Card className="overflow-hidden shadow-none">
        <div className="border-b border-line bg-surface-subtle/60 px-5 py-3.5">
          <h3 className="text-sm font-display font-bold text-ink">
            Complete Permission Matrix
          </h3>
          <p className="text-xs text-ink-muted">
            Aligned directly with Express API middleware and route guards
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                <th className="px-5 py-3">Module</th>
                <th className="px-4 py-3">Capability</th>
                <th className="px-4 py-3 text-center">Admin</th>
                <th className="px-4 py-3 text-center">Sales</th>
                <th className="px-4 py-3 text-center">Warehouse</th>
                <th className="px-5 py-3 text-center">Viewer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {RBAC_MATRIX.map((row) => (
                <tr key={`${row.module}-${row.action}`} className="hover:bg-surface-subtle/40">
                  <td className="px-5 py-3 font-semibold text-ink whitespace-nowrap">
                    {row.module}
                  </td>
                  <td className="px-4 py-3 text-ink-secondary min-w-[220px]">
                    {row.action}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <CellState value={row.admin} />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <CellState value={row.sales} />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <CellState value={row.warehouse} />
                  </td>
                  <td className="px-5 py-3 text-center">
                    <CellState value={row.viewer} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
