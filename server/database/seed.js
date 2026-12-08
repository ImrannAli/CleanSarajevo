
const db = require("./db");

db.exec("BEGIN");

try {
    db.prepare(`
        INSERT INTO users (name, email, password_hash)
        VALUES (?, ?, ?)
        ON CONFLICT(email) DO NOTHING
    `).run(
        "Demo User",
        "demo@example.invalid",
        "DEMO_ACCOUNT_DISABLED"
    );

    const user = db.prepare(`
        SELECT id FROM users WHERE email = ?
    `).get("demo@example.invalid");

    const reports = [
        {
            title: "Plastic waste near Miljacka",
            description: "Plastic bottles and rubbish along the riverbank.",
            location: "Centar",
            category: "Litter",
            status: "reported"
        },
        {
            title: "Illegal dumping in Ilidza",
            description: "Discarded furniture near a public area.",
            location: "Ilidza",
            category: "Illegal dumping",
            status: "reported"
        },
        {
            title: "Park cleanup needed",
            description: "Litter around a public park.",
            location: "Novo Sarajevo",
            category: "Litter",
            status: "scheduled"
        },
        {
            title: "Neighbourhood cleanup completed",
            description: "Volunteers removed waste from a public space.",
            location: "Novi Grad",
            category: "Litter",
            status: "resolved"
        }
    ];

    const insert = db.prepare(`
        INSERT INTO reports
        (user_id, title, description, location, category, status)
        SELECT ?, ?, ?, ?, ?, ?
        WHERE NOT EXISTS (
            SELECT 1 FROM reports
            WHERE user_id = ? AND title = ?
        )
    `);

    for (const report of reports) {
        insert.run(
            user.id,
            report.title,
            report.description,
            report.location,
            report.category,
            report.status,
            user.id,
            report.title
        );
    }

    db.exec("COMMIT");
    console.log("Sample data inserted successfully");

} catch (error) {
    db.exec("ROLLBACK");
    console.error(error);
    process.exitCode = 1;
} finally {
    db.close();
}
