import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Download,
  Eye,
  Plus,
  ShoppingBag,
  Wallet,
  Clock,
  CheckCircle2,
  XCircle,
  Mail,
  Phone,
  Calendar,
  User,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";
import {
  useCreateOrderMutation,
  useGetOrdersQuery,
  useUpdateOrderStatusMutation,
} from "../../store/slices/apiSlice";
import { ORDER_STATUSES, ORDER_STATUS_META } from "../../utils/constants";
import {
  exportToCsv,
  formatCurrency,
  formatDate,
  formatDateTime,
} from "../../utils/formatters";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { SearchInput, Select } from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Drawer from "../../components/ui/Drawer";
import StatCard from "../../components/ui/StatCard";
import { OrderStatusBadge } from "../../components/ui/Badge";
import { TableSkeleton } from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";
import OrderForm from "../../components/orders/OrderForm";
import { cn } from "../../utils/cn";

const TIMELINE_STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"];

export default function OrdersPage() {
  const { user } = useAuth();
  const canManage = user?.role === "admin" || user?.role === "sales";

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const { data: ordersRes, isLoading, isFetching } = useGetOrdersQuery();
  const [createOrder, { isLoading: creating }] = useCreateOrderMutation();
  const [updateOrderStatus, { isLoading: updatingStatus }] =
    useUpdateOrderStatusMutation();

  const orders = useMemo(() => ordersRes?.data || [], [ordersRes]);

  const metrics = useMemo(() => {
    const counts = { all: orders.length };
    let totalRevenue = 0;
    let activeCount = 0;
    let deliveredCount = 0;
    let cancelledCount = 0;

    ORDER_STATUSES.forEach((s) => {
      counts[s] = 0;
    });

    orders.forEach((o) => {
      const s = o.status || "pending";
      counts[s] = (counts[s] || 0) + 1;
      totalRevenue += Number(o.totalAmount) || 0;
      if (s === "pending" || s === "confirmed" || s === "processing") activeCount += 1;
      if (s === "delivered") deliveredCount += 1;
      if (s === "cancelled") cancelledCount += 1;
    });

    return { counts, totalRevenue, activeCount, deliveredCount, cancelledCount };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber?.toLowerCase().includes(q) ||
        o.customerName?.toLowerCase().includes(q) ||
        o.customerEmail?.toLowerCase().includes(q) ||
        o.status?.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / limit));
  const safePage = Math.min(page, totalPages);
  const paginatedOrders = useMemo(
    () => filteredOrders.slice((safePage - 1) * limit, safePage * limit),
    [filteredOrders, safePage, limit]
  );

  const handleCreateOrder = async (payload) => {
    try {
      await createOrder(payload).unwrap();
      toast.success("Order placed and stock updated successfully");
      setCreateOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || "Unable to create order");
    }
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await updateOrderStatus({ id: orderId, status: nextStatus }).unwrap();
      toast.success(`Order moved to ${ORDER_STATUS_META[nextStatus]?.label || nextStatus}`);
      setSelectedOrder((prev) =>
        prev && prev._id === orderId ? { ...prev, status: nextStatus } : prev
      );
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update order status");
    }
  };

  const handleExport = () => {
    exportToCsv(
      "stockpulse-orders.csv",
      [
        { label: "Order #", key: "orderNumber" },
        { label: "Customer Name", key: "customerName" },
        { label: "Customer Email", key: "customerEmail" },
        { label: "Phone", key: "customerPhone" },
        { label: "Items", value: (r) => r.items?.length || 0 },
        { label: "Total Amount", key: "totalAmount" },
        { label: "Status", key: "status" },
        { label: "Date", value: (r) => formatDate(r.orderDate || r.createdAt) },
      ],
      filteredOrders
    );
    toast.success("Orders exported to CSV");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={user?.role === "sales" ? "My Pipeline" : "Order Operations"}
        title="Orders"
        subtitle={
          user?.role === "sales"
            ? "Create and fulfill orders assigned to your sales account with automatic stock deduction."
            : "Monitor customer orders, line-item fulfillment, and pipeline progression across teams."
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              leftIcon={Download}
              onClick={handleExport}
              disabled={filteredOrders.length === 0}
            >
              Export CSV
            </Button>
            {canManage && (
              <Button size="sm" leftIcon={Plus} onClick={() => setCreateOpen(true)}>
                New Order
              </Button>
            )}
          </>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Orders"
          value={orders.length}
          sublabel="In current scope"
          icon={ShoppingBag}
          tone="brand"
        />
        <StatCard
          label="Gross Order Value"
          value={formatCurrency(metrics.totalRevenue)}
          sublabel="Combined order totals"
          icon={Wallet}
          tone="pine"
          delay={0.04}
        />
        <StatCard
          label="In Progress"
          value={metrics.activeCount}
          sublabel="Active fulfillment stages"
          icon={Clock}
          tone="info"
          delay={0.08}
        />
        <StatCard
          label="Delivered"
          value={metrics.deliveredCount}
          sublabel={`${metrics.cancelledCount} cancelled`}
          icon={CheckCircle2}
          tone="success"
          delay={0.12}
        />
      </div>

      {/* Orders Card */}
      <Card className="overflow-hidden">
        {/* Status Filter Strip + Search */}
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: "all", label: "All" },
                ...ORDER_STATUSES.map((s) => ({
                  key: s,
                  label: ORDER_STATUS_META[s].label,
                })),
              ].map((pill) => {
                const active = statusFilter === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => {
                      setStatusFilter(pill.key);
                      setPage(1);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition",
                      active
                        ? "bg-pine-900 text-white border-pine-900 shadow-sm"
                        : "bg-surface-subtle text-ink-secondary border-line hover:bg-surface-muted"
                    )}
                  >
                    <span>{pill.label}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[10px] tabular-nums",
                        active ? "bg-white/20 text-white" : "bg-white text-ink-muted"
                      )}
                    >
                      {metrics.counts[pill.key] || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <SearchInput
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search order #, customer, email..."
              className="md:w-72"
            />
          </div>
        </div>

        {/* Table */}
        {isLoading || isFetching ? (
          <TableSkeleton rows={6} columns={6} />
        ) : paginatedOrders.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No orders found"
            description={
              orders.length === 0
                ? "Place your first customer order to start tracking fulfillment and automatic stock deductions."
                : "No orders match the active filter or search term."
            }
            action={
              canManage ? (
                <Button size="sm" leftIcon={Plus} onClick={() => setCreateOpen(true)}>
                  Create First Order
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-subtle/60 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  <th className="px-5 py-3.5">Order #</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Items</th>
                  <th className="px-4 py-3.5 text-right">Amount</th>
                  <th className="px-4 py-3.5">Order Date</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {paginatedOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="hover:bg-brand-50/35 transition-colors"
                  >
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="font-mono text-xs font-semibold text-brand-700 hover:text-brand-900 underline decoration-brand-200 underline-offset-4"
                      >
                        {order.orderNumber}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 min-w-[180px]">
                      <p className="font-semibold text-ink truncate">
                        {order.customerName}
                      </p>
                      <p className="text-xs text-ink-muted truncate">
                        {order.customerEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-ink-secondary">
                      {order.items?.length || 0} line{" "}
                      {order.items?.length === 1 ? "item" : "items"}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap font-mono text-xs font-semibold text-ink tabular-nums">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-ink-muted">
                      {formatDate(order.orderDate || order.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {canManage ? (
                        <select
                          value={order.status}
                          disabled={updatingStatus}
                          onChange={(e) =>
                            handleStatusChange(order._id, e.target.value)
                          }
                          className="rounded-lg border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink capitalize focus:border-brand-500 focus:outline-none hover:border-brand-300 transition"
                          aria-label={`Change status for ${order.orderNumber}`}
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {ORDER_STATUS_META[s].label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <OrderStatusBadge status={order.status} />
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Button
                        variant="ghost"
                        size="iconSm"
                        onClick={() => setSelectedOrder(order)}
                        aria-label={`Inspect ${order.orderNumber}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filteredOrders.length > 0 && (
          <Pagination
            page={safePage}
            totalPages={totalPages}
            total={filteredOrders.length}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
          />
        )}
      </Card>

      {/* Create Order Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Customer Order"
        subtitle="Multi-item builder with live availability check and auto-deduction"
        icon={ShoppingBag}
        size="lg"
      >
        <OrderForm
          loading={creating}
          onSubmit={handleCreateOrder}
          onCancel={() => setCreateOpen(false)}
        />
      </Modal>

      {/* Order Details Slide-Over Drawer */}
      <Drawer
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder?.orderNumber || "Order Details"}
        subtitle={
          selectedOrder
            ? `Placed on ${formatDateTime(selectedOrder.orderDate || selectedOrder.createdAt)}`
            : ""
        }
        icon={ShoppingBag}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* Status Header & Stepper */}
            <div className="rounded-2xl bg-pine-900 p-5 text-white space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-white/50">
                    Order Total
                  </p>
                  <p className="text-3xl font-display font-bold tabular-nums text-brand-300">
                    {formatCurrency(selectedOrder.totalAmount)}
                  </p>
                </div>
                <OrderStatusBadge status={selectedOrder.status} />
              </div>

              {selectedOrder.status === "cancelled" ? (
                <div className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>This order has been marked as cancelled.</span>
                </div>
              ) : (
                <div className="pt-2">
                  <div className="flex items-center justify-between gap-1">
                    {TIMELINE_STEPS.map((step, idx) => {
                      const currentIdx =
                        ORDER_STATUS_META[selectedOrder.status]?.step ?? 0;
                      const reached = idx <= currentIdx;
                      return (
                        <div key={step} className="flex-1 flex flex-col items-center gap-1.5">
                          <div className="flex w-full items-center">
                            <span
                              className={cn(
                                "h-1 flex-1 rounded-full",
                                idx === 0
                                  ? "bg-transparent"
                                  : reached
                                  ? "bg-brand-400"
                                  : "bg-white/15"
                              )}
                            />
                            <span
                              className={cn(
                                "h-3 w-3 rounded-full border-2 shrink-0",
                                reached
                                  ? "border-brand-300 bg-brand-400 shadow-[0_0_8px_#2dd4bf]"
                                  : "border-white/25 bg-pine-900"
                              )}
                            />
                            <span
                              className={cn(
                                "h-1 flex-1 rounded-full",
                                idx === TIMELINE_STEPS.length - 1
                                  ? "bg-transparent"
                                  : idx < currentIdx
                                  ? "bg-brand-400"
                                  : "bg-white/15"
                              )}
                            />
                          </div>
                          <span
                            className={cn(
                              "text-[10px] font-medium capitalize",
                              reached ? "text-brand-200" : "text-white/40"
                            )}
                          >
                            {step}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Update Status Control */}
            {canManage && (
              <div className="rounded-2xl border border-line bg-surface-subtle/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-ink">
                    Update Fulfillment Status
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    Changes save immediately to the server
                  </p>
                </div>
                <Select
                  value={selectedOrder.status}
                  disabled={updatingStatus}
                  onChange={(e) =>
                    handleStatusChange(selectedOrder._id, e.target.value)
                  }
                  className="sm:w-44 h-9"
                  options={ORDER_STATUSES.map((s) => ({
                    label: ORDER_STATUS_META[s].label,
                    value: s,
                  }))}
                />
              </div>
            )}

            {/* Customer Card */}
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { icon: User, label: "Customer", value: selectedOrder.customerName },
                { icon: Mail, label: "Email", value: selectedOrder.customerEmail },
                {
                  icon: Phone,
                  label: "Phone",
                  value: selectedOrder.customerPhone || "Not provided",
                },
                {
                  icon: Calendar,
                  label: "Created By",
                  value: selectedOrder.createdBy?.name || "System",
                },
              ].map((info) => {
                const Icon = info.icon;
                return (
                  <div
                    key={info.label}
                    className="rounded-xl border border-line bg-white p-3.5 flex items-center gap-3"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] text-ink-muted">{info.label}</p>
                      <p className="truncate text-sm font-semibold text-ink">
                        {info.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Line Items */}
            <div className="rounded-2xl border border-line overflow-hidden bg-white">
              <div className="border-b border-line bg-surface-subtle/60 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Line Items ({selectedOrder.items?.length || 0})
              </div>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line/70 text-ink-muted">
                    <th className="px-4 py-2.5 font-semibold">Product</th>
                    <th className="px-3 py-2.5 text-center font-semibold">Qty</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Price</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60">
                  {(selectedOrder.items || []).map((item, i) => (
                    <tr key={`${item.product}-${i}`}>
                      <td className="px-4 py-3 font-medium text-ink">
                        {item.productName}
                      </td>
                      <td className="px-3 py-3 text-center font-mono">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-ink-muted">
                        {formatCurrency(item.priceAtOrder)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-ink">
                        {formatCurrency(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedOrder.notes && (
              <div className="rounded-2xl border border-line bg-surface-subtle/50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1">
                  Notes
                </p>
                <p className="text-sm text-ink-secondary">{selectedOrder.notes}</p>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
