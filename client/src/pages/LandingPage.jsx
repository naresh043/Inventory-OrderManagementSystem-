import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Layers,
  Lock,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
  X,
  AlertTriangle,
  Bot,
  Send,
  Zap,
  BarChart3,
  Eye,
  Play,
} from "lucide-react";

import BrandLogo from "../components/common/BrandLogo";
import Button from "../components/ui/Button";
import { RoleBadge } from "../components/ui/Badge";
import useAuth from "../hooks/useAuth";
import { ROLE_META } from "../utils/constants";
import { cn } from "../utils/cn";

const PREVIEW_TREND = [
  { day: "Mon", orders: 18, restocks: 26 },
  { day: "Tue", orders: 24, restocks: 20 },
  { day: "Wed", orders: 31, restocks: 35 },
  { day: "Thu", orders: 28, restocks: 24 },
  { day: "Fri", orders: 42, restocks: 38 },
  { day: "Sat", orders: 36, restocks: 44 },
  { day: "Sun", orders: 49, restocks: 40 },
];

const PREVIEW_KPIS = {
  admin: [
    { label: "Active Users", value: "18", sub: "Across 4 roles" },
    { label: "Active SKUs", value: "246", sub: "6 categories" },
    { label: "Total Orders", value: "1,084", sub: "+14.2% this week" },
    { label: "Low Stock", value: "7", sub: "Below reorder", danger: true },
  ],
  sales: [
    { label: "My Orders", value: "128", sub: "Active pipeline" },
    { label: "Pending", value: "11", sub: "Awaiting confirmation" },
    { label: "Delivered", value: "109", sub: "98.1% on-time" },
    { label: "Available SKUs", value: "239", sub: "Ready to sell" },
  ],
  warehouse: [
    { label: "Total SKUs", value: "246", sub: "Tracked items" },
    { label: "Healthy Stock", value: "239", sub: "Above threshold" },
    { label: "Low Stock", value: "7", sub: "Restock queue", danger: true },
    { label: "Movements", value: "312", sub: "Logged last 7d" },
  ],
  viewer: [
    { label: "Catalog SKUs", value: "246", sub: "Read-only view" },
    { label: "Total Orders", value: "1,084", sub: "Live summary" },
    { label: "Low Stock", value: "7", sub: "Alert watch", danger: true },
    { label: "In-Stock Rate", value: "97.1%", sub: "Healthy fill" },
  ],
};

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Strict 4-Tier RBAC",
    description:
      "Every route, button, and API call enforces Admin, Sales, Warehouse, or Viewer boundaries automatically with stateless JWT verification.",
    tag: "Security",
    accent: "from-brand-500/20 to-teal-500/5 text-brand-700 border-brand-200/80",
  },
  {
    icon: Package,
    title: "Unified Product Catalog",
    description:
      "Manage SKUs, pricing, categories, reorder levels, and real-time stock status across table and gallery views with server-side pagination.",
    tag: "Catalog",
    accent: "from-sky-500/20 to-cyan-500/5 text-sky-700 border-sky-200/80",
  },
  {
    icon: ShoppingBag,
    title: "Multi-Item Order Fulfillment",
    description:
      "Build multi-line customer orders with live stock checks, instant subtotal math, automatic inventory deduction, and status progression tracking.",
    tag: "Orders",
    accent: "from-emerald-500/20 to-brand-500/5 text-emerald-700 border-emerald-200/80",
  },
  {
    icon: Boxes,
    title: "Immutable Stock Audit Log",
    description:
      "Track every restock, sale, return, damage write-off, and reconciliation adjustment with before/after quantities, reasons, and operator stamps.",
    tag: "Warehouse",
    accent: "from-amber-500/20 to-orange-500/5 text-amber-700 border-amber-200/80",
  },
  {
    icon: BarChart3,
    title: "Executive Visual Analytics",
    description:
      "Role-adapted KPI strips, interactive order status breakdowns, stock health gauges, and movement analytics update instantly after each action.",
    tag: "Insights",
    accent: "from-pine-500/20 to-brand-500/5 text-pine-700 border-line-strong",
  },
  {
    icon: Sparkles,
    title: "Role-Aware Gemini AI Copilot",
    description:
      "Built-in conversational assistant powered by Google Gemini 2.5 Flash that answers operational questions while respecting the caller's role scope.",
    tag: "AI Ready",
    accent: "from-teal-500/20 to-amber-500/10 text-teal-800 border-teal-200/80",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    icon: Layers,
    title: "Structure your catalog & thresholds",
    description:
      "Admins define SKUs, unit pricing, categories, and reorder points so every team shares a single accurate inventory source of truth.",
  },
  {
    step: "02",
    icon: ClipboardCheck,
    title: "Validate & fulfill orders safely",
    description:
      "Sales creates multi-item orders with live availability validation. Quantities deduct automatically and statuses progress through delivery.",
  },
  {
    step: "03",
    icon: Database,
    title: "Audit every unit movement",
    description:
      "Warehouse logs restocks, returns, damages, and adjustments into an immutable ledger complete with actor, timestamp, and reason trail.",
  },
];

const AI_SHOWCASE = {
  admin: {
    question: "How should I prioritize low-stock reorders this week?",
    answer:
      "Sort products where stockQuantity < reorderLevel by weekly order velocity. Trigger restock entries for high-turnover SKUs first, review pending orders awaiting fulfillment, and assign Warehouse staff follow-up logs with batch notes.",
  },
  sales: {
    question: "Can I adjust warehouse stock directly for an urgent order?",
    answer:
      "Under the Sales role, you can create and track your own customer orders and inspect live catalog availability — direct stock adjustments are restricted to Warehouse and Admin accounts to preserve audit integrity.",
  },
  warehouse: {
    question: "Should a damaged carton be logged as adjustment or damage?",
    answer:
      'Use the "damage" change type with a negative quantity and include the batch or bin reason. Reserve "adjustment" for physical cycle-count reconciliations so variance reporting stays clean.',
  },
  viewer: {
    question: "What operational data can I review in Viewer mode?",
    answer:
      "Viewer access grants read-only visibility into the Executive Dashboard, active Product catalog, and Customer Orders list — keeping sensitive user management and stock write operations protected.",
  },
};

export default function LandingPage() {
  const { user, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const [previewRole, setPreviewRole] = useState("admin");
  const [activeRoleTab, setActiveRoleTab] = useState("admin");
  const [aiDemoRole, setAiDemoRole] = useState("admin");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleTryDemo = () => {
    enterDemoMode("admin");
    navigate("/dashboard");
  };

  const navLinks = [
    { label: "Features", href: "#features" },
    { label: "Roles", href: "#roles" },
    { label: "Workflow", href: "#workflow" },
    { label: "AI Copilot", href: "#ai" },
  ];

  const activeRoleMeta = ROLE_META[activeRoleTab];
  const aiDemo = AI_SHOWCASE[aiDemoRole];

  return (
    <div className="min-h-screen bg-canvas text-ink overflow-x-clip">
      {/* ================= STICKY GLASS HEADER ================= */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] glass-dark">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="focus:outline-none">
            <BrandLogo dark size="md" subtitle="Inventory & Orders" />
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-white/70 hover:text-white transition"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Link to="/dashboard">
                <Button variant="primary" size="sm" rightIcon={ArrowRight}>
                  Open Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white/80 hover:text-white hover:bg-white/10"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button
                    variant="primary"
                    size="sm"
                    rightIcon={ArrowRight}
                    className="bg-brand-500 hover:bg-brand-400 text-pine-950 font-semibold shadow-lg shadow-brand-500/20"
                  >
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((o) => !o)}
            className="md:hidden rounded-xl border border-white/10 bg-white/5 p-2 text-white/80 hover:bg-white/10 transition"
            aria-label="Toggle navigation"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden border-t border-white/[0.08] bg-pine-900"
            >
              <div className="space-y-2 px-4 py-4">
                {navLinks.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="pt-3 mt-2 border-t border-white/10 flex flex-col gap-2">
                  {user ? (
                    <Link to="/dashboard" onClick={() => setMobileNavOpen(false)}>
                      <Button className="w-full" rightIcon={ArrowRight}>
                        Open Dashboard
                      </Button>
                    </Link>
                  ) : (
                    <>
                      <Link to="/login" onClick={() => setMobileNavOpen(false)}>
                        <Button
                          variant="outline"
                          className="w-full bg-white/5 border-white/15 text-white hover:bg-white/10"
                        >
                          Sign In
                        </Button>
                      </Link>
                      <Link to="/signup" onClick={() => setMobileNavOpen(false)}>
                        <Button
                          className="w-full bg-brand-500 hover:bg-brand-400 text-pine-950 font-semibold"
                          rightIcon={ArrowRight}
                        >
                          Get Started Free
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ================= HERO SECTION (DEEP PINE OBSIDIAN) ================= */}
      <section className="relative overflow-hidden bg-pine-900 text-white pt-16 pb-20 sm:pt-24 sm:pb-28">
        {/* Background Grid & Atmospheric Radial Orbs */}
        <div className="pointer-events-none absolute inset-0 bg-pine-grid opacity-55" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[520px] w-[860px] rounded-full bg-brand-500/20 blur-[120px] animate-pulse-glow"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-44 -right-24 h-80 w-80 rounded-full bg-amber-500/12 blur-[100px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-4 py-1.5 text-xs font-semibold text-brand-300 mb-7"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>Role-Based Inventory, Order &amp; AI Operations OS</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06 }}
              className="font-display text-4xl sm:text-5xl lg:text-[62px] font-extrabold tracking-[-0.03em] leading-[1.06] text-white"
            >
              Command every{" "}
              <span className="text-gradient-brand">SKU, order,</span> and
              warehouse move.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-white/65 leading-relaxed"
            >
              StockPulse unites real-time stock tracking, multi-item order
              fulfillment, immutable audit trails, strict 4-tier RBAC, and a
              role-aware Gemini AI copilot inside one calm, executive workspace.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.22 }}
              className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5"
            >
              <Button
                size="xl"
                leftIcon={Play}
                onClick={handleTryDemo}
                className="w-full sm:w-auto bg-brand-500 text-pine-950 font-bold hover:bg-brand-400 shadow-[0_12px_32px_-8px_rgba(20,184,166,0.55)]"
              >
                Try Live Demo
              </Button>
              <Link to={user ? "/dashboard" : "/login"} className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="xl"
                  rightIcon={ArrowRight}
                  className="w-full sm:w-auto border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.12] hover:border-white/25"
                >
                  {user ? "Open Dashboard" : "Sign In"}
                </Button>
              </Link>
              {!user && (
                <Link to="/signup" className="w-full sm:w-auto">
                  <Button
                    variant="ghost"
                    size="xl"
                    className="w-full sm:w-auto text-white/75 hover:text-white hover:bg-white/10"
                  >
                    Create Account
                  </Button>
                </Link>
              )}
            </motion.div>

            {/* Trust Micro-Chips */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.34 }}
              className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-medium text-white/55"
            >
              {[
                { icon: Lock, text: "JWT Protected API" },
                { icon: ShieldCheck, text: "4-Tier RBAC Enforcement" },
                { icon: ClipboardCheck, text: "Immutable Stock Ledger" },
                { icon: Zap, text: "Gemini 2.5 Flash Copilot" },
              ].map((chip) => {
                const Icon = chip.icon;
                return (
                  <span key={chip.text} className="inline-flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5 text-brand-400" />
                    {chip.text}
                  </span>
                );
              })}
            </motion.div>
          </div>

          {/* ================= FLOATING INTERACTIVE APP PREVIEW ================= */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto mt-14 sm:mt-16 max-w-5xl"
          >
            <div className="rounded-3xl border border-white/[0.12] bg-pine-850/90 p-2 sm:p-3 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.65)] backdrop-blur-xl">
              {/* Browser Frame Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl border-b border-white/[0.08] bg-pine-950/70 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-3 hidden sm:inline rounded-md bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] text-white/45">
                    stockpulse.app/dashboard · interactive preview
                  </span>
                </div>

                {/* Role Switcher inside preview */}
                <div className="flex items-center gap-1 rounded-lg bg-white/[0.06] p-1">
                  {["admin", "sales", "warehouse", "viewer"].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setPreviewRole(r)}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize transition",
                        previewRole === r
                          ? "bg-brand-500 text-pine-950 shadow-sm"
                          : "text-white/55 hover:text-white"
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Simulated Light Workspace Inside Frame */}
              <div className="rounded-b-2xl bg-canvas p-4 sm:p-6 text-ink">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700">
                      Workspace Snapshot
                    </p>
                    <h3 className="text-lg font-display font-bold text-ink capitalize">
                      {previewRole} Command View
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <RoleBadge role={previewRole} />
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Synced
                    </span>
                  </div>
                </div>

                {/* Preview KPI Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
                  {PREVIEW_KPIS[previewRole].map((kpi) => (
                    <motion.div
                      key={`${previewRole}-${kpi.label}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                      className={cn(
                        "rounded-xl border bg-white p-3.5 shadow-sm",
                        kpi.danger ? "border-amber-200" : "border-line"
                      )}
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                        {kpi.label}
                      </p>
                      <p
                        className={cn(
                          "mt-1 text-2xl font-display font-bold tabular-nums",
                          kpi.danger ? "text-amber-600" : "text-ink"
                        )}
                      >
                        {kpi.value}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink-muted">{kpi.sub}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Preview Chart + Live Feed */}
                <div className="grid lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-2 rounded-xl border border-line bg-white p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-xs font-semibold text-ink">
                          Weekly Order vs. Restock Velocity
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          Illustrative preview trend
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                        <TrendingUp className="h-3 w-3" />
                        +14.2%
                      </span>
                    </div>
                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={PREVIEW_TREND}
                          margin={{ top: 8, right: 12, left: 12, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#0d9488" stopOpacity={0.32} />
                              <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="restockGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#d97706" stopOpacity={0.22} />
                              <stop offset="95%" stopColor="#d97706" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e6ecea" vertical={false} />
                          <XAxis
                            dataKey="day"
                            interval={0}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#647975", fontSize: 11 }}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#0b1716",
                              border: "1px solid #193532",
                              color: "#fff",
                              fontSize: "12px",
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="orders"
                            name="Orders"
                            stroke="#0d9488"
                            strokeWidth={2.2}
                            fillOpacity={1}
                            fill="url(#ordersGrad)"
                            isAnimationActive={false}
                          />
                          <Area
                            type="monotone"
                            dataKey="restocks"
                            name="Restocks"
                            stroke="#d97706"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#restockGrad)"
                            isAnimationActive={false}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="rounded-xl border border-line bg-white p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-ink">
                        Active Alerts
                      </p>
                      <AlertTriangle className="h-4 w-4 text-amber-500" />
                    </div>
                    {[
                      { name: "USB-C Dock Pro", qty: "3 left", pct: 25, status: "LOW" },
                      { name: "Ergonomic Chair", qty: "6 left", pct: 40, status: "LOW" },
                      { name: "Thermal Labels", qty: "0 left", pct: 4, status: "OUT" },
                    ].map((row) => (
                      <div
                        key={row.name}
                        className="rounded-lg border border-line/80 bg-surface-subtle/60 p-2.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-ink truncate">
                            {row.name}
                          </span>
                          <span
                            className={cn(
                              "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                              row.status === "OUT"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-800"
                            )}
                          >
                            {row.status}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              row.status === "OUT" ? "bg-rose-500" : "bg-amber-500"
                            )}
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[10px] text-ink-muted tabular-nums">
                          {row.qty} · Reorder threshold active
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================= CAPABILITY STRIP ================= */}
      <section className="border-b border-line bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-4 px-4 sm:px-6 lg:px-8 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
          <span className="inline-flex items-center gap-2">
            <Users className="h-4 w-4 text-brand-600" />
            4 Access Roles
          </span>
          <span className="inline-flex items-center gap-2">
            <Package className="h-4 w-4 text-brand-600" />
            Catalog &amp; Reorder Alerts
          </span>
          <span className="inline-flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-brand-600" />
            6-Stage Order Pipeline
          </span>
          <span className="inline-flex items-center gap-2">
            <Boxes className="h-4 w-4 text-brand-600" />
            5 Movement Audit Types
          </span>
          <span className="inline-flex items-center gap-2">
            <Bot className="h-4 w-4 text-amber-600" />
            Gemini AI Powered
          </span>
        </div>
      </section>

      {/* ================= BENTO FEATURES SECTION ================= */}
      <section id="features" className="py-20 sm:py-24 bg-canvas">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
              Platform Capabilities
            </p>
            <h2 className="mt-2.5 text-3xl sm:text-4xl font-display font-bold tracking-tight text-ink">
              Engineered for teams that cannot afford inventory drift
            </h2>
            <p className="mt-3 text-base text-ink-muted">
              Every module shares one permission model, consistent data validation, and instant feedback across desktop and mobile.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.38, delay: idx * 0.05 }}
                  className="group relative flex flex-col rounded-2xl border border-line bg-white p-6 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:border-brand-300/80 hover:shadow-[var(--shadow-card-hover)]"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br border",
                        feat.accent
                      )}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.85} />
                    </div>
                    <span className="rounded-full bg-surface-subtle border border-line px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                      {feat.tag}
                    </span>
                  </div>
                  <h3 className="text-lg font-display font-bold text-ink">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                    {feat.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= INTERACTIVE ROLE EXPLORER ================= */}
      <section id="roles" className="py-20 sm:py-24 bg-white border-y border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                Role-Based Access Control
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold tracking-tight text-ink">
                Every team member sees exactly what they need
              </h2>
            </div>

            <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-line bg-surface-subtle p-1.5">
              {["admin", "sales", "warehouse", "viewer"].map((roleKey) => {
                const active = activeRoleTab === roleKey;
                return (
                  <button
                    key={roleKey}
                    type="button"
                    onClick={() => setActiveRoleTab(roleKey)}
                    className={cn(
                      "relative rounded-xl px-4 py-2 text-sm font-semibold capitalize transition",
                      active ? "text-white" : "text-ink-secondary hover:text-ink"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="landing-role-pill"
                        transition={{ type: "spring", stiffness: 450, damping: 35 }}
                        className="absolute inset-0 rounded-xl bg-pine-900 shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{ROLE_META[roleKey].shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeRoleTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="grid lg:grid-cols-5 gap-6 rounded-3xl border border-line bg-canvas p-6 sm:p-8 shadow-[var(--shadow-card)]"
            >
              <div className="lg:col-span-2 flex flex-col justify-between gap-6">
                <div>
                  <RoleBadge role={activeRoleTab} />
                  <h3 className="mt-4 text-2xl font-display font-bold text-ink">
                    {activeRoleMeta.label}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-brand-700">
                    {activeRoleMeta.tagline}
                  </p>
                  <p className="mt-4 text-sm text-ink-muted leading-relaxed">
                    {activeRoleMeta.description}
                  </p>
                </div>

                <Link to={user ? "/dashboard" : "/signup"}>
                  <Button variant="dark" rightIcon={ArrowRight}>
                    {user ? "Explore Your Workspace" : "Start as Viewer"}
                  </Button>
                </Link>
              </div>

              <div className="lg:col-span-3 grid sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-emerald-200/80 bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-3 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    Granted Access
                  </p>
                  <ul className="space-y-2.5">
                    {activeRoleMeta.permissions.map((perm) => (
                      <li key={perm} className="flex items-start gap-2.5 text-sm text-ink-secondary">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                        <span>{perm}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-line bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-3 flex items-center gap-1.5">
                    <Eye className="h-4 w-4" />
                    Guardrails &amp; Limits
                  </p>
                  <ul className="space-y-2.5">
                    {activeRoleMeta.restrictions.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-ink-muted">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-300 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ================= WORKFLOW PIPELINE ================= */}
      <section id="workflow" className="py-20 sm:py-24 bg-canvas">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
              How It Works
            </p>
            <h2 className="mt-2.5 text-3xl sm:text-4xl font-display font-bold tracking-tight text-ink">
              From shelf count to fulfilled delivery in three clean stages
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3 relative">
            {WORKFLOW_STEPS.map((s, idx) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="relative rounded-2xl border border-line bg-white p-7 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-3xl font-bold text-brand-600/35">
                      {s.step}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pine-900 text-brand-300">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="text-lg font-display font-bold text-ink">
                    {s.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-ink-muted leading-relaxed">
                    {s.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= AI COPILOT SPOTLIGHT (DARK BAND) ================= */}
      <section id="ai" className="relative overflow-hidden bg-pine-900 py-20 sm:py-24 text-white">
        <div className="pointer-events-none absolute inset-0 bg-pine-grid opacity-40" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -bottom-28 left-1/4 h-80 w-80 rounded-full bg-brand-500/20 blur-[100px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-3.5 py-1 text-xs font-semibold text-brand-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Powered by Google Gemini 2.5 Flash
            </span>
            <h2 className="mt-5 text-3xl sm:text-4xl font-display font-bold tracking-tight leading-tight">
              An AI operations assistant that actually respects permissions
            </h2>
            <p className="mt-4 text-base text-white/65 leading-relaxed">
              Ask StockPulse Copilot for reorder checklists, reconciliation best
              practices, or role guidance. Responses are automatically scoped to
              your authenticated JWT role server-side.
            </p>

            <div className="mt-7 flex flex-wrap gap-2">
              {["admin", "sales", "warehouse", "viewer"].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setAiDemoRole(r)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition",
                    aiDemoRole === r
                      ? "bg-brand-500 border-brand-400 text-pine-950"
                      : "border-white/15 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                  )}
                >
                  Preview as {r}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/[0.12] bg-pine-850/90 p-5 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-pine-950">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">StockPulse Copilot</p>
                  <p className="text-[11px] text-white/50">Illustrative role response</p>
                </div>
              </div>
              <RoleBadge role={aiDemoRole} dark />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={aiDemoRole}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-4"
              >
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-brand-600 px-4 py-3 text-sm text-white">
                    {aiDemo.question}
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-white/10 bg-white/[0.06] px-4 py-3 text-sm text-white/85 leading-relaxed">
                    {aiDemo.answer}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex items-center gap-2 rounded-xl border border-white/10 bg-pine-950/60 px-3.5 py-2.5 text-xs text-white/40">
              <span className="flex-1">Ask anything about your {aiDemoRole} workspace...</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500/20 text-brand-300">
                <Send className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CLOSING CTA ================= */}
      <section className="py-20 bg-canvas">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pine-900 via-pine-800 to-brand-900 px-6 py-14 sm:px-14 text-center text-white shadow-[var(--shadow-elevated)]">
            <div
              className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-brand-400/25 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
                Ready to step into a calmer operations command center?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-white/70">
                Sign in with your team account or register as a Viewer to explore products, orders, dashboards, and AI guidance immediately.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <Link to={user ? "/dashboard" : "/signup"} className="w-full sm:w-auto">
                  <Button
                    size="xl"
                    rightIcon={ArrowRight}
                    className="w-full sm:w-auto bg-brand-400 text-pine-950 font-bold hover:bg-brand-300"
                  >
                    {user ? "Launch Dashboard" : "Get Started Free"}
                  </Button>
                </Link>
                <Link to="/login" className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    size="xl"
                    className="w-full sm:w-auto border-white/20 bg-white/10 text-white hover:bg-white/20"
                  >
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-line bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-line">
            <div>
              <BrandLogo size="md" subtitle="Inventory & Order Management" />
              <p className="mt-3 max-w-sm text-xs text-ink-muted leading-relaxed">
                Full-stack role-based inventory control, order fulfillment, stock audit logging, and Gemini AI operations assistant.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-ink-secondary">
              <a href="#features" className="hover:text-brand-700 transition">Features</a>
              <a href="#roles" className="hover:text-brand-700 transition">Roles &amp; RBAC</a>
              <a href="#workflow" className="hover:text-brand-700 transition">Workflow</a>
              <a href="#ai" className="hover:text-brand-700 transition">AI Copilot</a>
              <Link to="/login" className="hover:text-brand-700 transition">Sign In</Link>
              <Link to="/signup" className="hover:text-brand-700 transition">Sign Up</Link>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-muted">
            <p>© {new Date().getFullYear()} StockPulse · Built for modern inventory teams.</p>
            <p>React 19 · Tailwind CSS v4 · Redux Toolkit · Express 5 · MongoDB</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
