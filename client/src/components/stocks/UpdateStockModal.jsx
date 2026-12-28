import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Minus, Plus, AlertCircle, Boxes } from "lucide-react";

import { useUpdateStockMutation } from "../../store/slices/apiSlice";
import { STOCK_CHANGE_TYPES } from "../../utils/constants";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import { Field, Input, Textarea } from "../ui/Input";
import { cn } from "../../utils/cn";

export default function UpdateStockModal({ visible, onHide, product, onSuccess }) {
  const [updateStock, { isLoading }] = useUpdateStockMutation();

  const [changeType, setChangeType] = useState("restock");
  const [direction, setDirection] = useState(1); // 1 = add, -1 = deduct
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");

  const currentQty = Number(product?.stockQuantity) || 0;
  const numericAmount = Number(amount);
  const delta =
    Number.isFinite(numericAmount) && numericAmount > 0
      ? numericAmount * direction
      : 0;
  const projected = useMemo(() => currentQty + delta, [currentQty, delta]);
  const willBeNegative = projected < 0;

  const handleSelectType = (opt) => {
    setChangeType(opt.value);
    setDirection(opt.defaultDirection);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!product || delta === 0 || !Number.isInteger(delta)) {
      toast.error("Enter a positive whole quantity to adjust stock");
      return;
    }
    if (willBeNegative) {
      toast.error("Projected stock cannot drop below 0");
      return;
    }

    try {
      await updateStock({
        productId: product._id,
        changeType,
        quantityChanged: delta,
        reason: reason.trim() || undefined,
        notes: notes.trim() || undefined,
      }).unwrap();

      toast.success(
        `${product.name} updated: ${currentQty} → ${projected} units`
      );
      setAmount("");
      setReason("");
      setNotes("");
      onSuccess?.();
      onHide?.();
    } catch (err) {
      toast.error(err?.data?.message || "Unable to update stock");
    }
  };

  return (
    <Modal
      open={Boolean(visible && product)}
      onClose={onHide}
      title="Update Stock Quantity"
      subtitle={product ? `${product.name} (${product.sku})` : ""}
      icon={Boxes}
      size="md"
    >
      {product && (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Live Before -> After Preview */}
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-pine-900 p-4 text-white">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-white/50">
                Current Stock
              </p>
              <p className="font-mono text-2xl font-bold tabular-nums">
                {currentQty}
              </p>
            </div>
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums",
                  delta > 0
                    ? "bg-emerald-500/20 text-emerald-300"
                    : delta < 0
                    ? "bg-rose-500/20 text-rose-300"
                    : "bg-white/10 text-white/50"
                )}
              >
                {delta > 0 ? `+${delta}` : delta}
              </span>
              <ArrowRight className="mt-1 h-4 w-4 text-white/40" />
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wider text-white/50">
                Projected
              </p>
              <p
                className={cn(
                  "font-mono text-2xl font-bold tabular-nums",
                  willBeNegative ? "text-rose-400" : "text-brand-300"
                )}
              >
                {projected}
              </p>
            </div>
          </div>

          {/* Change Type Pill Selector */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-secondary mb-2">
              Movement Type
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {STOCK_CHANGE_TYPES.map((opt) => {
                const active = changeType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelectType(opt)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-left transition",
                      active
                        ? "border-brand-500 bg-brand-50 text-brand-800 ring-2 ring-brand-500/20"
                        : "border-line bg-white text-ink-secondary hover:border-line-strong"
                    )}
                  >
                    <p className="text-xs font-semibold">{opt.label}</p>
                    <p className="text-[10px] text-ink-muted line-clamp-1">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Direction + Quantity */}
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Adjustment Direction" required>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-surface-subtle p-1">
                <button
                  type="button"
                  onClick={() => setDirection(1)}
                  className={cn(
                    "inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition",
                    direction === 1
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setDirection(-1)}
                  className={cn(
                    "inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition",
                    direction === -1
                      ? "bg-rose-600 text-white shadow-sm"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  <Minus className="h-3.5 w-3.5" />
                  Deduct
                </button>
              </div>
            </Field>

            <Field label="Quantity" htmlFor="stock-qty" required>
              <Input
                id="stock-qty"
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 25"
                className="font-mono"
              />
            </Field>
          </div>

          {willBeNegative && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>Stock quantity cannot drop below zero. Reduce the deduction amount.</span>
            </div>
          )}

          <Field label="Reason" htmlFor="stock-reason" hint="Recommended for audit clarity">
            <Input
              id="stock-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. PO-4410 supplier delivery received"
            />
          </Field>

          <Field label="Notes" htmlFor="stock-notes">
            <Textarea
              id="stock-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional bin number or inspection remark..."
            />
          </Field>

          <div className="flex justify-end gap-2.5 border-t border-line pt-4">
            <Button variant="outline" onClick={onHide} disabled={isLoading}>
              Cancel
            </Button>
            <Button
              type="submit"
              loading={isLoading}
              disabled={delta === 0 || willBeNegative}
            >
              Apply Update
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
