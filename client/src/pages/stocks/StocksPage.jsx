import { useMemo, useState } from "react";
import { toast } from "sonner";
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
  Boxes,
  History,
  BarChart3,
  AlertTriangle,
  Package,
  Download,
  Activity,
} from "lucide-react";

import {
  useGetProductsQuery,
  useGetStockLogsQuery,
} from "../../store/slices/apiSlice";
import { STOCK_CHANGE_META, STOCK_CHANGE_TYPES } from "../../utils/constants";
import { exportToCsv, formatDateTime } from "../../utils/formatters";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { SearchInput, Select } from "../../components/ui/Input";
import Tabs from "../../components/ui/Tabs";
import StatCard from "../../components/ui/StatCard";
import EmptyState from "../../components/ui/EmptyState";
import CurrentStockTable from "../../components/stocks/CurrentStockTable";
import StockHistoryTable from "../../components/stocks/StockHistoryTable";
import { cn } from "../../utils/cn";

export default function StocksPage() {
  const [activeTab, setActiveTab] = useState("current");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [changeTypeFilter, setChangeTypeFilter] = useState("all");

  const { data: productsRes } = useGetProductsQuery({ page: 1, limit: 100 });
  const { data: logsRes } = useGetStockLogsQuery();

  const products = useMemo(() => productsRes?.data || [], [productsRes]);
  const logs = useMemo(() => logsRes?.data || [], [logsRes]);

  const metrics = useMemo(() => {
    let totalUnits = 0;
    let low = 0;
    let out = 0;
    products.forEach((p) => {
      const qty = Number(p.stockQuantity) || 0;
      const threshold = Number(p.reorderLevel) || 10;
      totalUnits += qty;
      if (qty <= 0) out += 1;
      else if (qty < threshold) low += 1;
    });
    return { totalUnits, low, out };
  }, [products]);

  const analytics = useMemo(() => {
    const byType = {};
    let totalAdded = 0;
    let totalDeducted = 0;

    logs.forEach((l) => {
      const t = l.changeType || "adjustment";
      const delta = Number(l.quantityChanged) || 0;
      byType[t] = (byType[t] || 0) + 1;
      if (delta > 0) totalAdded += delta;
      else totalDeducted += Math.abs(delta);
    });

    return {
      byType: Object.entries(byType).map(([type, count]) => ({
        name: STOCK_CHANGE_META[type]?.label || type,
        count,
        color: STOCK_CHANGE_META[type]?.chartColor || "#0d9488",
      })),
      flow: [
        { name: "Units Added", units: totalAdded, color: "#059669" },
        { name: "Units Deducted", units: totalDeducted, color: "#e11d48" },
      ],
    };
  }, [logs]);

  const handleExportLogs = () => {
    exportToCsv(
      "stockpulse-movement-logs.csv",
      [
        { label: "Timestamp", value: (r) => formatDateTime(r.createdAt) },
        { label: "Product", key: "productName" },
        { label: "Type", key: "changeType" },
        { label: "Before", key: "quantityBefore" },
        { label: "Change", key: "quantityChanged" },
        { label: "After", key: "quantityAfter" },
        { label: "Reason", key: "reason" },
        { label: "Performed By", value: (r) => r.performedBy?.name || "System" },
      ],
      logs
    );
    toast.success("Stock movement logs exported");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Warehouse Control"
        title="Stock & Audit Ledger"
        subtitle="Adjust shelf inventory levels with live projections and inspect every immutable stock movement."
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={Download}
            onClick={handleExportLogs}
            disabled={logs.length === 0}
          >
            Export Audit Logs
          </Button>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Active SKUs"
          value={productsRes?.pagination?.total ?? products.length}
          sublabel="Monitored inventory items"
          icon={Package}
          tone="pine"
        />
        <StatCard
          label="Units On Hand"
          value={metrics.totalUnits}
          sublabel="Across active catalog"
          icon={Boxes}
          tone="brand"
          delay={0.04}
        />
        <StatCard
          label="Low / Out Alerts"
          value={metrics.low + metrics.out}
          sublabel={`${metrics.out} out · ${metrics.low} low stock`}
          icon={AlertTriangle}
          tone={metrics.low + metrics.out > 0 ? "amber" : "success"}
          delay={0.08}
        />
        <StatCard
          label="Audit Events"
          value={logs.length}
          sublabel="Immutable ledger entries"
          icon={Activity}
          tone="info"
          delay={0.12}
        />
      </div>

      {/* Tabs & Content Card */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <Tabs
              layoutId="stock-tabs"
              activeKey={activeTab}
              onChange={setActiveTab}
              items={[
                { key: "current", label: "Current Stock", icon: Boxes },
                {
                  key: "history",
                  label: "Movement History",
                  icon: History,
                  count: logs.length,
                },
                { key: "analytics", label: "Analytics", icon: BarChart3 },
              ]}
            />

            {activeTab !== "analytics" && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                {activeTab === "current" ? (
                  <div className="inline-flex items-center rounded-xl border border-line bg-surface-subtle p-1">
                    {[
                      { key: "all", label: "All" },
                      { key: "healthy", label: "Healthy" },
                      { key: "low", label: "Low" },
                      { key: "out", label: "Out" },
                    ].map((pill) => (
                      <button
                        key={pill.key}
                        type="button"
                        onClick={() => setStatusFilter(pill.key)}
                        className={cn(
                          "rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                          statusFilter === pill.key
                            ? "bg-white text-ink shadow-sm"
                            : "text-ink-muted hover:text-ink"
                        )}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <Select
                    value={changeTypeFilter}
                    onChange={(e) => setChangeTypeFilter(e.target.value)}
                    className="h-10 sm:w-40"
                    options={[
                      { label: "All Types", value: "all" },
                      ...STOCK_CHANGE_TYPES.map((t) => ({
                        label: t.label,
                        value: t.value,
                      })),
                    ]}
                  />
                )}

                <SearchInput
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    activeTab === "current"
                      ? "Search product or SKU..."
                      : "Search product, reason..."
                  }
                  className="sm:w-56"
                />
              </div>
            )}
          </div>
        </div>

        {activeTab === "current" && (
          <CurrentStockTable globalFilter={search} statusFilter={statusFilter} />
        )}

        {activeTab === "history" && (
          <StockHistoryTable
            globalFilter={search}
            changeTypeFilter={changeTypeFilter}
          />
        )}

        {activeTab === "analytics" && (
          <div className="grid lg:grid-cols-2 gap-6 p-6">
            <Card className="shadow-none">
              <CardHeader
                title="Movements by Type"
                subtitle="Distribution across restock, sale, return, adjustment & damage"
              />
              <CardContent>
                {analytics.byType.length === 0 ? (
                  <EmptyState
                    compact
                    icon={BarChart3}
                    title="No movement logs yet"
                    description="Charts populate once stock adjustments or orders are logged."
                  />
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={analytics.byType}
                            dataKey="count"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={56}
                            outerRadius={88}
                            paddingAngle={3}
                            stroke="none"
                          >
                            {analytics.byType.map((entry) => (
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
                    <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs">
                      {analytics.byType.map((entry) => (
                        <span key={entry.name} className="inline-flex items-center gap-1.5 text-ink-secondary">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: entry.color }}
                          />
                          {entry.name} ({entry.count})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-none">
              <CardHeader
                title="Net Unit Flow"
                subtitle="Total inbound vs. outbound units recorded in audit history"
              />
              <CardContent>
                {logs.length === 0 ? (
                  <EmptyState
                    compact
                    icon={Activity}
                    title="No unit flow yet"
                    description="Inbound and outbound unit totals appear after your first stock update."
                  />
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.flow} barSize={64}>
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
                        <Bar dataKey="units" name="Units" radius={[12, 12, 0, 0]}>
                          {analytics.flow.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </Card>
    </div>
  );
}
