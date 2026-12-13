
const express = require("express");

const requireAuth = require("../middleware/authMiddleware");

const {
    getDashboard,
    getCommunityStats
} = require("../controllers/dashboardController");

const router = express.Router();

router.get("/dashboard", requireAuth, getDashboard);

router.get("/stats", getCommunityStats);

module.exports = router;
