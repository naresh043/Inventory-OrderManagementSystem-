import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Boxes,
  Users,
  Sparkles,
  UserCircle2,
  Globe,
  ArrowRight,
  LogOut,
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import { roleMenus } from "../../routes/roleRoutes";

const ICON_MAP = {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Boxes,
  Users,
  Sparkles,
  UserCircle2,
};

export default function CommandPalette({ open, onClose, onLogout }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setQuery("");
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  const commands = useMemo(() => {
    const menus = roleMenus[user?.role] || roleMenus.viewer;
    const navItems = menus.map((item) => ({
      id: item.path,
      label: item.label,
      group: item.group || "Navigate",
      icon: ICON_MAP[item.iconName] || LayoutDashboard,
      keywords: `${item.label} ${item.group} ${item.path}`,
      action: () => navigate(item.path),
    }));

    return [
      ...navItems,
      {
        id: "landing",
        label: "Open Landing Page",
        group: "General",
        icon: Globe,
        keywords: "home showcase marketing landing",
        action: () => navigate("/"),
      },
      {
        id: "logout",
        label: "Sign Out",
        group: "Account",
        icon: LogOut,
        keywords: "logout exit sign out",
        action: () => onLogout?.(),
      },
    ];
  }, [user?.role, navigate, onLogout]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q)
    );
  }, [commands, query]);

  const runCommand = (cmd) => {
    handleClose();
    cmd.action();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-pine-950/55 backdrop-blur-[3px]"
            onClick={handleClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow-elevated)]"
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
              <Search className="h-4.5 w-4.5 text-brand-600 shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filtered[0]) {
                    runCommand(filtered[0]);
                  }
                }}
                placeholder="Jump to page or action..."
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
              />
              <kbd className="rounded-md border border-line bg-surface-subtle px-1.5 py-0.5 text-[10px] font-mono font-medium text-ink-muted">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto custom-scroll p-2">
              {filtered.length === 0 ? (
                <p className="py-10 text-center text-sm text-ink-muted">
                  No matching commands for &ldquo;{query}&rdquo;
                </p>
              ) : (
                <div className="space-y-1">
                  {filtered.map((cmd) => {
                    const Icon = cmd.icon;
                    return (
                      <button
                        key={cmd.id}
                        type="button"
                        onClick={() => runCommand(cmd)}
                        className="group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-brand-50/80"
                      >
                        <span className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle text-ink-secondary group-hover:bg-brand-600 group-hover:text-white transition">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="flex flex-col">
                            <span className="font-medium text-ink">
                              {cmd.label}
                            </span>
                            <span className="text-[11px] text-ink-muted">
                              {cmd.group}
                            </span>
                          </span>
                        </span>
                        <ArrowRight className="h-4 w-4 text-ink-subtle opacity-0 -translate-x-1 transition group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-brand-700" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
