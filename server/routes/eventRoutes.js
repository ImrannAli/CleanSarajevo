const express = require("express");

const requireAuth = require("../middleware/authMiddleware");

const {
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    joinEvent,
    leaveEvent,
    completeEvent,
    deleteEvent
} = require("../controllers/eventController");

const router = express.Router();

router.get("/", getEvents);

router.get("/:id", getEventById);

router.post("/", requireAuth, createEvent);

router.put("/:id", requireAuth, updateEvent);

router.post("/:id/join", requireAuth, joinEvent);

router.delete("/:id/leave", requireAuth, leaveEvent);

router.patch("/:id/complete", requireAuth, completeEvent);

router.delete("/:id", requireAuth, deleteEvent);

module.exports = router;