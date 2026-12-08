
const express = require("express");
const db = require("./database/db");

const reportRoutes = require("./routes/reportRoutes");

const app = express();
const PORT = 3000;

app.use(express.json());

app.use("/api/reports", reportRoutes);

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

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
