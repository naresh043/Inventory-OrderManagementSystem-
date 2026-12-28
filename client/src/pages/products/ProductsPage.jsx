import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Download,
  LayoutGrid,
  List,
  Package,
  Plus,
  AlertTriangle,
  Wallet,
  Boxes,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";
import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useGetProductsQuery,
  useUpdateProductMutation,
} from "../../store/slices/apiSlice";
import { PRODUCT_CATEGORIES } from "../../utils/constants";
import { exportToCsv, formatCurrency, getStockHealth } from "../../utils/formatters";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { SearchInput, Select } from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Drawer from "../../components/ui/Drawer";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Pagination from "../../components/ui/Pagination";
import StatCard from "../../components/ui/StatCard";
import ProductList from "../../components/products/ProductList";
import ProductForm from "../../components/products/ProductForm";
import ProductDetails from "../../components/products/ProductDetails";
import { cn } from "../../utils/cn";

export default function ProductsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("table");

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: productsRes, isLoading, isFetching } = useGetProductsQuery({
    page,
    limit,
  });
  const [createProduct, { isLoading: creating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: deleting }] = useDeleteProductMutation();

  const rawProducts = useMemo(() => productsRes?.data || [], [productsRes]);
  const pagination = productsRes?.pagination || {
    total: rawProducts.length,
    page,
    limit,
    totalPages: 1,
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rawProducts.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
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
  }, [rawProducts, search, categoryFilter, statusFilter]);

  const summary = useMemo(() => {
    let low = 0;
    let out = 0;
    let units = 0;
    let value = 0;
    rawProducts.forEach((p) => {
      const qty = Number(p.stockQuantity) || 0;
      const threshold = Number(p.reorderLevel) || 10;
      units += qty;
      value += qty * (Number(p.price) || 0);
      if (qty <= 0) out += 1;
      else if (qty < threshold) low += 1;
    });
    return { low, out, units, value };
  }, [rawProducts]);

  const handleCreate = async (payload) => {
    try {
      await createProduct(payload).unwrap();
      toast.success("Product created successfully");
      setCreateOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || "Unable to create product");
    }
  };

  const handleUpdate = async (payload) => {
    if (!editTarget) return;
    try {
      await updateProduct({ id: editTarget._id, data: payload }).unwrap();
      toast.success("Product updated successfully");
      setEditTarget(null);
    } catch (err) {
      toast.error(err?.data?.message || "Unable to update product");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProduct(deleteTarget._id).unwrap();
      toast.success(`${deleteTarget.name} deactivated`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err?.data?.message || "Unable to deactivate product");
    }
  };

  const handleExport = () => {
    exportToCsv(
      `stockpulse-products-page-${page}.csv`,
      [
        { label: "SKU", key: "sku" },
        { label: "Name", key: "name" },
        { label: "Category", key: "category" },
        { label: "Price", key: "price" },
        { label: "Stock Quantity", key: "stockQuantity" },
        { label: "Reorder Level", key: "reorderLevel" },
      ],
      filteredProducts
    );
    toast.success("Products exported to CSV");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catalog Management"
        title="Products"
        subtitle="Track SKUs, unit pricing, reorder thresholds, and real-time stock health across every category."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              leftIcon={Download}
              onClick={handleExport}
              disabled={filteredProducts.length === 0}
            >
              Export CSV
            </Button>
            {isAdmin && (
              <Button size="sm" leftIcon={Plus} onClick={() => setCreateOpen(true)}>
                Add Product
              </Button>
            )}
          </>
        }
      />

      {/* Mini Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Catalog SKUs"
          value={pagination.total}
          sublabel="Active server records"
          icon={Package}
          tone="brand"
        />
        <StatCard
          label="Units (Current Page)"
          value={summary.units}
          sublabel={`Across ${rawProducts.length} shown SKUs`}
          icon={Boxes}
          tone="pine"
          delay={0.04}
        />
        <StatCard
          label="Page Stock Value"
          value={formatCurrency(summary.value)}
          sublabel="Unit price × quantity"
          icon={Wallet}
          tone="info"
          delay={0.08}
        />
        <StatCard
          label="Alerts (Current Page)"
          value={summary.low + summary.out}
          sublabel={`${summary.out} out · ${summary.low} low stock`}
          icon={AlertTriangle}
          tone={summary.low + summary.out > 0 ? "amber" : "success"}
          delay={0.12}
        />
      </div>

      {/* Main Catalog Card */}
      <Card className="overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, SKU, or category..."
              className="sm:w-72"
            />
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-10 sm:w-44"
              options={[
                { label: "All Categories", value: "all" },
                ...PRODUCT_CATEGORIES,
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Filter Pills */}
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

            {/* Table / Grid Toggle */}
            <div className="inline-flex items-center rounded-xl border border-line bg-surface-subtle p-1">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={cn(
                  "rounded-lg p-1.5 transition",
                  viewMode === "table"
                    ? "bg-white text-brand-700 shadow-sm"
                    : "text-ink-muted hover:text-ink"
                )}
                aria-label="Table view"
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "rounded-lg p-1.5 transition",
                  viewMode === "grid"
                    ? "bg-white text-brand-700 shadow-sm"
                    : "text-ink-muted hover:text-ink"
                )}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <ProductList
          products={filteredProducts}
          loading={isLoading || isFetching}
          viewMode={viewMode}
          canEdit={isAdmin}
          canDelete={isAdmin}
          onView={setViewTarget}
          onEdit={setEditTarget}
          onDelete={setDeleteTarget}
          emptyAction={
            isAdmin ? (
              <Button size="sm" leftIcon={Plus} onClick={() => setCreateOpen(true)}>
                Add First Product
              </Button>
            ) : null
          }
        />

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          limit={pagination.limit}
          limitOptions={[5, 10, 25, 50]}
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </Card>

      {/* Create Product Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add New Product"
        subtitle="Create a catalog SKU with pricing and low-stock threshold"
        icon={Package}
        size="lg"
      >
        <ProductForm
          loading={creating}
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
        />
      </Modal>

      {/* Edit Product Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Product"
        subtitle={editTarget ? `Updating ${editTarget.sku}` : ""}
        icon={Package}
        size="lg"
      >
        {editTarget && (
          <ProductForm
            key={editTarget._id}
            initialData={editTarget}
            isEdit
            loading={updating}
            onSubmit={handleUpdate}
            onCancel={() => setEditTarget(null)}
          />
        )}
      </Modal>

      {/* Product Details Drawer */}
      <Drawer
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        title="Product Details"
        subtitle="Inventory metrics & SKU specifications"
        icon={Package}
        size="md"
      >
        <ProductDetails
          product={viewTarget}
          canEdit={isAdmin}
          onEdit={(prod) => {
            setViewTarget(null);
            setEditTarget(prod);
          }}
        />
      </Drawer>

      {/* Deactivate Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title={`Deactivate "${deleteTarget?.name}"?`}
        description="This performs a soft delete so past orders and stock audit logs remain intact while hiding the SKU from active inventory."
        confirmLabel="Deactivate Product"
      />
    </div>
  );
}
