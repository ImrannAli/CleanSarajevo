
const db = require("../database/db");



function findEvent(id, userId = null) {
    return db.prepare(`
        SELECT
            e.*,
            u.name AS organizer_name,
            r.title AS report_title,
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

function createEvent(req, res) {
    try {
        const {
            report_id,
            title,
            description,
            location,
            event_date
        } = req.body || {};

        if (
            !Number.isSafeInteger(report_id) ||
            report_id <= 0 ||
            typeof title !== "string" ||
            typeof description !== "string" ||
            typeof location !== "string" ||
            typeof event_date !== "string"
        ) {
            return res.status(400).json({
                message: "Invalid event information"
            });
        }

        const cleanTitle = title.trim();
        const cleanDescription = description.trim();
        const cleanLocation = location.trim();
        const eventDate = new Date(event_date);

        if (
            cleanTitle.length < 3 ||
            cleanTitle.length > 100 ||
            cleanDescription.length < 10 ||
            cleanDescription.length > 2000 ||
            cleanLocation.length < 2 ||
            cleanLocation.length > 200 ||
            Number.isNaN(eventDate.getTime()) ||
            eventDate.getTime() <= Date.now()
        ) {
            return res.status(400).json({
                message: "Invalid event information or date"
            });
        }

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
                    event_date
                )
                VALUES (?, ?, ?, ?, ?, ?)
            `).run(
                userId,
                report_id,
                cleanTitle,
                cleanDescription,
                cleanLocation,
                eventDate.toISOString()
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

function joinEvent(req, res) {
    try {
        const id = Number(req.params.id);
        const userId = req.session.userId;

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = db.prepare(`
            SELECT id, event_date
            FROM events
            WHERE id = ?
        `).get(id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        if (new Date(event.event_date).getTime() <= Date.now()) {
            return res.status(409).json({
                message: "This event has already started or passed"
            });
        }

        const result = db.prepare(`
            INSERT INTO participants (event_id, user_id)
            VALUES (?, ?)
            ON CONFLICT(event_id, user_id) DO NOTHING
        `).run(id, userId);

        if (result.changes === 0) {
            return res.status(409).json({
                message: "You have already joined this event"
            });
        }

        return res.status(201).json({
            message: "Event joined successfully",
            event: findEvent(id, userId)
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to join event"
        });
    }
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
    joinEvent,
    leaveEvent,
    completeEvent,
    deleteEvent
};
