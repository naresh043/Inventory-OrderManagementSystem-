import { useMemo, useState } from "react";
import { Boxes, Plus } from "lucide-react";

import useAuth from "../../hooks/useAuth";
import { useGetProductsQuery } from "../../store/slices/apiSlice";
import { formatCurrency, getStockHealth } from "../../utils/formatters";
import Button from "../ui/Button";
import Pagination from "../ui/Pagination";
import EmptyState from "../ui/EmptyState";
import { TableSkeleton } from "../ui/Skeleton";
import UpdateStockModal from "./UpdateStockModal";
import { cn } from "../../utils/cn";

export default function CurrentStockTable({ globalFilter = "", statusFilter = "all" }) {
  const { user } = useAuth();
  const canUpdate = user?.role === "admin" || user?.role === "warehouse";

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const { data: productsRes, isLoading, isFetching, refetch } = useGetProductsQuery({
    page,
    limit,
  });

  const rawProducts = useMemo(() => productsRes?.data || [], [productsRes]);
  const pagination = productsRes?.pagination || {
    total: rawProducts.length,
    page,
    limit,
    totalPages: 1,
  };

  const filtered = useMemo(() => {
    const q = globalFilter.trim().toLowerCase();
    return rawProducts.filter((p) => {
      if (statusFilter !== "all") {
        const h = getStockHealth(p.stockQuantity, p.reorderLevel);
        if (h.key !== statusFilter) return false;
      }
      if (!q) return true;
      return (
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
      );
    });
  }, [rawProducts, globalFilter, statusFilter]);

  if (isLoading || isFetching) {
    return <TableSkeleton rows={6} columns={5} />;
  }

  if (filtered.length === 0) {
    return (
      <EmptyState
        icon={Boxes}
        title="No stock records match"
        description="Try clearing your search or status filter to inspect all inventory SKUs."
      />
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-subtle/60 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
              <th className="px-5 py-3.5">Product</th>
              <th className="px-4 py-3.5">SKU</th>
              <th className="px-4 py-3.5">On Hand / Threshold</th>
              <th className="px-4 py-3.5 text-right">Est. Value</th>
              <th className="px-4 py-3.5">Status</th>
              {canUpdate && <th className="px-5 py-3.5 text-right">Action</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {filtered.map((row) => {
              const qty = Number(row.stockQuantity) || 0;
              const threshold = Number(row.reorderLevel) || 10;
              const health = getStockHealth(qty, threshold);
              const val = qty * (Number(row.price) || 0);

              return (
                <tr key={row._id} className="hover:bg-brand-50/35 transition-colors">
                  <td className="px-5 py-3.5 min-w-[200px]">
                    <p className="font-semibold text-ink">{row.name}</p>
                    <p className="text-xs text-ink-muted">{row.category || "Uncategorized"}</p>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="rounded-md border border-line bg-surface-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary">
                      {row.sku}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 min-w-[170px]">
                    <div className="flex items-center justify-between text-xs font-mono mb-1 tabular-nums">
                      <span className="font-bold text-ink">{qty} units</span>
                      <span className="text-ink-subtle">min {threshold}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
                      <div
                        className={cn("h-full rounded-full", health.barClass)}
                        style={{ width: `${health.pct}%` }}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-ink tabular-nums whitespace-nowrap">
                    {formatCurrency(val)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                        health.badgeClass
                      )}
                    >
                      {health.label}
                    </span>
                  </td>
                  {canUpdate && (
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Button
                        size="xs"
                        variant="secondary"
                        leftIcon={Plus}
                        onClick={() => setSelectedProduct(row)}
                      >
                        Adjust
                      </Button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        total={pagination.total}
        limit={pagination.limit}
        onPageChange={setPage}
        onLimitChange={(next) => {
          setLimit(next);
          setPage(1);
        }}
      />

      {canUpdate && (
        <UpdateStockModal
          visible={Boolean(selectedProduct)}
          product={selectedProduct}
          onHide={() => setSelectedProduct(null)}
          onSuccess={() => refetch()}
        />
      )}
    </>
  );
}
