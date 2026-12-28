import { NavLink, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Boxes,
  Users,
  Sparkles,
  UserCircle2,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowUpRight,
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { roleMenus } from "../../routes/roleRoutes";
import BrandLogo from "./BrandLogo";
import Avatar from "../ui/Avatar";
import { RoleBadge } from "../ui/Badge";
import { cn } from "../../utils/cn";

const ICON_MAP = {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Boxes,
  Users,
  Sparkles,
  UserCircle2,
};

export function SidebarContent({
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  onLogout,
  isMobile = false,
}) {
  const { user } = useAuth();
  if (!user) return null;

  const menus = roleMenus[user.role] || roleMenus.viewer;

  // Group menu items cleanly while preserving order
  const groups = menus.reduce((acc, item) => {
    const key = item.group || "Navigation";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="flex h-full flex-col bg-pine-900 text-white relative overflow-hidden">
      {/* Subtle ambient glow at top */}
      <div
        className="pointer-events-none absolute -top-20 -left-16 h-52 w-52 rounded-full bg-brand-500/15 blur-3xl"
        aria-hidden="true"
      />

      {/* Brand Header */}
      <div
        className={cn(
          "relative flex h-16 shrink-0 items-center border-b border-white/[0.08]",
          collapsed && !isMobile ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        <Link
          to="/"
          onClick={onNavigate}
          className="focus:outline-none rounded-lg"
          title="View StockPulse Landing Page"
        >
          <BrandLogo
            dark
            collapsed={collapsed && !isMobile}
            size="sm"
            subtitle="Operations"
          />
        </Link>

        {!isMobile && !collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="rounded-lg p-1.5 text-white/45 hover:bg-white/10 hover:text-white transition"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {!isMobile && collapsed && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="rounded-lg p-1.5 text-white/45 hover:bg-white/10 hover:text-white transition"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="relative flex-1 overflow-y-auto custom-scroll-dark px-3 py-4 space-y-5">
        {Object.entries(groups).map(([groupName, items]) => (
          <div key={groupName}>
            {(!collapsed || isMobile) && (
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">
                {groupName}
              </p>
            )}
            <div className="space-y-1">
              {items.map((item) => {
                const Icon = ICON_MAP[item.iconName] || LayoutDashboard;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onNavigate}
                    title={collapsed && !isMobile ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                        collapsed && !isMobile && "justify-center px-2",
                        isActive
                          ? "text-white"
                          : "text-white/60 hover:text-white hover:bg-white/[0.06]"
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            layoutId={isMobile ? "mobile-sidebar-active" : "desktop-sidebar-active"}
                            transition={{ type: "spring", stiffness: 450, damping: 36 }}
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-500/25 via-brand-500/12 to-transparent border border-brand-400/25"
                          />
                        )}
                        {isActive && (
                          <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-brand-400 shadow-[0_0_12px_#2dd4bf]" />
                        )}

                        <Icon
                          className={cn(
                            "relative z-10 h-[18px] w-[18px] shrink-0 transition-colors",
                            isActive
                              ? "text-brand-300"
                              : "text-white/45 group-hover:text-white/85"
                          )}
                          strokeWidth={isActive ? 2.1 : 1.75}
                        />

                        {(!collapsed || isMobile) && (
                          <span className="relative z-10 truncate">{item.label}</span>
                        )}

                        {(!collapsed || isMobile) && item.path === "/ai-assistant" && (
                          <span className="relative z-10 ml-auto rounded-full bg-brand-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-300 border border-brand-400/20">
                            AI
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Promo + User Footer */}
      <div className="relative border-t border-white/[0.08] p-3 space-y-2.5">
        {(!collapsed || isMobile) && (
          <Link
            to="/"
            onClick={onNavigate}
            className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white transition"
          >
            <span>Public Showcase</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-brand-300" />
          </Link>
        )}

        <div
          className={cn(
            "flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-pine-950/50 p-2.5",
            collapsed && !isMobile && "justify-center p-2"
          )}
        >
          <Avatar name={user?.name} role={user?.role} size="sm" className="ring-white/20" />
          {(!collapsed || isMobile) && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {user?.name || "Team Member"}
                </p>
                <div className="mt-1">
                  <RoleBadge role={user?.role} dark className="px-2 py-0 text-[10px]" />
                </div>
              </div>
              <button
                type="button"
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
                className="rounded-lg p-1.5 text-white/45 hover:bg-rose-500/15 hover:text-rose-300 transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({ collapsed, onToggleCollapse, onLogout }) {
  return (
    <aside
      className={cn(
        "hidden lg:flex shrink-0 flex-col h-screen sticky top-0 border-r border-pine-800/80 transition-[width] duration-250 ease-out",
        collapsed ? "w-[76px]" : "w-[260px]"
      )}
    >
      <SidebarContent
        collapsed={collapsed}
        onToggleCollapse={onToggleCollapse}
        onLogout={onLogout}
      />
    </aside>
  );
}
