const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const connectDB = require("./config/db");

const wishRoutes = require("./routes/wishRoutes");
const rsvpRoutes = require("./routes/rsvpRoutes");
const adminRoutes = require("./routes/adminRoutes");
const weddingRoutes = require("./routes/weddingRoutes");

const app = express();

// Trust reverse proxy headers (Render, Railway, Vercel, Nginx) for rate limiting
app.set("trust proxy", 1);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(
    helmet({
        crossOriginResourcePolicy: { policy: "cross-origin" },
    })
);

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

app.use(
    cors({
        origin(origin, callback) {
            if (!origin) return callback(null, true);
            const normalized = origin.replace(/\/$/, "");
            if (allowedOrigins.includes(normalized)) {
                return callback(null, true);
            }
            return callback(new Error("Not allowed by CORS"));
        },
    })
);

app.use(express.json({ limit: "200kb" }));

app.use("/uploads", express.static(uploadsDir));

app.use("/api", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false,
}));

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Royal Wedding API is running!",
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        status: "ok",
    });
});

app.use("/api/wishes", wishRoutes);
app.use("/api/rsvp", rsvpRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", weddingRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
