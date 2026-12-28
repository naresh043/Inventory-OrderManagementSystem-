const DEFAULT_ALLOWED_ORIGINS = [
  // Local frontend URLs (Vite dev server & Vite preview)
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
];

const normalizeOrigin = (origin) => origin.trim().replace(/\/+$/, "");

const getAllowedOrigins = () => {
  const envOrigins = [
    process.env.CLIENT_URL,
    ...(process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(",") : []),
  ]
    .filter(Boolean)
    .map(normalizeOrigin);

  return [...new Set([...DEFAULT_ALLOWED_ORIGINS, ...envOrigins])];
};

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (curl, Postman, server health checks)
    if (!origin) {
      return callback(null, true);
    }

    const allowedOrigins = getAllowedOrigins();
    if (allowedOrigins.includes(normalizeOrigin(origin))) {
      return callback(null, true);
    }

    const error = new Error(`CORS policy does not allow origin: ${origin}`);
    error.statusCode = 403;
    return callback(error);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

module.exports = {
  corsOptions,
  getAllowedOrigins,
  DEFAULT_ALLOWED_ORIGINS,
};
