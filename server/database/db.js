
const { DatabaseSync } = require("node:sqlite");
const path = require("path");
const fs = require("fs");

const dbPath = path.join(__dirname, "cleansarajevo.db");

const db = new DatabaseSync(dbPath);

db.exec("PRAGMA foreign_keys = ON");

const schemaPath = path.join(__dirname, "schema.sql");

const schema = fs.readFileSync(schemaPath, "utf8");

db.exec(schema);

console.log("SQLite database initialized");
console.log("Database tables created successfully");

module.exports = db;
