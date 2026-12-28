export const formatCurrency = (amount) => {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
};

export const formatCompactNumber = (num) => {
  const value = Number(num);
  if (!Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
};

export const formatNumber = (num) => {
  const value = Number(num);
  if (!Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("en-IN").format(value);
};

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

export const exportToCsv = (filename, headers, rows) => {
  const escapeCell = (cell) => {
    const str = cell === null || cell === undefined ? "" : String(cell);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const csvContent = [
    headers.map((h) => escapeCell(h.label)).join(","),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const raw = typeof h.value === "function" ? h.value(row) : row[h.key];
          return escapeCell(raw);
        })
        .join(",")
    ),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const getStockHealth = (stockQuantity = 0, reorderLevel = 10) => {
  const qty = Number(stockQuantity) || 0;
  const threshold = Number(reorderLevel) || 10;
  if (qty <= 0) {
    return {
      key: "out",
      label: "Out of Stock",
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200/80",
      barClass: "bg-rose-500",
      pct: 0,
    };
  }
  if (qty < threshold) {
    return {
      key: "low",
      label: "Low Stock",
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80",
      barClass: "bg-amber-500",
      pct: Math.max(8, Math.min(99, Math.round((qty / Math.max(threshold * 2, 1)) * 100))),
    };
  }
  return {
    key: "healthy",
    label: "In Stock",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    barClass: "bg-emerald-500",
    pct: Math.min(100, Math.round((qty / Math.max(threshold * 2, 1)) * 100)),
  };
};
