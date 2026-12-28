import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Boxes,
  ShoppingBag,
  AlertCircle,
  Copy,
  Check,
  Play,
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import api from "../api/axiosConfig";
import { DEMO_CREDENTIALS } from "../demo/demoData";
import { isDemoCredential } from "../demo/demoStore";
import BrandLogo from "../components/common/BrandLogo";
import Button from "../components/ui/Button";
import { Field, Input, PasswordInput } from "../components/ui/Input";

const Login = () => {
  const { login, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(
    () => localStorage.getItem("sp_last_email") || ""
  );
  const [password, setPassword] = useState("");
  const [rememberEmail, setRememberEmail] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedField, setCopiedField] = useState("");

  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const handleLaunchDemo = () => {
    enterDemoMode("admin");
    toast.success("Entered Interactive Demo Sandbox as Admin");
    navigate("/dashboard", { replace: true });
  };

  const handleFillDemo = () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setError("");
    toast.info("Demo credentials filled — click Sign In to explore!");
  };

  const handleCopy = async (field, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(""), 1500);
    } catch {
      toast.error("Unable to copy");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    // Intercept dedicated demo credentials into isolated browser sandbox
    if (isDemoCredential(email, password)) {
      handleLaunchDemo();
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      if (rememberEmail) {
        localStorage.setItem("sp_last_email", email.trim());
      } else {
        localStorage.removeItem("sp_last_email");
      }

      login(res.data);
      toast.success(`Welcome back, ${res.data?.user?.name || "Operator"}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg =
        (typeof err === "string" ? err : err?.response?.data?.message) ||
        "Invalid email or password";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-canvas">
      {/* ================= LEFT BRAND SHOWCASE PANEL ================= */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-pine-900 p-12 text-white">
        <div className="pointer-events-none absolute inset-0 bg-pine-grid opacity-45" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-brand-500/25 blur-[100px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-10 -right-20 h-72 w-72 rounded-full bg-amber-500/15 blur-[90px]"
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

        <div className="relative z-10 max-w-md space-y-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-300 mb-5">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Enterprise RBAC Access
            </span>
            <h1 className="text-4xl font-display font-bold tracking-tight leading-[1.12]">
              Clarity over every product, order, and shelf.
            </h1>
            <p className="mt-4 text-sm text-white/65 leading-relaxed">
              Sign in with your assigned role to access dashboards, manage orders, audit stock levels, and collaborate with the Gemini AI Copilot.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                icon: ShieldCheck,
                title: "Role-Scoped Security",
                desc: "Protected JWT sessions tailored for Admin, Sales, Warehouse, and Viewer.",
              },
              {
                icon: ShoppingBag,
                title: "Real-Time Fulfillment",
                desc: "Orders automatically verify availability and record stock deductions.",
              },
              {
                icon: Boxes,
                title: "Traceable Movement Logs",
                desc: "Every adjustment captures before/after counts, reason, and operator.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/[0.09] bg-white/[0.04] p-4 backdrop-blur-sm"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300 border border-brand-400/20">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs text-white/55">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/40">
          © {new Date().getFullYear()} StockPulse · Secure Inventory &amp; Order OS
        </p>
      </div>

      {/* ================= RIGHT AUTH FORM ================= */}
      <div className="flex flex-col items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[440px]">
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
            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                Welcome Back
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-[28px] font-display font-bold tracking-tight text-ink">
                Sign in to StockPulse
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                Enter your credentials to launch your role-scoped workspace.
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Email Address" htmlFor="login-email" required>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  leftIcon={Mail}
                />
              </Field>

              <Field label="Password" htmlFor="login-password" required>
                <PasswordInput
                  id="login-password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  leftIcon={Lock}
                />
              </Field>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-ink-secondary cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberEmail}
                    onChange={(e) => setRememberEmail(e.target.checked)}
                    className="h-4 w-4 rounded border-line text-brand-600 accent-brand-600"
                  />
                  Remember email on this device
                </label>
              </div>

              <Button
                type="submit"
                size="lg"
                loading={loading}
                rightIcon={ArrowRight}
                className="w-full mt-2 bg-pine-900 hover:bg-pine-800 text-white shadow-md"
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-line text-center">
              <p className="text-sm text-ink-muted">
                New to StockPulse?{" "}
                <Link
                  to="/signup"
                  className="font-semibold text-brand-700 hover:text-brand-800 underline underline-offset-4"
                >
                  Create a Viewer account
                </Link>
              </p>
            </div>
          </motion.div>

          {/* Judge / Interviewer Demo Access Card */}
          <div className="mt-5 overflow-hidden rounded-2xl border border-brand-200/90 bg-gradient-to-br from-pine-900 via-pine-850 to-brand-950 p-5 text-white shadow-[var(--shadow-card)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-300">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  Recruiter &amp; Judge Demo Access
                </p>
                <p className="mt-1 text-xs text-white/65 leading-relaxed">
                  Explore every dashboard, CRUD workflow, chart, and role switcher in an isolated browser sandbox.
                </p>
              </div>
            </div>

            <div className="mt-3.5 space-y-2 rounded-xl border border-white/10 bg-black/25 p-3 font-mono text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-white/50">Email:</span>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="truncate font-semibold text-brand-200">
                    {DEMO_CREDENTIALS.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("email", DEMO_CREDENTIALS.email)}
                    className="rounded p-1 text-white/50 hover:bg-white/10 hover:text-white transition"
                    aria-label="Copy demo email"
                  >
                    {copiedField === "email" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                <span className="text-white/50">Password:</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-amber-300">
                    {DEMO_CREDENTIALS.password}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("password", DEMO_CREDENTIALS.password)}
                    className="rounded p-1 text-white/50 hover:bg-white/10 hover:text-white transition"
                    aria-label="Copy demo password"
                  >
                    {copiedField === "password" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-3.5 flex flex-col sm:flex-row gap-2">
              <Button
                type="button"
                size="sm"
                leftIcon={Play}
                onClick={handleLaunchDemo}
                className="flex-1 bg-brand-500 hover:bg-brand-400 text-pine-950 font-semibold"
              >
                Launch Live Demo
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleFillDemo}
                className="border-white/15 bg-white/[0.08] text-white hover:bg-white/[0.15]"
              >
                Fill Form
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
