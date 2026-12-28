import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Mail,
  User,
  Eye,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import api from "../api/axiosConfig";
import BrandLogo from "../components/common/BrandLogo";
import Button from "../components/ui/Button";
import { Field, Input, PasswordInput } from "../components/ui/Input";
import { validateSignup } from "../utils/validators";
import { cn } from "../utils/cn";

const getPasswordStrength = (pwd = "") => {
  if (!pwd) return { score: 0, label: "", color: "bg-surface-muted" };
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
  const levels = [
    { label: "Too short", color: "bg-rose-500" },
    { label: "Weak", color: "bg-rose-500" },
    { label: "Fair", color: "bg-amber-500" },
    { label: "Strong", color: "bg-emerald-500" },
    { label: "Very strong", color: "bg-brand-500" },
  ];
  return { score, ...levels[score] };
};

export default function SignupPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const strength = useMemo(
    () => getPasswordStrength(values.password),
    [values.password]
  );

  const handleChange = (key, val) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const errs = validateSignup(values);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/auth/signup", {
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });

      login(res.data);
      toast.success("Account created! Welcome to StockPulse.");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const msg =
        (typeof err === "string" ? err : err?.response?.data?.message) ||
        "Unable to create account. Email may already be registered.";
      setServerError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-canvas">
      {/* Left Brand Panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-pine-900 p-12 text-white">
        <div className="pointer-events-none absolute inset-0 bg-pine-grid opacity-45" aria-hidden="true" />
        <div
          className="pointer-events-none absolute top-16 -right-16 h-80 w-80 rounded-full bg-brand-500/20 blur-[100px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-amber-400/15 blur-[90px]"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/">
            <BrandLogo dark size="md" subtitle="Operations Suite" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-white/75 hover:bg-white/[0.12] hover:text-white transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Safe Onboarding by Default
          </span>
          <h1 className="text-4xl font-display font-bold tracking-tight leading-[1.12]">
            Start exploring StockPulse in seconds.
          </h1>
          <p className="text-sm text-white/65 leading-relaxed">
            New self-registered accounts automatically begin with read-only{" "}
            <strong className="text-white">Viewer</strong> permissions to protect live inventory data. Administrators can upgrade your role at any time.
          </p>

          <ul className="space-y-3 pt-2">
            {[
              "Inspect live executive dashboard metrics & alerts",
              "Browse full active product catalog with search & filters",
              "View customer order pipeline status read-only",
              "Ask the role-scoped Gemini AI Operations Copilot",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-white/80">
                <CheckCircle2 className="h-4.5 w-4.5 text-brand-400 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-white/40">
          © {new Date().getFullYear()} StockPulse · Secure Inventory &amp; Order OS
        </p>
      </div>

      {/* Right Signup Form */}
      <div className="flex flex-col items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[460px]">
          <div className="flex items-center justify-between lg:hidden mb-8">
            <Link to="/">
              <BrandLogo size="md" subtitle="Operations Suite" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-brand-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-3xl border border-line bg-white p-7 sm:p-9 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-start justify-between gap-3 mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                  Get Started
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-[26px] font-display font-bold tracking-tight text-ink">
                  Create your account
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shrink-0">
                <Eye className="h-3 w-3" />
                Viewer
              </span>
            </div>

            {serverError && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Full Name" htmlFor="signup-name" error={errors.name} required>
                <Input
                  id="signup-name"
                  value={values.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. Naresh Kumar"
                  leftIcon={User}
                  error={errors.name}
                />
              </Field>

              <Field label="Work Email" htmlFor="signup-email" error={errors.email} required>
                <Input
                  id="signup-email"
                  type="email"
                  value={values.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="name@company.com"
                  leftIcon={Mail}
                  error={errors.email}
                />
              </Field>

              <Field label="Password" htmlFor="signup-password" error={errors.password} required>
                <PasswordInput
                  id="signup-password"
                  value={values.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  placeholder="Minimum 6 characters"
                  leftIcon={Lock}
                  error={errors.password}
                />
                {values.password && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex flex-1 gap-1">
                      {[1, 2, 3, 4].map((seg) => (
                        <span
                          key={seg}
                          className={cn(
                            "h-1.5 flex-1 rounded-full transition-colors",
                            strength.score >= seg ? strength.color : "bg-surface-muted"
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-ink-muted">
                      {strength.label}
                    </span>
                  </div>
                )}
              </Field>

              <Field
                label="Confirm Password"
                htmlFor="signup-confirm"
                error={errors.confirmPassword}
                required
              >
                <PasswordInput
                  id="signup-confirm"
                  value={values.confirmPassword}
                  onChange={(e) => handleChange("confirmPassword", e.target.value)}
                  placeholder="Re-enter your password"
                  leftIcon={Lock}
                  error={errors.confirmPassword}
                />
              </Field>

              <Button
                type="submit"
                size="lg"
                loading={loading}
                rightIcon={ArrowRight}
                className="w-full mt-2 bg-brand-600 hover:bg-brand-700 text-white shadow-md"
              >
                {loading ? "Creating account..." : "Create Account"}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-line text-center">
              <p className="text-sm text-ink-muted">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-brand-700 hover:text-brand-800 underline underline-offset-4"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
