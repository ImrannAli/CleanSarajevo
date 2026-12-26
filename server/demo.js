// Standalone local rehearsal. The normal development server still uses SQLite on disk.
const { randomBytes } = require("node:crypto");
const { execFile } = require("node:child_process");
const { existsSync } = require("node:fs");
const path = require("node:path");
const express = require("express");

process.env.CLEANSARAJEVO_DEMO = "1";
process.env.NODE_ENV = "development";
process.env.SESSION_SECRET = randomBytes(32).toString("hex");

const app = require("./server");
const db = require("./database/db");
const seed = require("./database/seed");
const { hashPassword } = require("./utils/password");

async function startDemo() {
    const client = path.join(__dirname, "../client/dist");
    const index = path.join(client, "index.html");
    if (!existsSync(index)) {
        throw new Error("Build the interface first. Run npm --prefix client run build from the project root.");
    }

    // Refuse to seed practice accounts in a persistent database.
    if (db.prepare("PRAGMA database_list").get().file !== "") {
        throw new Error("The demo requires an in-memory database.");
    }
    seed(db);
    const accounts = [
        { name: "Imran Ali", email: "organizer@example.test" },
        { name: "Ena Kovač", email: "volunteer@example.test" }
    ];

    console.log("Practice accounts for this session only. Sign in before screen sharing.");
    for (const { name, email } of accounts) {
        const temporaryPassword = randomBytes(12).toString("base64url");
        const hash = await hashPassword(temporaryPassword);
        db.prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
            .run(name, email, hash);
        console.log(`${email}    ${temporaryPassword}`);
    }

    // Serve the compiled React files and the real API from the same origin.
    app.use(express.static(client));
    app.get(["/login", "/register", "/reports", "/dashboard", "/events"], (req, res) => {
        res.sendFile(index);
    });

    // Port zero lets the OS reserve an available port without stopping other servers.
    const server = app.listen(0, "127.0.0.1", () => {
        const url = `http://127.0.0.1:${server.address().port}/login`;
        console.log(`Open this URL in a normal window and a private window: ${url}`);
        console.log("Press Control+C to stop. All practice data disappears on exit.");
        if (process.platform === "darwin") {
            execFile("open", [url], error => {
                if (error) console.log("Open the URL above in your browser.");
            });
        }
    });
}

startDemo().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
