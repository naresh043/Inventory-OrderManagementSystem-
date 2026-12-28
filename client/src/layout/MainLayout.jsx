import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Menu, Search, Sparkles, ChevronRight, RotateCcw, LogOut, FlaskConical } from "lucide-react";

import Sidebar, { SidebarContent } from "../components/common/Sidebar";
import AccountSidebar from "../components/common/AccountSidebar";
import CommandPalette from "../components/common/CommandPalette";
import Drawer from "../components/ui/Drawer";
import Avatar from "../components/ui/Avatar";
import { RoleBadge } from "../components/ui/Badge";
import useAuth from "../hooks/useAuth";

const ROUTE_TITLES = {
  "/dashboard": { title: "Executive Dashboard", section: "Overview" },
  "/products": { title: "Products Catalog", section: "Operations" },
  "/orders": { title: "Orders Management", section: "Operations" },
  "/stock": { title: "Stock & Audit Ledger", section: "Operations" },
  "/users": { title: "Users & Roles", section: "Governance" },
  "/ai-assistant": { title: "AI Operations Copilot", section: "Intelligence" },
  "/profile": { title: "My Profile", section: "Account" },
};

const MainLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, isDemo, switchDemoRole, resetDemoDb, logout } = useAuth();

  const handleDemoRoleSwitch = (nextRole) => {
    if (!nextRole || nextRole === user?.role) return;
    switchDemoRole(nextRole);
    toast.success(`Demo role switched to ${nextRole.toUpperCase()}`);
    if (
      (nextRole !== "admin" && location.pathname === "/users") ||
      ((nextRole === "sales" || nextRole === "viewer") && location.pathname === "/stock") ||
      (nextRole === "warehouse" && location.pathname === "/orders")
    ) {
      navigate("/dashboard");
    }
  };

  const handleResetDemo = () => {
    resetDemoDb();
    toast.success("Demo sandbox data reset to initial seed");
  };

  const meta = ROUTE_TITLES[location.pathname] || {
    title: "Workspace",
    section: "StockPulse",
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleLogout = async () => {
    setAccountOpen(false);
    setMobileMenuOpen(false);
    toast.success("Signed out safely");
    await logout({ redirect: false });
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {/* Desktop Persistent Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onLogout={handleLogout}
      />

      {/* Mobile Slide-Over Sidebar */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        side="left"
        size="sm"
        dark
        className="w-[272px] p-0"
      >
        <div className="-mx-6 -my-5 h-full">
          <SidebarContent
            isMobile
            onNavigate={() => setMobileMenuOpen(false)}
            onLogout={handleLogout}
          />
        </div>
      </Drawer>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Glassmorphic Topbar */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-line/80 glass-light px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-xl border border-line bg-white p-2 text-ink-secondary hover:bg-surface-subtle hover:text-ink transition"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            <div className="min-w-0">
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                <span>StockPulse</span>
                <ChevronRight className="h-3 w-3 text-ink-subtle" />
                <span>{meta.section}</span>
              </div>
              <p className="truncate text-sm sm:text-[15px] font-display font-bold text-ink">
                {meta.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden md:flex items-center gap-2.5 h-9 w-56 lg:w-64 rounded-xl border border-line bg-surface-subtle/80 px-3 text-xs text-ink-muted hover:border-brand-300 hover:bg-white transition"
            >
              <Search className="h-3.5 w-3.5 text-ink-subtle" />
              <span className="flex-1 text-left">Quick jump...</span>
              <kbd className="rounded border border-line bg-white px-1.5 py-0.5 text-[10px] font-mono text-ink-muted">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="md:hidden rounded-xl border border-line bg-white p-2 text-ink-secondary hover:bg-surface-subtle transition"
              aria-label="Open quick jump"
            >
              <Search className="h-4 w-4" />
            </button>

            <Link
              to="/ai-assistant"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 rounded-xl border border-brand-200/80 bg-brand-50/80 px-3 text-xs font-semibold text-brand-700 hover:bg-brand-100 transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Copilot</span>
            </Link>

            <div className="hidden xl:block">
              <RoleBadge role={user?.role} />
            </div>

            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="group flex items-center gap-2.5 rounded-full p-0.5 pr-1 sm:pr-2.5 border border-line bg-white hover:border-brand-300 hover:shadow-sm transition"
              aria-label="Open account panel"
            >
              <Avatar name={user?.name} role={user?.role} size="sm" />
              <span className="hidden sm:block max-w-[110px] truncate text-xs font-semibold text-ink">
                {user?.name?.split(" ")[0] || "Account"}
              </span>
            </button>
          </div>
        </header>

        {/* Demo Mode Sandbox Banner */}
        {isDemo && (
          <div className="border-b border-amber-300/60 bg-gradient-to-r from-pine-900 via-pine-850 to-brand-950 px-4 py-2 sm:px-6 lg:px-8 text-white">
            <div className="mx-auto flex flex-wrap items-center justify-between gap-2.5 max-w-[1480px]">
              <div className="flex items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-400/40 px-2 py-0.5 font-semibold text-amber-300">
                  <FlaskConical className="h-3 w-3" />
                  Demo Sandbox
                </span>
                <span className="hidden sm:inline text-white/70">
                  Simulated local data — changes never affect production.
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1 rounded-lg bg-white/10 p-0.5">
                  {["admin", "sales", "warehouse", "viewer"].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleDemoRoleSwitch(r)}
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold capitalize transition ${
                        user?.role === r
                          ? "bg-brand-500 text-pine-950"
                          : "text-white/70 hover:text-white"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-white/80 hover:bg-white/[0.14] hover:text-white transition"
                  title="Reset sample data"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span className="hidden sm:inline">Reset</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/15 px-2.5 py-1 text-[11px] font-medium text-rose-200 hover:bg-rose-500/25 transition"
                >
                  <LogOut className="h-3 w-3" />
                  <span className="hidden sm:inline">Exit Demo</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Page Outlet with Smooth Entrance */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1480px] w-full mx-auto">
          <motion.div
            key={`${location.pathname}-${user?.role || "anon"}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Slide-Over Account Panel */}
      <AccountSidebar
        visible={accountOpen}
        onHide={() => setAccountOpen(false)}
        onLogout={handleLogout}
      />

      {/* Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onLogout={handleLogout}
      />
    </div>
  );
};

export default MainLayout;
