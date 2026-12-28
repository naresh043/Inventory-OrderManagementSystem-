import { useState } from "react";
import { User, Mail, Lock, CheckCircle2 } from "lucide-react";
import { Field, Input, PasswordInput } from "../ui/Input";
import Button from "../ui/Button";
import { ROLE_META, ROLE_OPTIONS } from "../../utils/constants";
import { validateUserCreate } from "../../utils/validators";
import { cn } from "../../utils/cn";

export default function UserForm({
  initialData = {},
  isEdit = false,
  loading = false,
  onSubmit,
  onCancel,
}) {
  const [formData, setFormData] = useState({
    id: initialData?.id,
    name: initialData?.name || "",
    email: initialData?.email || "",
    password: "",
    role: initialData?.role || "viewer",
  });
  const [errors, setErrors] = useState({});

  const setField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isEdit) {
      const errs = validateUserCreate(formData);
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }
      onSubmit({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
      });
      return;
    }

    onSubmit({ id: formData.id, role: formData.role });
  };

  const selectedMeta = ROLE_META[formData.role] || ROLE_META.viewer;
  const unchanged = isEdit && formData.role === initialData?.role;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Full Name" htmlFor="user-name" error={errors.name} required>
          <Input
            id="user-name"
            disabled={isEdit}
            value={formData.name}
            onChange={(e) => setField("name", e.target.value)}
            placeholder="e.g. Priya Sharma"
            leftIcon={User}
            error={errors.name}
          />
        </Field>

        <Field label="Work Email" htmlFor="user-email" error={errors.email} required>
          <Input
            id="user-email"
            type="email"
            disabled={isEdit}
            value={formData.email}
            onChange={(e) => setField("email", e.target.value)}
            placeholder="priya@company.com"
            leftIcon={Mail}
            error={errors.email}
          />
        </Field>
      </div>

      {!isEdit && (
        <Field
          label="Temporary Password"
          htmlFor="user-password"
          error={errors.password}
          hint="Minimum 6 characters; share securely with the team member"
          required
        >
          <PasswordInput
            id="user-password"
            value={formData.password}
            onChange={(e) => setField("password", e.target.value)}
            placeholder="Enter password (min 6 chars)"
            leftIcon={Lock}
            error={errors.password}
          />
        </Field>
      )}

      {/* Visual Role Selector */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-secondary mb-2">
          Assign Role <span className="text-rose-500">*</span>
        </p>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {ROLE_OPTIONS.map((opt) => {
            const meta = ROLE_META[opt.value];
            const active = formData.role === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setField("role", opt.value)}
                className={cn(
                  "rounded-xl border p-3 text-left transition",
                  active
                    ? "border-brand-500 bg-brand-50/70 ring-2 ring-brand-500/20"
                    : "border-line bg-white hover:border-line-strong"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink">{meta.label}</span>
                  <span
                    className={cn(
                      "h-2.5 w-2.5 rounded-full",
                      active ? meta.dotClass : "bg-surface-muted"
                    )}
                  />
                </div>
                <p className="mt-1 text-[11px] text-ink-muted line-clamp-1">
                  {meta.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Permission Preview */}
      <div className="rounded-xl border border-line bg-surface-subtle/60 p-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mb-2">
          {selectedMeta.label} Access Preview
        </p>
        <ul className="space-y-1.5">
          {selectedMeta.permissions.slice(0, 3).map((perm) => (
            <li key={perm} className="flex items-center gap-2 text-xs text-ink-secondary">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>{perm}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
        {onCancel && (
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={loading} disabled={unchanged}>
          {isEdit ? "Update Role" : "Create Account"}
        </Button>
      </div>
    </form>
  );
}
