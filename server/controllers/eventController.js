const db = require("../database/db");
const validateDetails = require("../utils/validateDetails");

function findEvent(id, userId = null) {
    return db.prepare(`
        SELECT
            e.*,
            u.name AS organizer_name,
            r.title AS report_title,
            r.status AS report_status,
            (
                SELECT COUNT(*)
                FROM participants p
                WHERE p.event_id = e.id
            ) AS participant_count,
            EXISTS (
                SELECT 1
                FROM participants p
                WHERE p.event_id = e.id
                AND p.user_id = ?
            ) AS is_joined
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        JOIN reports r ON e.report_id = r.id
        WHERE e.id = ?
    `).get(userId, id);
}

function getEvents(req, res) {
    try {
        const userId = req.session.userId || null;

        const events = db.prepare(`
            SELECT
                e.*,
                u.name AS organizer_name,
                r.title AS report_title,
                r.status AS report_status,
                (
                    SELECT COUNT(*)
                    FROM participants p
                    WHERE p.event_id = e.id
                ) AS participant_count,
                EXISTS (
                    SELECT 1
                    FROM participants p
                    WHERE p.event_id = e.id
                    AND p.user_id = ?
                ) AS is_joined
            FROM events e
            JOIN users u ON e.organizer_id = u.id
            JOIN reports r ON e.report_id = r.id
            ORDER BY e.event_date ASC
        `).all(userId);

        return res.json(events);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to retrieve events"
        });
    }
}

function getEventById(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = findEvent(
            id,
            req.session.userId || null
        );

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        return res.json(event);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to retrieve event"
        });
    }
}

function validateEvent(body) {
    const details = validateDetails(body);
    const { report_id, capacity, event_date } = body || {};
    if (!details || !Number.isSafeInteger(report_id) || report_id <= 0 ||
        !Number.isInteger(capacity) || capacity < 2 || capacity > 100 ||
        typeof event_date !== "string") {
        return null;
    }
    const date = new Date(event_date);
    if (!Number.isFinite(date.getTime()) || date.getTime() <= Date.now() ||
        date.toISOString() !== event_date) {
        return null;
    }
    return { ...details, report_id, capacity, event_date };
}

const invalidEvent = "Check the report, title and location. Use at least three different words in the description, a future date and 2–100 places.";

function createEvent(req, res) {
    try {
        const input = validateEvent(req.body);
        if (!input) {
            return res.status(400).json({ message: invalidEvent });
        }
        const { report_id, title, description, location, event_date, capacity } = input;

        const report = db.prepare(`
            SELECT id, status
            FROM reports
            WHERE id = ?
        `).get(report_id);

        if (!report) {
            return res.status(404).json({
                message: "Associated report not found"
            });
        }

        if (report.status === "resolved") {
            return res.status(409).json({
                message: "This report is already resolved"
            });
        }

        const userId = req.session.userId;

        db.exec("BEGIN");

        let eventId;

        try {
            const result = db.prepare(`
                INSERT INTO events (
                    organizer_id,
                    report_id,
                    title,
                    description,
                    location,
                    event_date,
                    capacity
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `).run(
                userId,
                report_id,
                title,
                description,
                location,
                event_date,
                capacity
            );

            eventId = Number(result.lastInsertRowid);

            db.prepare(`
                INSERT INTO participants (event_id, user_id)
                VALUES (?, ?)
            `).run(eventId, userId);

            db.prepare(`
                UPDATE reports
                SET status = 'scheduled'
                WHERE id = ?
                AND status = 'reported'
            `).run(report_id);

            db.exec("COMMIT");

        } catch (error) {
            db.exec("ROLLBACK");
            throw error;
        }

        return res.status(201).json({
            message: "Event created successfully",
            event: findEvent(eventId, userId)
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to create event"
        });
    }
}

function updateEvent(req, res) {
    const id = Number(req.params.id);
    const userId = req.session.userId;
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid event ID" });
    }

    const event = findEvent(id, userId);
    if (!event) {
        return res.status(404).json({ message: "Event not found" });
    }
    if (event.organizer_id !== userId) {
        return res.status(403).json({ message: "Only the organizer can edit this event" });
    }
    if (Date.parse(event.event_date) <= Date.now() || event.report_status === "resolved") {
        return res.status(409).json({ message: "Only upcoming, unresolved events can be edited" });
    }

    const input = validateEvent(req.body);
    if (!input || input.report_id !== event.report_id) {
        return res.status(400).json({ message: invalidEvent + " Keep the same report." });
    }
    if (input.capacity < event.participant_count) {
        return res.status(409).json({ message: "Capacity cannot be below the number already signed up" });
    }
    const detailsChanged = ["title", "description", "event_date", "location"]
        .some(field => input[field] !== event[field]);
    if (event.participant_count > 1 && detailsChanged) {
        return res.status(409).json({ message: "Only capacity can change after another volunteer joins" });
    }

    // Recheck attendance at write time in case a volunteer joined while editing.
    const result = db.prepare(`
        UPDATE events SET title = ?, description = ?, location = ?, event_date = ?, capacity = ?
        WHERE id = ? AND organizer_id = ?
        AND (SELECT COUNT(*) FROM participants WHERE event_id = events.id) <= ?
    `).run(input.title, input.description, input.location, input.event_date,
        input.capacity, id, userId, detailsChanged ? 1 : input.capacity);

    if (!result.changes) {
        return res.status(409).json({ message: "Attendance changed. Refresh the event and try again." });
    }
    return res.json({ message: "Event updated successfully", event: findEvent(id, userId) });
}

function joinEvent(req, res) {
    const id = Number(req.params.id);
    const userId = req.session.userId;
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ message: "Invalid event ID" });
    }

    const event = findEvent(id, userId);
    if (!event) {
        return res.status(404).json({ message: "Event not found" });
    }
    if (event.is_joined) {
        return res.status(409).json({ message: "You have already joined this event" });
    }
    if (event.report_status === "resolved" || Date.parse(event.event_date) <= Date.now()) {
        return res.status(409).json({ message: "This event is closed to new volunteers" });
    }

    // SQLite checks the last place and inserts in one write, even for concurrent requests.
    const result = db.prepare(`
        INSERT INTO participants (event_id, user_id)
        SELECT e.id, ? FROM events e JOIN reports r ON r.id = e.report_id
        WHERE e.id = ? AND r.status != 'resolved' AND e.event_date > ?
        AND (e.capacity IS NULL OR
            (SELECT COUNT(*) FROM participants p WHERE p.event_id = e.id) < e.capacity)
        ON CONFLICT(event_id, user_id) DO NOTHING
    `).run(userId, id, new Date().toISOString());

    if (result.changes === 0) {
        return res.status(409).json({ message: "No place available. Refresh the event and try again." });
    }
    return res.status(201).json({
        message: "Event joined successfully",
        event: findEvent(id, userId)
    });
}

function leaveEvent(req, res) {
    try {
        const id = Number(req.params.id);
        const userId = req.session.userId;

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = db.prepare(`
            SELECT id, organizer_id, event_date
            FROM events
            WHERE id = ?
        `).get(id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (event.organizer_id === userId) {
            return res.status(403).json({
                message: "The organizer cannot leave their own event"
            });
        }

        if (new Date(event.event_date).getTime() <= Date.now()) {
            return res.status(409).json({
                message: "This event has already started or passed"
            });
        }

        const result = db.prepare(`
            DELETE FROM participants
            WHERE event_id = ?
            AND user_id = ?
        `).run(id, userId);

        if (result.changes === 0) {
            return res.status(404).json({
                message: "You have not joined this event"
            });
        }

        return res.json({
            message: "Event left successfully",
            event: findEvent(id, userId)
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to leave event"
        });
    }
}


function completeEvent(req, res) {
    try {
        const id = Number(req.params.id);
        const userId = req.session.userId;

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = db.prepare(`
            SELECT *
            FROM events
            WHERE id = ?
        `).get(id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (event.organizer_id !== userId) {
            return res.status(403).json({
                message: "Only the organizer can complete this event"
            });
        }

        if (new Date(event.event_date).getTime() > Date.now()) {
            return res.status(409).json({
                message: "The event has not started yet"
            });
        }

        const result = db.prepare(`
            UPDATE reports
            SET status = 'resolved'
            WHERE id = ?
            AND status != 'resolved'
        `).run(event.report_id);

        if (result.changes === 0) {
            return res.status(409).json({
                message: "The associated report is already resolved"
            });
        }

        return res.json({
            message: "Associated report marked as resolved"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to complete event"
        });
    }
}


function deleteEvent(req, res) {
    try {
        const id = Number(req.params.id);
        const userId = req.session.userId;

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        db.exec("BEGIN IMMEDIATE");

        try {
            const event = db.prepare(`
                SELECT id, organizer_id, report_id
                FROM events
                WHERE id = ?
            `).get(id);

            if (!event) {
                db.exec("ROLLBACK");

                return res.status(404).json({
                    message: "Event not found"
                });
            }

            if (event.organizer_id !== userId) {
                db.exec("ROLLBACK");

                return res.status(403).json({
                    message: "Only the organizer can delete this event"
                });
            }

            db.prepare(`
                DELETE FROM events
                WHERE id = ?
            `).run(id);

            db.prepare(`
                UPDATE reports
                SET status = 'reported'
                WHERE id = ?
                AND status = 'scheduled'
                AND NOT EXISTS (
                    SELECT 1
                    FROM events
                    WHERE report_id = ?
                )
            `).run(event.report_id, event.report_id);

            db.exec("COMMIT");

        } catch (error) {
            db.exec("ROLLBACK");
            throw error;
        }

        return res.json({
            message: "Event deleted successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to delete event"
        });
    }
}
module.exports = {
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    joinEvent,
    leaveEvent,
    completeEvent,
    deleteEvent
};
