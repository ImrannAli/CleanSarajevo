const requireAuth = require("../middleware/authMiddleware");

const {
    createReport,
    updateReport,
    deleteReport
} = require("../controllers/reportMutationController");

const express = require("express");

const {
    getReports,
    getReportById
} = require("../controllers/reportController");

const router = express.Router();

router.get("/", getReports);

router.get("/:id", getReportById);

router.post("/", requireAuth, createReport);

router.put("/:id", requireAuth, updateReport);

router.delete("/:id", requireAuth, deleteReport);
module.exports = router;
