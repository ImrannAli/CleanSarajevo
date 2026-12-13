
const express = require("express");

const requireAuth = require("../middleware/authMiddleware");

const {
    getEvents,
    getEventById,
    createEvent,
    joinEvent,
    leaveEvent,
    completeEvent
} = require("../controllers/eventController");

const router = express.Router();

router.get("/", getEvents);

router.get("/:id", getEventById);

router.post("/", requireAuth, createEvent);

router.post("/:id/join", requireAuth, joinEvent);

router.delete("/:id/leave", requireAuth, leaveEvent);

router.patch("/:id/complete", requireAuth, completeEvent);

module.exports = router;
