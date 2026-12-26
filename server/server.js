
const express = require("express");
const session = require("express-session");

const db = require("./database/db");
const reportRoutes = require("./routes/reportRoutes");
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();
const PORT = 3000;
const demo = process.env.CLEANSARAJEVO_DEMO === "1";

if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing");
}

// In the local demo the OS chooses a free port. Only accept our own loopback host.
if (demo) {
    app.use((req, res, next) => {
        if (req.get("Host") !== `127.0.0.1:${req.socket.localPort}`) {
            return res.status(403).json({ message: "Invalid demo host" });
        }
        next();
    });
}

app.use(express.json({ limit: "16kb" }));

app.use(session({
    name: "cleansarajevo.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

app.use((req, res, next) => {
    if (
        ["POST", "PUT", "PATCH", "DELETE"].includes(req.method)
    ) {
        const origin = req.get("Origin");

        const allowedOrigins = demo
            ? [`http://127.0.0.1:${req.socket.localPort}`]
            : ["http://localhost:5173", "http://localhost:3000"];

        if (origin && !allowedOrigins.includes(origin)) {
            return res.status(403).json({
                message: "Origin not allowed"
            });
        }
    }

    next();
});

app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/events", eventRoutes);
app.use("/api", dashboardRoutes);

app.get("/api/health", (req, res) => {
    try {
        db.prepare("SELECT 1 AS test").get();

        res.json({
            project: "CleanSarajevo",
            status: "running",
            database: "connected"
        });

    } catch (error) {
        res.status(500).json({
            project: "CleanSarajevo",
            status: "running",
            database: "error"
        });
    }
});

app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON"
        });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({
            message: "Request too large"
        });
    }

    console.error(error);

    return res.status(500).json({
        message: "Internal server error"
    });
});

if (require.main === module) {
    app.listen(PORT, "127.0.0.1", () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

module.exports = app;
