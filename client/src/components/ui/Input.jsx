import { forwardRef, useState } from "react";
import { Eye, EyeOff, Search, X, ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";

export function Field({ label, htmlFor, error, hint, required, className, children }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-secondary flex items-center gap-1"
        >
          <span>{label}</span>
          {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef(function Input(
  { className, leftIcon: LeftIcon, rightSlot, error, ...props },
  ref
) {
  return (
    <div className="relative w-full">
      {LeftIcon && (
        <LeftIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
      )}
      <input
        ref={ref}
        className={cn(
          "h-10.5 w-full rounded-xl border bg-white px-3.5 text-sm text-ink placeholder:text-ink-subtle",
          "transition-all duration-150",
          "focus:border-brand-500 focus:ring-3 focus:ring-brand-500/15 focus:outline-none",
          "disabled:bg-surface-subtle disabled:text-ink-muted disabled:cursor-not-allowed",
          error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15" : "border-line hover:border-line-strong",
          LeftIcon && "pl-10",
          rightSlot && "pr-10",
          className
        )}
        {...props}
      />
      {rightSlot && (
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center">
          {rightSlot}
        </div>
      )}
    </div>
  );
});

export const PasswordInput = forwardRef(function PasswordInput(
  { className, leftIcon, error, ...props },
  ref
) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      ref={ref}
      type={visible ? "text" : "password"}
      leftIcon={leftIcon}
      error={error}
      className={className}
      rightSlot={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="rounded-lg p-1 text-ink-subtle hover:bg-surface-subtle hover:text-ink transition"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      }
      {...props}
    />
  );
});

export const Textarea = forwardRef(function Textarea(
  { className, error, rows = 3, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle",
        "transition-all duration-150 resize-y",
        "focus:border-brand-500 focus:ring-3 focus:ring-brand-500/15 focus:outline-none",
        "disabled:bg-surface-subtle disabled:text-ink-muted disabled:cursor-not-allowed",
        error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15" : "border-line hover:border-line-strong",
        className
      )}
      {...props}
    />
  );
});

export const Select = forwardRef(function Select(
  {
    className,
    wrapperClassName,
    leftIcon: LeftIcon,
    error,
    options = [],
    placeholder,
    children,
    ...props
  },
  ref
) {
  return (
    <div className={cn("relative w-full", wrapperClassName, className?.match(/(?:^|\s)(?:sm:|md:|lg:|xl:)?w-\S+/g))}>
      {LeftIcon && (
        <LeftIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
      )}
      <select
        ref={ref}
        style={{ WebkitAppearance: "none", MozAppearance: "none", appearance: "none" }}
        className={cn(
          "h-10.5 w-full appearance-none rounded-xl border bg-white px-3.5 pr-9 text-sm text-ink",
          "transition-all duration-150",
          "focus:border-brand-500 focus:ring-3 focus:ring-brand-500/15 focus:outline-none",
          "disabled:bg-surface-subtle disabled:text-ink-muted disabled:cursor-not-allowed",
          error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15" : "border-line hover:border-line-strong",
          LeftIcon && "pl-10",
          className,
          "w-full sm:w-full md:w-full lg:w-full xl:w-full"
        )}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.length > 0
          ? options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))
          : children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
    </div>
  );
});

export function SearchInput({ value, onChange, onClear, placeholder = "Search...", className }) {
  return (
    <Input
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      leftIcon={Search}
      className={cn("h-10", className)}
      rightSlot={
        value ? (
          <button
            type="button"
            onClick={() => (onClear ? onClear() : onChange?.({ target: { value: "" } }))}
            className="rounded-md p-1 text-ink-subtle hover:bg-surface-subtle hover:text-ink transition"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null
      }
    />
  );
}
