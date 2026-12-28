const express = require("express");
require("dotenv").config();
const cors = require("cors");
const { errorResponse } = require("./utils/response");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/v1/auth", require("./routes/authRoutes"));
app.use("/api/v1/users", require("./routes/userRoutes"));
app.use("/api/v1/products", require("./routes/productRoutes"));
app.use("/api/v1/stock", require("./routes/stockRoutes"));
app.use("/api/v1/orders", require("./routes/orderRoutes"));
app.use("/api/v1/dashboard", require("./routes/dashboardRoutes"));
app.use("/api/v1/ai", require("./routes/aiRoutes"));

// 404 handler for unknown routes
app.use((req, res) => {
  return errorResponse({
    res,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    statusCode: 404,
    code: "NOT_FOUND",
  });
});

// Global error handler (e.g., malformed JSON body or unexpected errors)
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.status || err.statusCode || 500;
  return errorResponse({
    res,
    message:
      statusCode === 400
        ? "Invalid request payload"
        : err.message || "Internal server error",
    statusCode,
    code: statusCode === 400 ? "VALIDATION_ERROR" : "INTERNAL_ERROR",
  });
});

module.exports = app;
