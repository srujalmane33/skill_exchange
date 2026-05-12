const allowedOrigins = new Set([
    "http://localhost:5173",
    ...(process.env.CLIENT_URL || "")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
]);

const isAllowedOrigin = (origin) => {
    if (!origin) return true;

    try {
        const { hostname } = new URL(origin);
        return allowedOrigins.has(origin) || hostname.endsWith(".vercel.app");
    } catch {
        return false;
    }
};

const corsOptions = {
    origin(origin, callback) {
        callback(null, isAllowedOrigin(origin));
    },
    credentials: true
};

module.exports = {
    corsOptions,
    isAllowedOrigin
};
