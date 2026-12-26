

const db = require("../database/db");

function getReports(req, res) {
    try {
        const { status, category, location, search, priority } = req.query;

        const filters = { status, category, location, search, priority };

        for (const value of Object.values(filters)) {
            if (value !== undefined && typeof value !== "string") {
                return res.status(400).json({
                    message: "Invalid filter"
                });
            }
        }

        let sql = `
            SELECT reports.*, users.name AS author
            FROM reports
            JOIN users ON reports.user_id = users.id
            WHERE 1 = 1
        `;

        const params = [];

        if (priority) {
            if (!["Low", "Normal", "High"].includes(priority)) {
                return res.status(400).json({ message: "Invalid priority" });
            }
            sql += " AND reports.priority = ?";
            params.push(priority);
        }

        if (status) {
            sql += " AND reports.status = ?";
            params.push(status);
        }

        if (category) {
            sql += " AND reports.category = ?";
            params.push(category);
        }

        if (location) {
            sql += " AND reports.location = ?";
            params.push(location);
        }

        if (search) {
            sql += " AND (reports.title LIKE ? OR reports.description LIKE ?)";
            params.push(`%${search}%`, `%${search}%`);
        }

        sql += ` ORDER BY (reports.status = 'resolved'),
            CASE reports.priority WHEN 'High' THEN 0 WHEN 'Normal' THEN 1 ELSE 2 END,
            reports.created_at DESC, reports.id DESC`;

        const reports = db.prepare(sql).all(...params);

        res.json(reports);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve reports"
        });
    }
}

function getReportById(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        const report = db.prepare(`
            SELECT reports.*, users.name AS author
            FROM reports
            JOIN users ON reports.user_id = users.id
            WHERE reports.id = ?
        `).get(id);

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json(report);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve report"
        });
    }
}

module.exports = {
    getReports,
    getReportById
};
