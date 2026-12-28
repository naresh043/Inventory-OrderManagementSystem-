import { Eye, Pencil, Trash2, Package } from "lucide-react";
import { formatCurrency, getStockHealth } from "../../utils/formatters";
import { cn } from "../../utils/cn";
import EmptyState from "../ui/EmptyState";
import { TableSkeleton } from "../ui/Skeleton";
import ProductCard from "./ProductCard";

export default function ProductList({
  products = [],
  loading = false,
  viewMode = "table",
  canEdit = false,
  canDelete = false,
  onView,
  onEdit,
  onDelete,
  emptyAction,
}) {
  if (loading) {
    return viewMode === "grid" ? (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-52 rounded-2xl border border-line skeleton-shimmer"
          />
        ))}
      </div>
    ) : (
      <TableSkeleton rows={6} columns={6} />
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No products match your view"
        description="Try adjusting your search or filters, or add a new SKU to the catalog."
        action={emptyAction}
      />
    );
  }

  if (viewMode === "grid") {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
        {products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            canEdit={canEdit}
            canDelete={canDelete}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-surface-subtle/60 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
            <th className="px-4 py-3">Product</th>
            <th className="px-3 py-3">SKU</th>
            <th className="px-3 py-3">Category</th>
            <th className="px-3 py-3 text-right">Price</th>
            <th className="px-3 py-3">Stock</th>
            <th className="px-3 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/70">
          {products.map((product) => {
            const qty = Number(product.stockQuantity) || 0;
            const threshold = Number(product.reorderLevel) || 10;
            const health = getStockHealth(qty, threshold);

            return (
              <tr
                key={product._id}
                className="group hover:bg-brand-50/35 transition-colors"
              >
                <td className="px-4 py-3 max-w-[240px]">
                  <button
                    type="button"
                    onClick={() => onView?.(product)}
                    className="flex items-center gap-2.5 text-left focus:outline-none min-w-0 w-full"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-50 to-surface-muted border border-line text-[11px] font-display font-bold text-brand-800">
                      {product.name?.slice(0, 2).toUpperCase() || "SK"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-ink group-hover:text-brand-700 transition truncate">
                        {product.name}
                      </p>
                      {product.description && (
                        <p className="text-[11px] text-ink-muted truncate">
                          {product.description}
                        </p>
                      )}
                    </div>
                  </button>
                </td>
                <td className="px-3 py-3 whitespace-nowrap">
                  <span className="rounded-md border border-line bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary">
                    {product.sku}
                  </span>
                </td>
                <td className="px-3 py-3 whitespace-nowrap text-xs font-medium text-ink-secondary">
                  {product.category || "—"}
                </td>
                <td className="px-3 py-3 text-right whitespace-nowrap font-mono text-xs font-semibold text-ink tabular-nums">
                  {formatCurrency(product.price)}
                </td>
                <td className="px-3 py-3 w-[124px]">
                  <div className="flex items-center justify-between text-[11px] font-mono mb-1 tabular-nums">
                    <span className="font-semibold text-ink">{qty}</span>
                    <span className="text-ink-subtle">/{threshold}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
                    <div
                      className={cn("h-full rounded-full", health.barClass)}
                      style={{ width: `${health.pct}%` }}
                    />
                  </div>
                </td>
                <td className="px-3 py-3 whitespace-nowrap">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                      health.badgeClass
                    )}
                  >
                    {health.label}
                  </span>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-0.5">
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
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
