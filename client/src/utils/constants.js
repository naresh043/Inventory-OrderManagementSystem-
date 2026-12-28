export const ROLES = {
  ADMIN: "admin",
  SALES: "sales",
  WAREHOUSE: "warehouse",
  VIEWER: "viewer",
};

export const ROLE_OPTIONS = [
  { label: "Admin", value: "admin" },
  { label: "Sales Executive", value: "sales" },
  { label: "Warehouse Staff", value: "warehouse" },
  { label: "Viewer", value: "viewer" },
];

export const ROLE_META = {
  admin: {
    key: "admin",
    label: "Admin",
    shortLabel: "Admin",
    tagline: "Full operational & governance control",
    description:
      "Manage team accounts and roles, control the product catalog, oversee all customer orders, and audit stock movements across the organization.",
    badgeClass: "bg-brand-50 text-brand-700 border-brand-200/80",
    darkBadgeClass: "bg-brand-500/15 text-brand-300 border-brand-400/30",
    dotClass: "bg-brand-500",
    avatarClass: "bg-gradient-to-br from-brand-500 to-pine-800 text-white",
    accentHex: "#0d9488",
    permissions: [
      "Create, edit & deactivate users and assign roles",
      "Create, update & deactivate catalog products",
      "View all orders, create orders & update statuses",
      "Adjust stock levels & inspect full audit logs",
      "Use role-scoped AI Operations Assistant",
    ],
    restrictions: ["None — full administrative scope"],
  },
  sales: {
    key: "sales",
    label: "Sales Executive",
    shortLabel: "Sales",
    tagline: "Customer order lifecycle & catalog lookup",
    description:
      "Create multi-item customer orders with live stock verification, track fulfillment status, and manage orders owned by your account.",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200/80",
    darkBadgeClass: "bg-sky-500/15 text-sky-300 border-sky-400/30",
    dotClass: "bg-sky-500",
    avatarClass: "bg-gradient-to-br from-sky-500 to-cyan-700 text-white",
    accentHex: "#0284c7",
    permissions: [
      "Create new multi-item customer orders",
      "View & update status on orders you created",
      "Browse active products & live stock availability",
      "Use role-scoped AI Operations Assistant",
    ],
    restrictions: [
      "Cannot modify catalog pricing or products",
      "Cannot perform manual warehouse stock adjustments",
      "Cannot access user & role administration",
    ],
  },
  warehouse: {
    key: "warehouse",
    label: "Warehouse Staff",
    shortLabel: "Warehouse",
    tagline: "Stock levels, restocks & audit history",
    description:
      "Maintain accurate physical inventory counts, log restocks, damages, returns, and adjustments, and review immutable stock movement ledgers.",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80",
    darkBadgeClass: "bg-amber-500/15 text-amber-300 border-amber-400/30",
    dotClass: "bg-amber-500",
    avatarClass: "bg-gradient-to-br from-amber-500 to-orange-600 text-white",
    accentHex: "#d97706",
    permissions: [
      "Update stock quantities (restock, return, damage, adjustment)",
      "Inspect full immutable stock movement audit logs",
      "Browse active products & reorder threshold alerts",
      "Use role-scoped AI Operations Assistant",
    ],
    restrictions: [
      "Cannot create or edit customer orders",
      "Cannot delete or reprice products",
      "Cannot access user & role administration",
    ],
  },
  viewer: {
    key: "viewer",
    label: "Viewer",
    shortLabel: "Viewer",
    tagline: "Read-only executive & stakeholder visibility",
    description:
      "Safe default access for observers, auditors, and new signups to inspect dashboards, product catalogs, and customer order records without write risk.",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200/80",
    darkBadgeClass: "bg-slate-500/20 text-slate-200 border-slate-400/30",
    dotClass: "bg-slate-500",
    avatarClass: "bg-gradient-to-br from-slate-500 to-slate-700 text-white",
    accentHex: "#64748b",
    permissions: [
      "View executive dashboard metrics & low-stock alerts",
      "Browse active product catalog (read-only)",
      "Inspect customer orders list & details (read-only)",
      "Use role-scoped AI Operations Assistant",
    ],
    restrictions: [
      "Cannot create, modify, or delete any records",
      "Cannot adjust stock levels or inspect warehouse audit logs",
      "Cannot view or manage user directory",
    ],
  },
};

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export const ORDER_STATUS_META = {
  pending: {
    label: "Pending",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80",
    dotClass: "bg-amber-500",
    chartColor: "#f59e0b",
    step: 0,
  },
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200/80",
    dotClass: "bg-sky-500",
    chartColor: "#0284c7",
    step: 1,
  },
  processing: {
    label: "Processing",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200/80",
    dotClass: "bg-teal-500",
    chartColor: "#0d9488",
    step: 2,
  },
  shipped: {
    label: "Shipped",
    badgeClass: "bg-cyan-50 text-cyan-800 border-cyan-200/80",
    dotClass: "bg-cyan-600",
    chartColor: "#0891b2",
    step: 3,
  },
  delivered: {
    label: "Delivered",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dotClass: "bg-emerald-500",
    chartColor: "#059669",
    step: 4,
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200/80",
    dotClass: "bg-rose-500",
    chartColor: "#e11d48",
    step: -1,
  },
};

export const STOCK_CHANGE_TYPES = [
  { label: "Restock", value: "restock", defaultDirection: 1, description: "Incoming supplier shipment" },
  { label: "Return", value: "return", defaultDirection: 1, description: "Customer return to shelf" },
  { label: "Adjustment", value: "adjustment", defaultDirection: 1, description: "Cycle count reconciliation" },
  { label: "Damage", value: "damage", defaultDirection: -1, description: "Damaged or expired write-off" },
  { label: "Sale", value: "sale", defaultDirection: -1, description: "Manual order deduction" },
];

export const STOCK_CHANGE_META = {
  restock: {
    label: "Restock",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    chartColor: "#059669",
  },
  return: {
    label: "Return",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200/80",
    chartColor: "#0284c7",
  },
  adjustment: {
    label: "Adjustment",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200/80",
    chartColor: "#0d9488",
  },
  damage: {
    label: "Damage",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200/80",
    chartColor: "#e11d48",
  },
  sale: {
    label: "Sale",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80",
    chartColor: "#d97706",
  },
};

export const PRODUCT_CATEGORIES = [
  { label: "Electronics", value: "Electronics" },
  { label: "Accessories", value: "Accessories" },
  { label: "Furniture", value: "Furniture" },
  { label: "Hardware", value: "Hardware" },
  { label: "Office Supplies", value: "Office Supplies" },
  { label: "Packaging", value: "Packaging" },
];

/**
 * Single source of truth for backend-aligned RBAC matrix
 */
export const RBAC_MATRIX = [
  {
    module: "Dashboard",
    action: "View KPIs, charts & low-stock alerts",
    admin: true,
    sales: true,
    warehouse: true,
    viewer: true,
  },
  {
    module: "Users",
    action: "List, create, edit roles & deactivate users",
    admin: true,
    sales: false,
    warehouse: false,
    viewer: false,
  },
  {
    module: "Products",
    action: "Browse catalog & product details",
    admin: true,
    sales: true,
    warehouse: true,
    viewer: true,
  },
  {
    module: "Products",
    action: "Create, edit & deactivate products",
    admin: true,
    sales: false,
    warehouse: false,
    viewer: false,
  },
  {
    module: "Orders",
    action: "View orders (Sales: own orders only)",
    admin: true,
    sales: "own",
    warehouse: false,
    viewer: true,
  },
  {
    module: "Orders",
    action: "Create new customer orders",
    admin: true,
    sales: true,
    warehouse: false,
    viewer: false,
  },
  {
    module: "Orders",
    action: "Update order fulfillment status",
    admin: true,
    sales: "own",
    warehouse: false,
    viewer: false,
  },
  {
    module: "Stock",
    action: "Update stock levels (restock / adjust / damage)",
    admin: true,
    sales: false,
    warehouse: true,
    viewer: false,
  },
  {
    module: "Stock",
    action: "Inspect immutable stock movement logs",
    admin: true,
    sales: false,
    warehouse: true,
    viewer: false,
  },
  {
    module: "AI Copilot",
    action: "Chat with role-scoped Gemini assistant",
    admin: true,
    sales: true,
    warehouse: true,
    viewer: true,
  },
];

export const AI_STARTER_PROMPTS = {
  admin: [
    "Give me a weekly governance checklist for users, orders, and low stock.",
    "What reorder strategy should I use for fast-moving Electronics SKUs?",
    "How do I structure safe RBAC delegation across Sales and Warehouse?",
  ],
  sales: [
    "Draft a concise order confirmation checklist for new customers.",
    "When should I escalate a pending order to the warehouse team?",
    "How can I prevent overselling during peak order volume?",
  ],
  warehouse: [
    "Best practices for recording stock adjustments vs. damage logs.",
    "Create a quick daily cycle-count routine for low-stock bins.",
    "How should I document supplier restocks in the audit trail?",
  ],
  viewer: [
    "Which inventory metrics should stakeholders review each week?",
    "Explain how low-stock reorder thresholds protect fulfillment.",
    "What reports and records are visible under Viewer permissions?",
  ],
};
