import { Boxes, AlertTriangle, Calendar, Tag, Wallet, Pencil } from "lucide-react";
import { formatCurrency, formatDate, getStockHealth } from "../../utils/formatters";
import Button from "../ui/Button";
import { cn } from "../../utils/cn";

export default function ProductDetails({ product, canEdit = false, onEdit }) {
  if (!product) return null;

  const qty = Number(product.stockQuantity) || 0;
  const threshold = Number(product.reorderLevel) || 10;
  const price = Number(product.price) || 0;
  const totalValue = qty * price;
  const health = getStockHealth(qty, threshold);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-pine-900 p-5 text-white">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-brand-400/20 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex rounded-md bg-white/10 border border-white/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-brand-300">
              {product.sku}
            </span>
            <h3 className="mt-2.5 text-xl font-display font-bold leading-snug">
              {product.name}
            </h3>
            <p className="mt-1 text-xs text-white/60">
              {product.category || "Uncategorized"}
            </p>
          </div>
          <span
            className={cn(
              "inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
              health.badgeClass
            )}
          >
            {health.label}
          </span>
        </div>

        <div className="relative mt-5 flex items-end justify-between border-t border-white/10 pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-white/50">
              Unit Price
            </p>
            <p className="text-2xl font-display font-bold tabular-nums">
              {formatCurrency(price)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wider text-white/50">
              Stock Valuation
            </p>
            <p className="text-lg font-mono font-semibold text-brand-300 tabular-nums">
              {formatCurrency(totalValue)}
            </p>
          </div>
        </div>
      </div>

      {/* Stock Health Bar */}
      <div className="rounded-2xl border border-line bg-surface-subtle/60 p-4">
        <div className="flex items-center justify-between text-xs font-medium mb-2">
          <span className="text-ink-secondary">Stock Threshold Health</span>
          <span className="font-mono font-semibold text-ink tabular-nums">
            {qty} units (min {threshold})
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-surface-muted overflow-hidden">
          <div
            className={cn("h-full rounded-full transition-all duration-500", health.barClass)}
            style={{ width: `${health.pct}%` }}
          />
        </div>
      </div>

      {/* Spec Grid */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: Tag, label: "Category", value: product.category || "—" },
          { icon: Boxes, label: "On Hand", value: `${qty} units` },
          { icon: AlertTriangle, label: "Reorder Level", value: `${threshold} units` },
          { icon: Wallet, label: "Est. Value", value: formatCurrency(totalValue) },
          { icon: Calendar, label: "Created", value: formatDate(product.createdAt) },
          { icon: Calendar, label: "Last Updated", value: formatDate(product.updatedAt) },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-xl border border-line bg-white p-3.5 flex items-start gap-3"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-ink-muted">{item.label}</p>
                <p className="text-sm font-semibold text-ink truncate tabular-nums">
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {product.description && (
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
            Notes &amp; Description
          </p>
          <p className="text-sm text-ink-secondary leading-relaxed">
            {product.description}
          </p>
        </div>
      )}

      {canEdit && onEdit && (
        <Button variant="dark" leftIcon={Pencil} className="w-full" onClick={() => onEdit(product)}>
          Edit Product
        </Button>
      )}
    </div>
  );
}
