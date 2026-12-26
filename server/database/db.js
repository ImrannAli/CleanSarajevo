
const { DatabaseSync } = require("node:sqlite");
const path = require("path");
const fs = require("fs");

const temporary = process.env.NODE_ENV === "test" || process.env.CLEANSARAJEVO_DEMO === "1";
const dbPath = temporary ? ":memory:" : path.join(__dirname, "cleansarajevo.db");

const db = new DatabaseSync(dbPath);

db.exec("PRAGMA foreign_keys = ON");

const schemaPath = path.join(__dirname, "schema.sql");

const schema = fs.readFileSync(schemaPath, "utf8");

db.exec(schema);

// CREATE TABLE IF NOT EXISTS does not add columns to an existing database.
// Keep old events uncapped until their organizer chooses a limit.
const reports = db.prepare("PRAGMA table_info(reports)").all();
if (!reports.some(column => column.name === "priority")) {
    db.exec(`ALTER TABLE reports ADD COLUMN priority TEXT NOT NULL DEFAULT 'Normal' CHECK (priority IN ('Low', 'Normal', 'High'))`);
}
const events = db.prepare("PRAGMA table_info(events)").all();
if (!events.some(column => column.name === "capacity")) {
    db.exec(`ALTER TABLE events ADD COLUMN capacity INTEGER CHECK (capacity IS NULL OR (typeof(capacity) = 'integer' AND capacity BETWEEN 2 AND 100))`);
}

console.log("SQLite database initialized");
console.log("Database tables created successfully");

module.exports = db;
