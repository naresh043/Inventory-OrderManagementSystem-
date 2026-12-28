import { useState } from "react";
import { Package, Hash, Tag, IndianRupee, Boxes, AlertTriangle, Sparkles } from "lucide-react";
import { Field, Input, Select, Textarea } from "../ui/Input";
import Button from "../ui/Button";
import { PRODUCT_CATEGORIES } from "../../utils/constants";
import { validateProduct } from "../../utils/validators";

const generateSku = () => {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const stamp = String(Date.now()).slice(-4);
  return `SKU-${stamp}-${rand}`;
};

export default function ProductForm({
  initialData = {},
  isEdit = false,
  loading = false,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState({
    name: initialData.name || "",
    sku: initialData.sku || generateSku(),
    category: initialData.category || "Electronics",
    price: initialData.price ?? "",
    stock: initialData.stockQuantity ?? initialData.stock ?? "",
    reorderLevel: initialData.reorderLevel ?? 10,
    description: initialData.description || "",
  });

  const [errors, setErrors] = useState({});

  const setField = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateProduct(values);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    onSubmit({
      name: values.name.trim(),
      sku: values.sku.trim().toUpperCase() || generateSku(),
      category: values.category,
      price: Number(values.price),
      stockQuantity: Number(values.stock),
      reorderLevel: values.reorderLevel === "" ? 10 : Number(values.reorderLevel),
      description: values.description.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Product Name" htmlFor="prod-name" error={errors.name} required>
        <Input
          id="prod-name"
          value={values.name}
          onChange={(e) => setField("name", e.target.value)}
          placeholder="e.g. Ergonomic Wireless Mouse"
          leftIcon={Package}
          error={errors.name}
        />
      </Field>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="SKU Code" htmlFor="prod-sku" hint="Auto-uppercase unique identifier">
          <Input
            id="prod-sku"
            value={values.sku}
            disabled={isEdit}
            onChange={(e) => setField("sku", e.target.value.toUpperCase())}
            placeholder="SKU-1042-AX"
            leftIcon={Hash}
            className="font-mono"
            rightSlot={
              !isEdit ? (
                <button
                  type="button"
                  onClick={() => setField("sku", generateSku())}
                  className="rounded-md p-1 text-brand-700 hover:bg-brand-50 transition"
                  title="Generate new SKU"
                  aria-label="Generate SKU"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </button>
              ) : null
            }
          />
        </Field>

        <Field label="Category" htmlFor="prod-category" error={errors.category} required>
          <Select
            id="prod-category"
            value={values.category}
            onChange={(e) => setField("category", e.target.value)}
            options={PRODUCT_CATEGORIES}
            leftIcon={Tag}
            error={errors.category}
          />
        </Field>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Unit Price (₹)" htmlFor="prod-price" error={errors.price} required>
          <Input
            id="prod-price"
            type="number"
            min="0.01"
            step="any"
            value={values.price}
            onChange={(e) => setField("price", e.target.value)}
            placeholder="1499"
            leftIcon={IndianRupee}
            error={errors.price}
          />
        </Field>

        <Field label="Stock Qty" htmlFor="prod-stock" error={errors.stock} required>
          <Input
            id="prod-stock"
            type="number"
            min="0"
            step="1"
            value={values.stock}
            onChange={(e) => setField("stock", e.target.value)}
            placeholder="50"
            leftIcon={Boxes}
            error={errors.stock}
          />
        </Field>

        <Field label="Reorder Level" htmlFor="prod-reorder" error={errors.reorderLevel}>
          <Input
            id="prod-reorder"
            type="number"
            min="0"
            step="1"
            value={values.reorderLevel}
            onChange={(e) => setField("reorderLevel", e.target.value)}
            placeholder="10"
            leftIcon={AlertTriangle}
            error={errors.reorderLevel}
          />
        </Field>
      </div>

      <Field label="Description" htmlFor="prod-desc" hint="Optional specification or storage note">
        <Textarea
          id="prod-desc"
          rows={3}
          value={values.description}
          onChange={(e) => setField("description", e.target.value)}
          placeholder="Add supplier specs, dimensions, or bin location notes..."
        />
      </Field>

      <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
        {onCancel && (
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={loading}>
          {isEdit ? "Save Changes" : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
