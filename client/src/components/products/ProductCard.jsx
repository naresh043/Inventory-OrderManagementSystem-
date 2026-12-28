import { Eye, Pencil, Trash2, Boxes } from "lucide-react";
import { formatCurrency, getStockHealth } from "../../utils/formatters";
import { cn } from "../../utils/cn";

export default function ProductCard({
  product,
  canEdit = false,
  canDelete = false,
  onView,
  onEdit,
  onDelete,
}) {
  const qty = Number(product.stockQuantity) || 0;
  const threshold = Number(product.reorderLevel) || 10;
  const health = getStockHealth(qty, threshold);

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-[var(--shadow-card-hover)]">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <span className="rounded-md border border-line bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary">
            {product.sku}
          </span>
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold",
              health.badgeClass
            )}
          >
            {health.label}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onView?.(product)}
          className="text-left w-full focus:outline-none"
        >
          <h3 className="font-display text-[15px] font-bold text-ink group-hover:text-brand-700 transition line-clamp-1">
            {product.name}
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            {product.category || "Uncategorized"}
          </p>
        </button>

        {product.description && (
          <p className="mt-2.5 text-xs text-ink-muted line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        )}
      </div>

      <div className="mt-4 space-y-3">
        {/* Stock Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="inline-flex items-center gap-1 text-ink-muted">
              <Boxes className="h-3.5 w-3.5" />
              Stock
            </span>
            <span className="font-mono font-semibold text-ink tabular-nums">
              {qty}{" "}
              <span className="text-ink-subtle font-normal">/ min {threshold}</span>
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all duration-300", health.barClass)}
              style={{ width: `${health.pct}%` }}
            />
          </div>
        </div>

        {/* Footer Price + Actions */}
        <div className="flex items-center justify-between border-t border-line/80 pt-3">
          <span className="font-display text-lg font-bold text-ink tabular-nums">
            {formatCurrency(product.price)}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onView?.(product)}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-brand-50 hover:text-brand-700 transition"
              title="View details"
              aria-label={`View ${product.name}`}
            >
              <Eye className="h-4 w-4" />
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => onEdit?.(product)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-emerald-50 hover:text-emerald-700 transition"
                title="Edit product"
                aria-label={`Edit ${product.name}`}
              >
                <Pencil className="h-4 w-4" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete?.(product)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600 transition"
                title="Deactivate product"
                aria-label={`Delete ${product.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
