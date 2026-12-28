import { DEMO_CREDENTIALS, createDemoSeed } from "./demoData";
import { ROLE_META } from "../utils/constants";

const DEMO_FLAG_KEY = "sp_demo_mode";
const DEMO_DB_KEY = "sp_demo_db";
const DEMO_ROLE_KEY = "sp_demo_role";
const DEMO_TOKEN = "demo-sandbox-token-stockpulse";

export const isDemoMode = () => {
  try {
    return localStorage.getItem(DEMO_FLAG_KEY) === "true";
  } catch {
    return false;
  }
};

export const isDemoCredential = (email = "", password = "") =>
  email.trim().toLowerCase() === DEMO_CREDENTIALS.email.toLowerCase() &&
  password === DEMO_CREDENTIALS.password;

export const getDemoDb = () => {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Recreate seed if corrupted
  }
  const fresh = createDemoSeed();
  localStorage.setItem(DEMO_DB_KEY, JSON.stringify(fresh));
  return fresh;
};

const saveDemoDb = (db) => {
  localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
};

export const getDemoActiveRole = () => {
  try {
    return localStorage.getItem(DEMO_ROLE_KEY) || DEMO_CREDENTIALS.defaultRole;
  } catch {
    return DEMO_CREDENTIALS.defaultRole;
  }
};

export const buildDemoUser = (role = getDemoActiveRole()) => {
  const safeRole = ROLE_META[role] ? role : "admin";
  return {
    id: "demo-user-admin",
    _id: "demo-user-admin",
    name: `Demo ${ROLE_META[safeRole].shortLabel}`,
    email: DEMO_CREDENTIALS.email,
    role: safeRole,
    isActive: true,
    lastLogin: new Date().toISOString(),
  };
};

export const startDemoSession = (role = DEMO_CREDENTIALS.defaultRole) => {
  localStorage.setItem(DEMO_FLAG_KEY, "true");
  localStorage.setItem(DEMO_ROLE_KEY, role);
  if (!localStorage.getItem(DEMO_DB_KEY)) {
    saveDemoDb(createDemoSeed());
  }
  const user = buildDemoUser(role);
  return { token: DEMO_TOKEN, user };
};

export const switchDemoActiveRole = (role) => {
  const safeRole = ROLE_META[role] ? role : "admin";
  localStorage.setItem(DEMO_ROLE_KEY, safeRole);
  const user = buildDemoUser(safeRole);
  localStorage.setItem("user", JSON.stringify(user));
  return user;
};

export const resetDemoDatabase = () => {
  const fresh = createDemoSeed();
  saveDemoDb(fresh);
  return fresh;
};

export const clearDemoSession = () => {
  localStorage.removeItem(DEMO_FLAG_KEY);
  localStorage.removeItem(DEMO_DB_KEY);
  localStorage.removeItem(DEMO_ROLE_KEY);
};

const delay = (ms = 140) => new Promise((resolve) => setTimeout(resolve, ms));

const ok = (message, data, extra = {}) => ({
  data: {
    success: true,
    message,
    data,
    ...extra,
  },
});

const fail = (status, message, code = "VALIDATION_ERROR") => ({
  error: {
    status,
    data: {
      success: false,
      message,
      error: { code, details: null },
    },
  },
});

function buildAiDemoReply(message, role, db) {
  const activeProducts = db.products.filter((p) => p.isActive);
  const lowStock = activeProducts.filter(
    (p) => p.stockQuantity < (p.reorderLevel || 10)
  );
  const pendingOrders = db.orders.filter((o) =>
    ["pending", "confirmed", "processing"].includes(o.status)
  );
  const roleLabel = ROLE_META[role]?.label || role;
  const q = message.toLowerCase();

  if (q.includes("low") || q.includes("reorder") || q.includes("restock")) {
    const list = lowStock
      .slice(0, 4)
      .map((p) => `- **${p.name}** (\`${p.sku}\`): ${p.stockQuantity} left (min ${p.reorderLevel})`)
      .join("\n");
    return `Here are the top low-stock alerts in the demo sandbox (${lowStock.length} total):\n\n${
      list || "- All SKUs are currently healthy!"
    }\n\n*Simulated Demo AI response scoped to **${roleLabel}**.*`;
  }

  if (q.includes("order") || q.includes("fulfill") || q.includes("pending")) {
    if (role === "warehouse") {
      return `Under **Warehouse Staff** permissions, direct order management is restricted. Focus on fulfilling pending stock movements (${lowStock.length} SKUs currently below reorder threshold) and keep audit logs updated.\n\n*Simulated Demo AI response scoped to **${roleLabel}**.*`;
    }
    return `There are currently **${pendingOrders.length}** active orders in the demo pipeline (${db.orders.length} total).\n- Prioritize **Pending** orders first to confirm stock allocation.\n- Verify customer phone and delivery notes before moving to **Shipped**.\n- Stock is deducted automatically with a matching audit log on every new order.\n\n*Simulated Demo AI response scoped to **${roleLabel}**.*`;
  }

  if (q.includes("rbac") || q.includes("role") || q.includes("permission") || q.includes("viewer")) {
    const perms = (ROLE_META[role]?.permissions || []).map((p) => `- ${p}`).join("\n");
    return `Your active **${roleLabel}** permissions include:\n\n${perms}\n\nUse the **Demo Role Switcher** in the top bar to test Admin, Sales, Warehouse, and Viewer views instantly!\n\n*Simulated Demo AI response.*`;
  }

  if (q.includes("damage") || q.includes("adjustment") || q.includes("log") || q.includes("cycle")) {
    return `Best practices for StockPulse movement logs:\n- Use **restock** for inbound supplier shipments.\n- Use **damage** with a negative quantity for spoiled or broken units.\n- Use **adjustment** for physical cycle-count reconciliations.\n- Always record a concise reason so **${roleLabel}** audit reviews stay transparent.\n\n*Simulated Demo AI response.*`;
  }

  return `I'm running in **Interactive Demo Mode** as your **${roleLabel}** copilot. Right now the sandbox tracks **${activeProducts.length}** active SKUs, **${lowStock.length}** low-stock alerts, **${db.orders.length}** orders, and **${db.stockLogs.length}** stock audit events.\n\nTry asking about **low-stock reorders**, **pending orders**, **movement logs**, or **role permissions**!`;
}

/**
 * Handles RTK Query requests cleanly against the local browser demo sandbox
 */
export async function handleDemoRequest(args) {
  await delay(140);

  const urlObj = typeof args === "string" ? { url: args, method: "GET" } : args || {};
  const rawUrl = String(urlObj.url || "");
  const method = String(urlObj.method || "GET").toUpperCase();
  const params = urlObj.params || {};
  const body = urlObj.body || {};

  const [path] = rawUrl.split("?");
  const db = getDemoDb();
  const activeRole = getDemoActiveRole();
  const activeUser = buildDemoUser(activeRole);

  /* ===== AUTH ===== */
  if (path === "/auth/me" && method === "GET") {
    return ok("Demo profile fetched", activeUser);
  }
  if (path === "/auth/logout" && method === "POST") {
    return ok("Logged out successfully", null);
  }

  /* ===== DASHBOARD ===== */
  if (path === "/dashboard/admin" && method === "GET") {
    const activeUsers = db.users.filter((u) => u.isActive).length;
    const activeProducts = db.products.filter((p) => p.isActive);
    const lowStockProducts = activeProducts
      .filter((p) => p.stockQuantity < (p.reorderLevel || 10))
      .sort((a, b) => a.stockQuantity - b.stockQuantity);
    const recentOrders = [...db.orders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 4)
      .map((o) => ({
        _id: o._id,
        orderNumber: o.orderNumber,
        status: o.status,
        totalAmount: o.totalAmount,
        createdAt: o.createdAt,
      }));

    return ok("Demo dashboard data loaded", {
      totalUsers: activeUsers,
      totalProducts: activeProducts.length,
      totalOrders: db.orders.length,
      lowStockCount: lowStockProducts.length,
      recentOrders,
      lowStockProducts: lowStockProducts.slice(0, 5),
    });
  }

  /* ===== PRODUCTS ===== */
  if (path === "/products" && method === "GET") {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Number(params.limit) || 10);
    const active = db.products.filter((p) => p.isActive);
    const total = active.length;
    const start = (page - 1) * limit;
    const slice = active.slice(start, start + limit);
    return ok("Products fetched successfully", slice, {
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  }

  if (path === "/products" && method === "POST") {
    if (activeRole !== "admin") {
      return fail(403, "Only Admins can create products", "FORBIDDEN");
    }
    const newProduct = {
      _id: `prod-${Date.now()}`,
      name: body.name,
      sku: String(body.sku || `SKU-${Date.now()}`).toUpperCase(),
      category: body.category || "Electronics",
      price: Number(body.price) || 0,
      stockQuantity: Number(body.stockQuantity) || 0,
      reorderLevel: Number(body.reorderLevel ?? 10),
      description: body.description || "",
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.products.unshift(newProduct);
    saveDemoDb(db);
    return ok("Product created successfully", newProduct);
  }

  const productMatch = path.match(/^\/products\/([^/]+)$/);
  if (productMatch) {
    const id = productMatch[1];
    const prod = db.products.find((p) => p._id === id);
    if (!prod) return fail(404, "Product not found", "NOT_FOUND");
    if (method === "GET") return ok("Product fetched", prod);
    if (method === "PUT") {
      if (activeRole !== "admin") {
        return fail(403, "Only Admins can edit products", "FORBIDDEN");
      }
      Object.assign(prod, {
        name: body.name ?? prod.name,
        category: body.category ?? prod.category,
        price: body.price !== undefined ? Number(body.price) : prod.price,
        stockQuantity:
          body.stockQuantity !== undefined ? Number(body.stockQuantity) : prod.stockQuantity,
        reorderLevel:
          body.reorderLevel !== undefined ? Number(body.reorderLevel) : prod.reorderLevel,
        description: body.description ?? prod.description,
        updatedAt: new Date().toISOString(),
      });
      saveDemoDb(db);
      return ok("Product updated successfully", prod);
    }
    if (method === "DELETE") {
      if (activeRole !== "admin") {
        return fail(403, "Only Admins can delete products", "FORBIDDEN");
      }
      prod.isActive = false;
      saveDemoDb(db);
      return ok("Product deactivated successfully", null);
    }
  }

  /* ===== ORDERS ===== */
  if (path === "/orders" && method === "GET") {
    if (activeRole === "warehouse") {
      return fail(403, "Warehouse role cannot view orders", "FORBIDDEN");
    }
    const list =
      activeRole === "sales"
        ? db.orders.filter(
            (o) =>
              o.createdBy?._id === activeUser.id ||
              o.createdBy?.role === "sales"
          )
        : db.orders;
    return ok("Orders fetched successfully", list);
  }

  if (path === "/orders" && method === "POST") {
    if (activeRole !== "admin" && activeRole !== "sales") {
      return fail(403, "Only Admin or Sales can create orders", "FORBIDDEN");
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return fail(400, "Order must contain at least one item");
    }

    let totalAmount = 0;
    const orderItems = [];
    for (const item of body.items) {
      const prod = db.products.find((p) => p._id === item.product && p.isActive);
      if (!prod) return fail(404, "Product not found or inactive", "NOT_FOUND");
      const qty = Number(item.quantity);
      if (prod.stockQuantity < qty) {
        return fail(400, `Insufficient stock for product ${prod.name}`);
      }
      const subtotal = qty * prod.price;
      totalAmount += subtotal;
      orderItems.push({
        product: prod._id,
        productName: prod.name,
        quantity: qty,
        priceAtOrder: prod.price,
        subtotal,
      });
    }

    const orderNumber = `ORD-${Date.now().toString().slice(-8)}`;
    const now = new Date().toISOString();
    const order = {
      _id: `ord-${Date.now()}`,
      orderNumber,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone || "",
      notes: body.notes || "",
      items: orderItems,
      totalAmount,
      status: "pending",
      orderDate: now,
      createdAt: now,
      createdBy: {
        _id: activeUser.id,
        name: activeUser.name,
        email: activeUser.email,
        role: activeRole,
      },
    };

    db.orders.unshift(order);

    // Deduct stock & append audit logs identically to the real backend
    orderItems.forEach((line, idx) => {
      const prod = db.products.find((p) => p._id === line.product);
      if (!prod) return;
      const before = prod.stockQuantity;
      prod.stockQuantity = Math.max(0, before - line.quantity);
      prod.updatedAt = now;
      db.stockLogs.unshift({
        _id: `log-${Date.now()}-${idx}`,
        product: prod._id,
        productName: prod.name,
        changeType: "sale",
        quantityBefore: before,
        quantityChanged: -line.quantity,
        quantityAfter: prod.stockQuantity,
        reason: `Order placed (${orderNumber})`,
        performedBy: { _id: activeUser.id, name: activeUser.name, role: activeRole },
        createdAt: now,
      });
    });

    saveDemoDb(db);
    return ok("Order created successfully", order);
  }

  const orderStatusMatch = path.match(/^\/orders\/([^/]+)\/status$/);
  if (orderStatusMatch && method === "PUT") {
    if (activeRole !== "admin" && activeRole !== "sales") {
      return fail(403, "Only Admin or Sales can update order status", "FORBIDDEN");
    }
    const order = db.orders.find((o) => o._id === orderStatusMatch[1]);
    if (!order) return fail(404, "Order not found", "NOT_FOUND");
    order.status = body.status;
    saveDemoDb(db);
    return ok("Order status updated successfully", {
      id: order._id,
      status: order.status,
    });
  }

  /* ===== STOCK ===== */
  if (path === "/stock/logs" && method === "GET") {
    if (activeRole !== "admin" && activeRole !== "warehouse") {
      return fail(403, "Only Admin or Warehouse can inspect stock logs", "FORBIDDEN");
    }
    let logs = [...db.stockLogs];
    if (params.productId) logs = logs.filter((l) => l.product === params.productId);
    if (params.changeType) logs = logs.filter((l) => l.changeType === params.changeType);
    return ok("Stock logs fetched successfully", logs);
  }

  if (path === "/stock/update" && method === "PUT") {
    if (activeRole !== "admin" && activeRole !== "warehouse") {
      return fail(403, "Only Admin or Warehouse can update stock", "FORBIDDEN");
    }
    const prod = db.products.find((p) => p._id === body.productId && p.isActive);
    if (!prod) return fail(404, "Product not found", "NOT_FOUND");
    const delta = Number(body.quantityChanged);
    if (!Number.isFinite(delta) || delta === 0) {
      return fail(400, "quantityChanged must be a non-zero number");
    }
    const before = prod.stockQuantity;
    const after = before + delta;
    if (after < 0) return fail(400, "Stock cannot be negative");

    const now = new Date().toISOString();
    prod.stockQuantity = after;
    prod.updatedAt = now;
    const log = {
      _id: `log-${Date.now()}`,
      product: prod._id,
      productName: prod.name,
      changeType: body.changeType || "adjustment",
      quantityBefore: before,
      quantityChanged: delta,
      quantityAfter: after,
      reason: body.reason || "",
      notes: body.notes || "",
      performedBy: { _id: activeUser.id, name: activeUser.name, role: activeRole },
      createdAt: now,
    };
    db.stockLogs.unshift(log);
    saveDemoDb(db);
    return ok("Stock updated successfully", {
      productId: prod._id,
      productName: prod.name,
      quantityBefore: before,
      quantityAfter: after,
      logId: log._id,
    });
  }

  /* ===== USERS ===== */
  if (path === "/users" && method === "GET") {
    if (activeRole !== "admin") {
      return fail(403, "Admin access required", "FORBIDDEN");
    }
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Number(params.limit) || 5);
    const search = String(params.search || "").trim().toLowerCase();

    let list = db.users.filter((u) => u.isActive && u.id !== activeUser.id);
    if (params.role) list = list.filter((u) => u.role === params.role);
    if (search) {
      list = list.filter(
        (u) =>
          u.name.toLowerCase().includes(search) ||
          u.email.toLowerCase().includes(search)
      );
    }

    const total = list.length;
    const start = (page - 1) * limit;
    const slice = list.slice(start, start + limit);
    return ok("Users fetched successfully", slice, {
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  }

  if (path === "/users" && method === "POST") {
    if (activeRole !== "admin") {
      return fail(403, "Admin access required", "FORBIDDEN");
    }
    const exists = db.users.find(
      (u) => u.email.toLowerCase() === String(body.email || "").toLowerCase()
    );
    if (exists) return fail(400, "User already exists with this email");

    const newUser = {
      id: `demo-user-${Date.now()}`,
      name: body.name,
      email: body.email,
      role: body.role || "viewer",
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    db.users.unshift(newUser);
    saveDemoDb(db);
    return ok("User created successfully", newUser);
  }

  const userRoleMatch = path.match(/^\/users\/([^/]+)\/role$/);
  if (userRoleMatch && method === "PUT") {
    if (activeRole !== "admin") {
      return fail(403, "Admin access required", "FORBIDDEN");
    }
    const target = db.users.find((u) => u.id === userRoleMatch[1]);
    if (!target) return fail(404, "User not found", "NOT_FOUND");
    target.role = body.role;
    saveDemoDb(db);
    return ok("User role updated successfully", {
      id: target.id,
      role: target.role,
    });
  }

  const userDeleteMatch = path.match(/^\/users\/([^/]+)$/);
  if (userDeleteMatch && method === "DELETE") {
    if (activeRole !== "admin") {
      return fail(403, "Admin access required", "FORBIDDEN");
    }
    const target = db.users.find((u) => u.id === userDeleteMatch[1]);
    if (!target) return fail(404, "User not found", "NOT_FOUND");
    target.isActive = false;
    saveDemoDb(db);
    return ok("User deactivated successfully", null);
  }

  /* ===== AI ASSISTANT ===== */
  if (path === "/ai/chat" && method === "POST") {
    const reply = buildAiDemoReply(String(body.message || ""), activeRole, db);
    return ok("AI demo response generated", { reply });
  }

  return fail(404, `Demo route not found: ${method} ${path}`, "NOT_FOUND");
}
