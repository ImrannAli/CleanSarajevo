const db = require("../database/db");
const validateDetails = require("../utils/validateDetails");

const categories = ["Litter", "Illegal dumping", "Waste", "Pollution", "Public Spaces"];

function validateReport(body, defaultPriority = "Normal") {
    const details = validateDetails(body);
    const { category, priority = defaultPriority } = body || {};
    if (!details || !categories.includes(category) || !["Low", "Normal", "High"].includes(priority)) {
        return null;
    }
    return { ...details, category, priority };
}

function createReport(req, res) {
    try {
        const report = validateReport(req.body);

        if (!report) {
            return res.status(400).json({
                message: "Check the title, location, category and priority. Describe the issue in at least three different words (10–2000 characters)."
            });
        }

        const userId = req.session.userId;

        const result = db.prepare(`
            INSERT INTO reports
            (user_id, title, description, location, category, priority, status)
            VALUES (?, ?, ?, ?, ?, ?, 'reported')
        `).run(
            userId,
            report.title,
            report.description,
            report.location,
            report.category,
            report.priority
        );

        const newReport = db.prepare(`
            SELECT * FROM reports WHERE id = ?
        `).get(result.lastInsertRowid);

        return res.status(201).json({
            message: "Report created successfully",
            report: newReport
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to create report"
        });
    }
}

function updateReport(req, res) {
    try {
        const id = Number(req.params.id);
        const userId = req.session.userId;

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        const existingReport = db.prepare(`
            SELECT * FROM reports WHERE id = ?
        `).get(id);

        if (!existingReport) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        if (existingReport.user_id !== userId) {
            return res.status(403).json({
                message: "You cannot edit another user's report"
            });
        }

        const report = validateReport(req.body, existingReport.priority);

        if (!report) {
            return res.status(400).json({
                message: "Check the title, location, category and priority. Describe the issue in at least three different words (10–2000 characters)."
            });
        }

        db.prepare(`
            UPDATE reports
            SET title = ?,
                description = ?,
                location = ?,
                category = ?,
                priority = ?
            WHERE id = ? AND user_id = ?
        `).run(
            report.title,
            report.description,
            report.location,
            report.category,
            report.priority,
            id,
            userId
        );

        const updatedReport = db.prepare(`
            SELECT * FROM reports WHERE id = ?
        `).get(id);

        return res.json({
            message: "Report updated successfully",
            report: updatedReport
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to update report"
        });
    }
}

function deleteReport(req, res) {
    try {
        const id = Number(req.params.id);
        const userId = req.session.userId;

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        const existingReport = db.prepare(`
            SELECT * FROM reports WHERE id = ?
        `).get(id);

        if (!existingReport) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        if (existingReport.user_id !== userId) {
            return res.status(403).json({
                message: "You cannot delete another user's report"
            });
        }

        const linkedEvent = db.prepare(
            "SELECT id FROM events WHERE report_id = ? LIMIT 1"
        ).get(id);

        if (linkedEvent) {
            return res.status(409).json({
                message: "Cannot delete a report with an associated cleanup event"
            });
        }

        db.prepare(`
            DELETE FROM reports
            WHERE id = ? AND user_id = ?
        `).run(id, userId);

        return res.json({
            message: "Report deleted successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to delete report"
        });
    }
}

module.exports = {
    createReport,
    updateReport,
    deleteReport
};
