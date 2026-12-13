
const db = require("../database/db");

function getDashboard(req, res) {
    try {
        const userId = req.session.userId;

        const user = db.prepare(`
            SELECT id, name, email, created_at
            FROM users
            WHERE id = ?
        `).get(userId);

        if (!user) {
            return res.status(401).json({
                message: "Not authenticated"
            });
        }

        const reports = db.prepare(`
            SELECT *
            FROM reports
            WHERE user_id = ?
            ORDER BY created_at DESC
        `).all(userId);

        const organizedEvents = db.prepare(`
            SELECT *
            FROM events
            WHERE organizer_id = ?
            ORDER BY event_date ASC
        `).all(userId);

        const joinedEvents = db.prepare(`
            SELECT e.*, p.joined_at
            FROM participants p
            JOIN events e ON p.event_id = e.id
            WHERE p.user_id = ?
            ORDER BY e.event_date ASC
        `).all(userId);

        const stats = {
            reportsSubmitted: reports.length,

            resolvedReports: reports.filter(
                report => report.status === "resolved"
            ).length,

            eventsOrganized: organizedEvents.length,

            eventsJoined: joinedEvents.length
        };

        return res.json({
            user,
            reports,
            organizedEvents,
            joinedEvents,
            stats
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to retrieve dashboard"
        });
    }
}

function getCommunityStats(req, res) {
    try {
        const stats = db.prepare(`
            SELECT
                (SELECT COUNT(*) FROM users)
                    AS totalUsers,

                (SELECT COUNT(*) FROM reports)
                    AS totalReports,

                (SELECT COUNT(*) FROM reports
                    WHERE status = 'resolved')
                    AS resolvedReports,

                (SELECT COUNT(*) FROM events)
                    AS totalEvents,

                (SELECT COUNT(*) FROM participants)
                    AS totalParticipations
        `).get();

        return res.json(stats);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to retrieve statistics"
        });
    }
}

module.exports = {
    getDashboard,
    getCommunityStats
};
