import { useMemo, useState } from "react";
import { History, ArrowRight } from "lucide-react";

import { useGetStockLogsQuery } from "../../store/slices/apiSlice";
import { formatDateTime } from "../../utils/formatters";
import { StockTypeBadge } from "../ui/Badge";
import Avatar from "../ui/Avatar";
import Pagination from "../ui/Pagination";
import EmptyState from "../ui/EmptyState";
import { TableSkeleton } from "../ui/Skeleton";
import { cn } from "../../utils/cn";

export default function StockHistoryTable({
  globalFilter = "",
  changeTypeFilter = "all",
}) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const { data: logsRes, isLoading, isFetching } = useGetStockLogsQuery(
    changeTypeFilter !== "all" ? { changeType: changeTypeFilter } : undefined
  );

  const rawLogs = useMemo(() => logsRes?.data || [], [logsRes]);

  const filtered = useMemo(() => {
    const q = globalFilter.trim().toLowerCase();
    if (!q) return rawLogs;
    return rawLogs.filter(
      (log) =>
        log.productName?.toLowerCase().includes(q) ||
        log.changeType?.toLowerCase().includes(q) ||
        log.reason?.toLowerCase().includes(q) ||
        log.performedBy?.name?.toLowerCase().includes(q)
    );
  }, [rawLogs, globalFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
  const safePage = Math.min(page, totalPages);
  const pagedLogs = useMemo(
    () => filtered.slice((safePage - 1) * limit, safePage * limit),
    [filtered, safePage, limit]
  );

  if (isLoading || isFetching) {
    return <TableSkeleton rows={6} columns={6} />;
  }

  if (pagedLogs.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No movement logs recorded"
        description="Stock adjustments, order deductions, returns, and restocks are logged automatically here."
      />
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-subtle/60 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-3 py-3">Product</th>
              <th className="px-3 py-3">Type</th>
              <th className="px-3 py-3">Movement</th>
              <th className="px-3 py-3">Reason</th>
              <th className="px-4 py-3">Actor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {pagedLogs.map((log) => {
              const delta = Number(log.quantityChanged) || 0;
              return (
                <tr key={log._id} className="hover:bg-brand-50/30 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap text-[11px] text-ink-muted font-mono">
                    {formatDateTime(log.createdAt)}
                  </td>
                  <td className="px-3 py-3 text-[13px] font-semibold text-ink max-w-[180px] truncate">
                    {log.productName}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <StockTypeBadge type={log.changeType} />
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1 font-mono text-xs tabular-nums">
                      <span className="text-ink-muted">{log.quantityBefore}</span>
                      <ArrowRight className="h-3 w-3 text-ink-subtle" />
                      <span className="font-bold text-ink">{log.quantityAfter}</span>
                      <span
                        className={cn(
                          "ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                          delta > 0
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        )}
                      >
                        {delta > 0 ? `+${delta}` : delta}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-xs text-ink-secondary max-w-[190px] truncate">
                    {log.reason || log.notes || "—"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Avatar
                        name={log.performedBy?.name || "System"}
                        role={log.performedBy?.role}
                        size="xs"
                      />
                      <span className="text-xs font-medium text-ink">
                        {log.performedBy?.name || "System"}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        page={safePage}
        totalPages={totalPages}
        total={filtered.length}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={(next) => {
          setLimit(next);
          setPage(1);
        }}
      />
    </>
  );
}
