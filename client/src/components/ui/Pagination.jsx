import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../utils/cn";

export default function Pagination({
  page = 1,
  totalPages = 1,
  total = 0,
  limit = 10,
  onPageChange,
  onLimitChange,
  limitOptions = [5, 10, 20, 50],
  className,
}) {
  const safeTotalPages = Math.max(1, totalPages || Math.ceil(total / limit) || 1);
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);

  const getPages = () => {
    const pages = [];
    const maxVisible = 5;
    let from = Math.max(1, page - 2);
    let to = Math.min(safeTotalPages, from + maxVisible - 1);
    if (to - from < maxVisible - 1) {
      from = Math.max(1, to - maxVisible + 1);
    }
    for (let i = from; i <= to; i += 1) pages.push(i);
    return pages;
  };

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-line bg-surface-subtle/40 px-5 py-3.5 text-xs text-ink-muted",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <span className="tabular-nums">
          Showing <strong className="font-semibold text-ink">{start}</strong>–
          <strong className="font-semibold text-ink">{end}</strong> of{" "}
          <strong className="font-semibold text-ink">{total}</strong>
        </span>
        {onLimitChange && (
          <label className="inline-flex items-center gap-1.5">
            <span>Rows:</span>
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="rounded-lg border border-line bg-white px-2 py-1 text-xs font-medium text-ink focus:border-brand-500 focus:outline-none"
            >
              {limitOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink-secondary hover:bg-surface-subtle disabled:opacity-40 disabled:pointer-events-none transition"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {getPages().map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onPageChange(num)}
            className={cn(
              "inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold tabular-nums transition border",
              num === page
                ? "bg-pine-900 text-white border-pine-900 shadow-sm"
                : "bg-white text-ink-secondary border-line hover:bg-surface-subtle"
            )}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= safeTotalPages}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-ink-secondary hover:bg-surface-subtle disabled:opacity-40 disabled:pointer-events-none transition"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
