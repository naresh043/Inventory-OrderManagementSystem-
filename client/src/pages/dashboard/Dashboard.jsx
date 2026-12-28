import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  Activity,
  BarChart3,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";
import {
  useGetDashboardQuery,
  useGetOrdersQuery,
  useGetProductsQuery,
  useGetStockLogsQuery,
} from "../../store/slices/apiSlice";
import {
  ORDER_STATUS_META,
  ROLE_META,
  STOCK_CHANGE_META,
} from "../../utils/constants";
import {
  formatCompactNumber,
  formatCurrency,
  formatDate,
  getGreeting,
} from "../../utils/formatters";
import Button from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Badge, OrderStatusBadge, RoleBadge } from "../../components/ui/Badge";
import StatCard from "../../components/ui/StatCard";
import { KpiSkeleton } from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import { cn } from "../../utils/cn";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const role = user?.role || "viewer";

  const canViewOrders = role === "admin" || role === "sales" || role === "viewer";
  const canViewStock = role === "admin" || role === "warehouse";

  const {
    data: dashboardRes,
    isLoading: loadingDash,
    isFetching: fetchingDash,
    refetch: refetchDash,
  } = useGetDashboardQuery();

  const { data: productsRes, isFetching: fetchingProducts, refetch: refetchProducts } =
    useGetProductsQuery({ page: 1, limit: 100 });

  const { data: ordersRes, isFetching: fetchingOrders, refetch: refetchOrders } =
    useGetOrdersQuery(undefined, { skip: !canViewOrders });

  const { data: stockRes, isFetching: fetchingStock, refetch: refetchStock } =
    useGetStockLogsQuery(undefined, { skip: !canViewStock });

  const d = useMemo(() => dashboardRes?.data || {}, [dashboardRes]);
  const products = useMemo(() => productsRes?.data || [], [productsRes]);
  const orders = useMemo(() => ordersRes?.data || [], [ordersRes]);
  const stockLogs = useMemo(() => stockRes?.data || [], [stockRes]);

  const roleMeta = ROLE_META[role] || ROLE_META.viewer;
  const isRefreshing =
    fetchingDash || fetchingProducts || fetchingOrders || fetchingStock;

  const handleRefresh = () => {
    refetchDash();
    refetchProducts();
    if (canViewOrders) refetchOrders();
    if (canViewStock) refetchStock();
  };

  // Real derived analytics
  const stockBreakdown = useMemo(() => {
    let healthy = 0;
    let low = 0;
    let out = 0;
    let totalUnits = 0;
    let totalValue = 0;

    products.forEach((p) => {
      const qty = Number(p.stockQuantity) || 0;
      const threshold = Number(p.reorderLevel) || 10;
      const price = Number(p.price) || 0;
      totalUnits += qty;
      totalValue += qty * price;
      if (qty <= 0) out += 1;
      else if (qty < threshold) low += 1;
      else healthy += 1;
    });

    const inStockRate =
      products.length > 0 ? Math.round(((healthy + low) / products.length) * 100) : 100;

    return {
      healthy,
      low,
      out,
      totalUnits,
      totalValue,
      inStockRate,
      chart: [
        { name: "Healthy", value: healthy, color: "#059669" },
        { name: "Low Stock", value: low, color: "#f59e0b" },
        { name: "Out of Stock", value: out, color: "#e11d48" },
      ].filter((item) => item.value > 0),
    };
  }, [products]);

  const orderStatusData = useMemo(() => {
    const counts = {};
    let totalOrderValue = 0;
    let pendingCount = 0;
    let deliveredCount = 0;

    orders.forEach((o) => {
      const s = o.status || "pending";
      counts[s] = (counts[s] || 0) + 1;
      totalOrderValue += Number(o.totalAmount) || 0;
      if (s === "pending" || s === "confirmed" || s === "processing") pendingCount += 1;
      if (s === "delivered") deliveredCount += 1;
    });

    const chart = Object.entries(counts).map(([status, count]) => ({
      name: ORDER_STATUS_META[status]?.label || status,
      value: count,
      color: ORDER_STATUS_META[status]?.chartColor || "#0d9488",
    }));

    return { chart, totalOrderValue, pendingCount, deliveredCount };
  }, [orders]);

  const categoryData = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      const cat = p.category || "Uncategorized";
      map[cat] = (map[cat] || 0) + (Number(p.stockQuantity) || 0);
    });
    return Object.entries(map)
      .map(([name, units]) => ({ name, units }))
      .sort((a, b) => b.units - a.units)
      .slice(0, 6);
  }, [products]);

  const movementChartData = useMemo(() => {
    const map = {};
    stockLogs.forEach((l) => {
      const t = l.changeType || "adjustment";
      map[t] = (map[t] || 0) + 1;
    });
    return Object.entries(map).map(([type, count]) => ({
      name: STOCK_CHANGE_META[type]?.label || type,
      count,
      fill: STOCK_CHANGE_META[type]?.chartColor || "#0d9488",
    }));
  }, [stockLogs]);

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Build role-adapted KPI strip
  const kpiCards = useMemo(() => {
    if (role === "admin") {
      return [
        {
          label: "Active Users",
          value: d.totalUsers ?? 0,
          sublabel: "Team accounts enabled",
          icon: Users,
          tone: "pine",
          onClick: () => navigate("/users"),
        },
        {
          label: "Active Products",
          value: d.totalProducts ?? products.length,
          sublabel: `${formatCompactNumber(stockBreakdown.totalUnits)} total units on hand`,
          icon: Package,
          tone: "brand",
          onClick: () => navigate("/products"),
        },
        {
          label: "Total Orders",
          value: d.totalOrders ?? orders.length,
          sublabel: `${formatCurrency(orderStatusData.totalOrderValue)} gross value`,
          icon: ShoppingBag,
          tone: "info",
          onClick: () => navigate("/orders"),
        },
        {
          label: "Low Stock Alerts",
          value: d.lowStockCount ?? stockBreakdown.low + stockBreakdown.out,
          sublabel:
            (d.lowStockCount ?? 0) > 0
              ? "Below reorder level"
              : "All SKUs healthy",
          icon: AlertTriangle,
          tone: (d.lowStockCount ?? 0) > 0 ? "amber" : "success",
          badge:
            (d.lowStockCount ?? 0) > 0 ? (
              <Badge tone="warning" dot pulse>
                Action
              </Badge>
            ) : (
              <Badge tone="success">Healthy</Badge>
            ),
          onClick: () => navigate("/stock"),
        },
      ];
    }

    if (role === "sales") {
      return [
        {
          label: "My Orders",
          value: orders.length,
          sublabel: "Orders owned by you",
          icon: ShoppingBag,
          tone: "brand",
          onClick: () => navigate("/orders"),
        },
        {
          label: "Open Pipeline",
          value: orderStatusData.pendingCount,
          sublabel: "Pending, confirmed or processing",
          icon: Activity,
          tone: "info",
          onClick: () => navigate("/orders"),
        },
        {
          label: "Order Revenue",
          value: formatCurrency(orderStatusData.totalOrderValue),
          sublabel: `${orderStatusData.deliveredCount} delivered orders`,
          icon: Wallet,
          tone: "pine",
          onClick: () => navigate("/orders"),
        },
        {
          label: "Catalog SKUs",
          value: d.totalProducts ?? products.length,
          sublabel: `${stockBreakdown.inStockRate}% in-stock rate`,
          icon: Package,
          tone: "success",
          onClick: () => navigate("/products"),
        },
      ];
    }

    if (role === "warehouse") {
      return [
        {
          label: "Tracked SKUs",
          value: d.totalProducts ?? products.length,
          sublabel: `${formatCompactNumber(stockBreakdown.totalUnits)} units across shelves`,
          icon: Package,
          tone: "pine",
          onClick: () => navigate("/products"),
        },
        {
          label: "Healthy Stock",
          value: stockBreakdown.healthy,
          sublabel: "At or above reorder level",
          icon: CheckCircle2,
          tone: "success",
          onClick: () => navigate("/stock"),
        },
        {
          label: "Low Stock Alerts",
          value: d.lowStockCount ?? stockBreakdown.low + stockBreakdown.out,
          sublabel: `${stockBreakdown.out} completely out of stock`,
          icon: AlertTriangle,
          tone: (d.lowStockCount ?? 0) > 0 ? "amber" : "success",
          onClick: () => navigate("/stock"),
        },
        {
          label: "Audit Logs",
          value: stockLogs.length,
          sublabel: "Recorded stock movements",
          icon: Boxes,
          tone: "brand",
          onClick: () => navigate("/stock"),
        },
      ];
    }

    // Viewer
    return [
      {
        label: "Catalog SKUs",
        value: d.totalProducts ?? products.length,
        sublabel: `${formatCurrency(stockBreakdown.totalValue)} est. stock value`,
        icon: Package,
        tone: "brand",
        onClick: () => navigate("/products"),
      },
      {
        label: "Total Orders",
        value: d.totalOrders ?? orders.length,
        sublabel: `${formatCurrency(orderStatusData.totalOrderValue)} total value`,
        icon: ShoppingBag,
        tone: "info",
        onClick: () => navigate("/orders"),
      },
      {
        label: "Low Stock Watch",
        value: d.lowStockCount ?? stockBreakdown.low + stockBreakdown.out,
        sublabel: "Items below reorder threshold",
        icon: AlertTriangle,
        tone: (d.lowStockCount ?? 0) > 0 ? "amber" : "success",
      },
      {
        label: "In-Stock Rate",
        value: `${stockBreakdown.inStockRate}%`,
        sublabel: "Active catalog availability",
        icon: TrendingUp,
        tone: "success",
      },
    ];
  }, [
    role,
    d,
    products.length,
    orders.length,
    stockLogs.length,
    stockBreakdown,
    orderStatusData,
    navigate,
  ]);

  return (
    <div className="space-y-6">
      {/* ================= HERO GREETING BANNER ================= */}
      <div className="relative overflow-hidden rounded-3xl bg-pine-900 px-6 py-6 sm:px-8 sm:py-7 text-white shadow-[var(--shadow-card)]">
        <div className="pointer-events-none absolute inset-0 bg-pine-grid opacity-35" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-brand-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 left-1/3 h-36 w-64 rounded-full bg-amber-400/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
              <RoleBadge role={role} dark />
              <span className="text-xs text-white/55">{todayFormatted}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
              {getGreeting()},{" "}
              <span className="text-brand-300">
                {user?.name?.split(" ")[0] || "Operator"}
              </span>
            </h1>
            <p className="mt-1.5 text-sm text-white/65 max-w-xl">
              {roleMeta.tagline}. Here&apos;s your live operational snapshot across StockPulse.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              leftIcon={RefreshCw}
              onClick={handleRefresh}
              className={cn(
                "border-white/15 bg-white/[0.08] text-white hover:bg-white/[0.14]",
                isRefreshing && "[&_svg]:animate-spin"
              )}
            >
              Refresh
            </Button>

            {role === "admin" && (
              <Link to="/products">
                <Button
                  size="sm"
                  leftIcon={Plus}
                  className="bg-brand-500 hover:bg-brand-400 text-pine-950 font-semibold"
                >
                  Manage Catalog
                </Button>
              </Link>
            )}
            {(role === "sales" || role === "admin") && (
              <Link to="/orders">
                <Button
                  size="sm"
                  leftIcon={ShoppingBag}
                  className="bg-white text-pine-900 hover:bg-brand-50 font-semibold"
                >
                  Orders
                </Button>
              </Link>
            )}
            {role === "warehouse" && (
              <Link to="/stock">
                <Button
                  size="sm"
                  leftIcon={Boxes}
                  className="bg-amber-400 hover:bg-amber-300 text-pine-950 font-semibold"
                >
                  Update Stock
                </Button>
              </Link>
            )}
            <Link to="/ai-assistant">
              <Button
                variant="outline"
                size="sm"
                leftIcon={Sparkles}
                className="border-brand-400/35 bg-brand-500/15 text-brand-200 hover:bg-brand-500/25"
              >
                Ask AI
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ================= KPI STAT STRIP ================= */}
      {loadingDash ? (
        <KpiSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpiCards.map((card, i) => (
            <StatCard key={card.label} {...card} delay={i * 0.05} />
          ))}
        </div>
      )}

      {/* ================= ANALYTICS CHARTS ROW ================= */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Primary Bar Chart */}
        <Card className="lg:col-span-2">
          <CardHeader
            icon={BarChart3}
            title={
              role === "warehouse"
                ? "Stock Movement Breakdown"
                : "Units On Hand by Category"
            }
            subtitle={
              role === "warehouse"
                ? "Count of logged movements across change types"
                : "Live distribution from active catalog products"
            }
            action={
              <Link
                to={role === "warehouse" ? "/stock" : "/products"}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
              >
                Details <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <CardContent>
            {role === "warehouse" ? (
              movementChartData.length === 0 ? (
                <EmptyState
                  compact
                  icon={Boxes}
                  title="No stock movements yet"
                  description="Once you log restocks, returns, or adjustments, your movement chart will appear here."
                />
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={movementChartData} barSize={38}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e6ecea" vertical={false} />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#647975", fontSize: 12 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#647975", fontSize: 12 }}
                      />
                      <Tooltip
                        cursor={{ fill: "#f0f4f2" }}
                        contentStyle={{
                          backgroundColor: "#0b1716",
                          border: "1px solid #193532",
                          color: "#fff",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="count" name="Events" radius={[10, 10, 0, 0]}>
                        {movementChartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )
            ) : categoryData.length === 0 ? (
              <EmptyState
                compact
                icon={Package}
                title="No catalog data yet"
                description="Add active products to visualize inventory distribution across categories."
              />
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData} barSize={42}>
                    <defs>
                      <linearGradient id="catBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0d9488" />
                        <stop offset="100%" stopColor="#134e4a" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e6ecea" vertical={false} />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#647975", fontSize: 12 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#647975", fontSize: 12 }}
                    />
                    <Tooltip
                      cursor={{ fill: "#f0f4f2" }}
                      contentStyle={{
                        backgroundColor: "#0b1716",
                        border: "1px solid #193532",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      dataKey="units"
                      name="Units"
                      fill="url(#catBarGrad)"
                      radius={[10, 10, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Secondary Donut Chart */}
        <Card>
          <CardHeader
            icon={canViewOrders ? ShoppingBag : Boxes}
            title={canViewOrders ? "Order Status Mix" : "Stock Health Mix"}
            subtitle={
              canViewOrders
                ? `${orders.length} total orders tracked`
                : `${products.length} active SKUs analyzed`
            }
          />
          <CardContent>
            {(() => {
              const chartItems = canViewOrders
                ? orderStatusData.chart
                : stockBreakdown.chart;

              if (chartItems.length === 0) {
                return (
                  <EmptyState
                    compact
                    icon={canViewOrders ? ShoppingBag : Boxes}
                    title={canViewOrders ? "No orders recorded" : "No stock data"}
                    description={
                      canViewOrders
                        ? "Status mix appears automatically once orders are placed."
                        : "Add products to track healthy vs. low stock levels."
                    }
                  />
                );
              }

              return (
                <div className="flex flex-col items-center">
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartItems}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={54}
                          outerRadius={80}
                          paddingAngle={3}
                          stroke="none"
                        >
                          {chartItems.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#0b1716",
                            border: "1px solid #193532",
                            color: "#fff",
                            fontSize: "12px",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="mt-2 w-full space-y-2">
                    {chartItems.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="inline-flex items-center gap-2 text-ink-secondary">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          {item.name}
                        </span>
                        <span className="font-mono font-semibold text-ink tabular-nums">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      </div>

      {/* ================= OPERATIONAL TABLES ROW ================= */}
      <div className="grid xl:grid-cols-2 gap-5">
        {/* Recent Orders Table */}
        {canViewOrders && (
          <Card>
            <CardHeader
              icon={ShoppingBag}
              title="Recent Orders"
              subtitle="Latest customer transactions across the pipeline"
              action={
                <Link
                  to="/orders"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            {!d.recentOrders || d.recentOrders.length === 0 ? (
              <EmptyState
                compact
                icon={ShoppingBag}
                title="No recent orders"
                description="New customer orders will appear here as soon as they are placed."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-surface-subtle/50 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                      <th className="px-5 py-3">Order #</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3 text-right">Amount</th>
                      <th className="px-5 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/70">
                    {d.recentOrders.map((row) => (
                      <tr
                        key={row._id || row.orderNumber}
                        className="hover:bg-brand-50/35 transition-colors"
                      >
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-ink">
                          {row.orderNumber}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-ink-muted whitespace-nowrap">
                          {formatDate(row.createdAt)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                          {formatCurrency(row.totalAmount)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <OrderStatusBadge status={row.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* Low Stock Alert Panel */}
        <Card className={!canViewOrders ? "xl:col-span-2" : ""}>
          <CardHeader
            icon={AlertTriangle}
            title="Low Stock Alerts"
            subtitle="Active SKUs currently below their reorder threshold"
            action={
              canViewStock ? (
                <Link
                  to="/stock"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800"
                >
                  Restock queue <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : null
            }
          />
          {!d.lowStockProducts || d.lowStockProducts.length === 0 ? (
            <EmptyState
              compact
              icon={CheckCircle2}
              title="All inventory levels are healthy"
              description="Zero active products are below their reorder threshold right now."
            />
          ) : (
            <div className="divide-y divide-line/70">
              {d.lowStockProducts.map((item) => {
                const qty = Number(item.stockQuantity) || 0;
                const threshold = Math.max(1, Number(item.reorderLevel) || 10);
                const pct = Math.min(100, Math.round((qty / threshold) * 100));
                const isOut = qty <= 0;

                return (
                  <div
                    key={item._id || item.name}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-3.5 hover:bg-amber-50/30 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-ink">
                          {item.name}
                        </p>
                        <Badge tone={isOut ? "danger" : "warning"}>
                          {isOut ? "OUT" : "LOW"}
                        </Badge>
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="h-2 flex-1 rounded-full bg-surface-muted overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              isOut ? "bg-rose-500" : "bg-amber-500"
                            )}
                            style={{ width: `${Math.max(isOut ? 0 : 8, pct)}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs text-ink-muted tabular-nums whitespace-nowrap">
                          <strong className={isOut ? "text-rose-600" : "text-amber-700"}>
                            {qty}
                          </strong>{" "}
                          / {threshold} min
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* ================= AI COPILOT CALLOUT BAR ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-brand-200/80 bg-gradient-to-r from-brand-50 via-white to-amber-50/60 px-6 py-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pine-900 text-brand-300 shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-display font-bold text-ink">
              Need operational advice for your {roleMeta.shortLabel} role?
            </h3>
            <p className="text-xs text-ink-muted">
              Ask StockPulse Gemini Copilot for reorder checklists, order workflows, or audit guidance.
            </p>
          </div>
        </div>
        <Link to="/ai-assistant" className="shrink-0">
          <Button variant="dark" size="sm" rightIcon={ArrowRight}>
            Open AI Copilot
          </Button>
        </Link>
      </div>
    </div>
  );
}
