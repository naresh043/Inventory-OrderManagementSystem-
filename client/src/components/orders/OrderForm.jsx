import { useMemo, useState } from "react";
import {
  User,
  Mail,
  Phone,
  Plus,
  Trash2,
  ShoppingBag,
  AlertCircle,
} from "lucide-react";
import { useGetProductsQuery } from "../../store/slices/apiSlice";
import { formatCurrency } from "../../utils/formatters";
import { validateOrder } from "../../utils/validators";
import { Field, Input, Select, Textarea } from "../ui/Input";
import Button from "../ui/Button";

export default function OrderForm({ loading = false, onSubmit, onCancel }) {
  const { data: productsRes, isLoading: loadingProducts } = useGetProductsQuery({
    page: 1,
    limit: 100,
  });

  const products = useMemo(() => productsRes?.data || [], [productsRes]);
  const productMap = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p._id] = p;
    });
    return map;
  }, [products]);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([{ product: "", quantity: 1 }]);
  const [errors, setErrors] = useState({});

  const updateItem = (idx, key, value) => {
    setItems((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [key]: value } : row))
    );
    if (errors.items) setErrors((prev) => ({ ...prev, items: undefined }));
  };

  const addItem = () => {
    setItems((prev) => [...prev, { product: "", quantity: 1 }]);
  };

  const removeItem = (idx) => {
    setItems((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== idx)));
  };

  // Compute totals & check stock warnings
  const { grandTotal, stockIssue } = useMemo(() => {
    let total = 0;
    const requestedPerProduct = {};
    items.forEach((row) => {
      const prod = productMap[row.product];
      const qty = Number(row.quantity) || 0;
      if (prod && qty > 0) {
        total += prod.price * qty;
        requestedPerProduct[prod._id] = (requestedPerProduct[prod._id] || 0) + qty;
      }
    });

    let issue = "";
    for (const [prodId, reqQty] of Object.entries(requestedPerProduct)) {
      const prod = productMap[prodId];
      if (prod && reqQty > prod.stockQuantity) {
        issue = `Insufficient stock for ${prod.name}: requested ${reqQty}, available ${prod.stockQuantity}.`;
        break;
      }
    }

    return { grandTotal: total, stockIssue: issue };
  }, [items, productMap]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim() || undefined,
      notes: notes.trim() || undefined,
      items: items.map((row) => ({
        product: row.product,
        quantity: Number(row.quantity),
      })),
    };

    const errs = validateOrder(payload);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    if (stockIssue) {
      setErrors((prev) => ({ ...prev, items: stockIssue }));
      return;
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Customer Section */}
      <div className="space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700">
          Customer Details
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field
            label="Customer Name"
            htmlFor="order-cname"
            error={errors.customerName}
            required
          >
            <Input
              id="order-cname"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (errors.customerName)
                  setErrors((p) => ({ ...p, customerName: undefined }));
              }}
              placeholder="e.g. Aarav Mehta"
              leftIcon={User}
              error={errors.customerName}
            />
          </Field>

          <Field
            label="Customer Email"
            htmlFor="order-cemail"
            error={errors.customerEmail}
            required
          >
            <Input
              id="order-cemail"
              type="email"
              value={customerEmail}
              onChange={(e) => {
                setCustomerEmail(e.target.value);
                if (errors.customerEmail)
                  setErrors((p) => ({ ...p, customerEmail: undefined }));
              }}
              placeholder="aarav@company.com"
              leftIcon={Mail}
              error={errors.customerEmail}
            />
          </Field>
        </div>

        <Field
          label="Phone Number"
          htmlFor="order-cphone"
          error={errors.customerPhone}
          hint="Optional contact for delivery updates"
        >
          <Input
            id="order-cphone"
            value={customerPhone}
            onChange={(e) => {
              setCustomerPhone(e.target.value);
              if (errors.customerPhone)
                setErrors((p) => ({ ...p, customerPhone: undefined }));
            }}
            placeholder="+91 98765 43210"
            leftIcon={Phone}
            error={errors.customerPhone}
          />
        </Field>
      </div>

      {/* Line Items Section */}
      <div className="space-y-3 border-t border-line pt-4">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700">
            Order Line Items
          </p>
          <Button
            type="button"
            variant="secondary"
            size="xs"
            leftIcon={Plus}
            onClick={addItem}
          >
            Add Item
          </Button>
        </div>

        {loadingProducts ? (
          <div className="h-16 rounded-xl skeleton-shimmer" />
        ) : (
          <div className="space-y-2.5">
            {items.map((row, idx) => {
              const selectedProd = productMap[row.product];
              const lineSubtotal =
                selectedProd && Number(row.quantity) > 0
                  ? selectedProd.price * Number(row.quantity)
                  : 0;

              return (
                <div
                  key={idx}
                  className="rounded-xl border border-line bg-surface-subtle/60 p-3 space-y-2"
                >
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="flex-1 min-w-0">
                      <Select
                        value={row.product}
                        onChange={(e) => updateItem(idx, "product", e.target.value)}
                        placeholder="Select a product..."
                        options={products.map((p) => ({
                          label: `${p.name} (${p.stockQuantity} in stock · ${formatCurrency(p.price)})`,
                          value: p._id,
                          disabled: p.stockQuantity <= 0,
                        }))}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min={1}
                        step={1}
                        value={row.quantity}
                        onChange={(e) => updateItem(idx, "quantity", e.target.value)}
                        className="w-24 text-center font-mono"
                        aria-label="Quantity"
                      />
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        disabled={items.length === 1}
                        className="rounded-xl border border-line bg-white p-2.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 disabled:opacity-35 transition"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {selectedProd && (
                    <div className="flex items-center justify-between text-xs px-1">
                      <span className="text-ink-muted font-mono">
                        {selectedProd.sku} · Available:{" "}
                        <strong
                          className={
                            selectedProd.stockQuantity < Number(row.quantity)
                              ? "text-rose-600"
                              : "text-emerald-700"
                          }
                        >
                          {selectedProd.stockQuantity}
                        </strong>
                      </span>
                      <span className="font-mono font-semibold text-ink tabular-nums">
                        {formatCurrency(lineSubtotal)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {(errors.items || stockIssue) && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errors.items || stockIssue}</span>
          </div>
        )}
      </div>

      {/* Notes */}
      <Field label="Order Notes" htmlFor="order-notes">
        <Textarea
          id="order-notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional packaging instructions or delivery preference..."
        />
      </Field>

      {/* Grand Total & Submit */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-pine-900 p-4 text-white">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-white/55">
            Estimated Order Total
          </p>
          <p className="font-display text-2xl font-bold tabular-nums text-brand-300">
            {formatCurrency(grandTotal)}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
              className="border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            loading={loading}
            disabled={Boolean(stockIssue)}
            leftIcon={ShoppingBag}
            className="bg-brand-500 hover:bg-brand-400 text-pine-950 font-semibold"
          >
            Place Order
          </Button>
        </div>
      </div>
    </form>
  );
}
