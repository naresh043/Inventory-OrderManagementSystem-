import { useRef, useState } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";

import { useUpdateApiMutation } from "../../store/slices/apiSlice";

const changeTypes = [
  { label: "Restock", value: "restock" },
  { label: "Sale", value: "sale" },
  { label: "Damage", value: "damage" },
  { label: "Adjustment", value: "adjustment" },
  { label: "Return", value: "return" },
];

const UpdateStockModal = ({ visible, onHide, product, onSuccess }) => {
  const [updateStock, { isLoading }] = useUpdateApiMutation();

  const toast = useRef(null);

  const [form, setForm] = useState({
    changeType: null,
    quantityChanged: 0,
    reason: "",
  });

  const submitHandler = async () => {
    const qty = Number(form.quantityChanged);
    if (!form.changeType || !Number.isFinite(qty) || qty === 0) {
      toast.current?.show({
        severity: "warn",
        summary: "Validation Error",
        detail: "Please select a change type and enter a non-zero quantity",
        life: 3000,
      });
      return;
    }

    try {
      await updateStock({
        url: "/stock/update",
        data: {
          productId: product._id,
          ...form,
        },
      }).unwrap();

      toast.current?.show({
        severity: "success",
        summary: "Stock Updated",
        detail: "Stock quantity updated successfully",
        life: 3000,
      });

      onSuccess();
      setTimeout(() => onHide(), 1000);
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Update Failed",
        detail: error?.data?.message || "Unable to update stock",
        life: 3000,
      });
    }
  };

  if (!product) return null;

  return (
    <>
      <Toast ref={toast} position="top-right" />
      <Dialog
        header="Update Stock"
        visible={visible}
        onHide={onHide}
        style={{ width: "420px" }}
        modal
      >
        <div className="space-y-4">
          <InputText value={product.name} disabled />

          <Dropdown
            value={form.changeType}
            options={changeTypes}
            onChange={(e) => setForm({ ...form, changeType: e.value })}
            placeholder="Select Change Type"
            className="w-full"
          />

          <InputNumber
            value={form.quantityChanged}
            onValueChange={(e) =>
              setForm({ ...form, quantityChanged: e.value })
            }
            placeholder="Quantity (+ / -)"
            className="w-full"
          />

          <InputText
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            placeholder="Reason (optional)"
            className="w-full"
          />

          <div className="flex justify-end gap-2">
            <Button label="Cancel" outlined onClick={onHide} />
            <Button
              label="Update"
              loading={isLoading}
              onClick={submitHandler}
            />
          </div>
        </div>
      </Dialog>
    </>
  );
};

export default UpdateStockModal;
