const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { randomBytes } = require("node:crypto");
const { once } = require("node:events");

// Use real HTTP routes and a private database that disappears after the tests.
process.env.NODE_ENV = "test";
process.env.SESSION_SECRET = randomBytes(32).toString("hex");
const app = require("../server");
const db = require("../database/db");
let server, base, organizer, volunteer, other;

async function send(method, path, cookie, body, expected) {
    const response = await fetch(base + path, {
        method,
        headers: { "Content-Type": "application/json", Cookie: cookie || "" },
        body: JSON.stringify(body)
    });
    const data = await response.json();
    assert.equal(response.status, expected, method + " " + path + " " + JSON.stringify(data));
    return { data, cookie: response.headers.get("set-cookie")?.split(";")[0] };
}

async function account(name) {
    const credentials = {
        name, email: name + "@example.com", password: randomBytes(16).toString("hex")
    };
    await send("POST", "/auth/register", null, credentials, 201);
    const result = await send("POST", "/auth/login", null, credentials, 200);
    assert.ok(result.cookie);
    return result.cookie;
}

before(async () => {
    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    base = "http://127.0.0.1:" + server.address().port + "/api";
    organizer = await account("Organizer");
    volunteer = await account("Volunteer");
    other = await account("Other");
});

after(() => {
    server?.close();
    db.close();
});

const report = {
    title: "Bottles near the benches", description: "Plastic bottles cover the path by the park.",
    location: "Ilidža", category: "Litter", priority: "High"
};

async function createPair(capacity = 2) {
    const result = await send("POST", "/reports", organizer, report, 201);
    const body = {
        title: "Park cleanup", description: "Collect bottles by the benches.",
        location: "Ilidža park entrance", capacity, report_id: result.data.report.id,
        event_date: new Date(Date.now() + 86400000).toISOString()
    };
    const { data } = await send("POST", "/events", organizer, body, 201);
    assert.equal(data.event.participant_count, 1);
    assert.equal(data.event.report_status, "scheduled");
    return { url: "/events/" + data.event.id, body, id: data.event.id };
}

test("Guests can read reports but need a session to change data", async () => {
    await send("GET", "/reports", null, undefined, 200);
    await send("POST", "/events", null, {}, 401);
    await send("PUT", "/events/1", null, {}, 401);
    await send("GET", "/dashboard", null, undefined, 401);
});

test("Priority, category and basic detail checks also run on the server", async () => {
    for (const change of [{ priority: "Emergency" }, { category: "Invalid" },
        { description: "waste waste waste" }, { location: "   " }]) {
        await send("POST", "/reports", organizer, { ...report, ...change }, 400);
    }
    await send("POST", "/reports", organizer, { ...report, priority: "Low" }, 201);
    await send("POST", "/reports", organizer, report, 201);
    const filtered = await send("GET", "/reports?priority=High&category=Litter", null, undefined, 200);
    assert.equal(filtered.data.length, 1);
    assert.equal(filtered.data[0].priority, "High");
});

test("Linked reports stay editable for the author, with safe deletion after cancellation", async () => {
    const { url, body } = await createPair();
    const path = "/reports/" + body.report_id;
    await send("PUT", path, volunteer, report, 403);
    const saved = await send("PUT", path, organizer, { ...report, title: "Updated park report" }, 200);
    assert.equal(saved.data.report.title, "Updated park report");
    await send("DELETE", path, organizer, undefined, 409);
    await send("DELETE", url, volunteer, undefined, 403);
    await send("DELETE", url, organizer, undefined, 200);
    const current = await send("GET", path, null, undefined, 200);
    assert.equal(current.data.status, "reported");
    await send("DELETE", path, organizer, undefined, 200);
});

test("Organizer can edit an upcoming event but cannot change its report", async () => {
    const { url, body } = await createPair();
    await send("PUT", url, volunteer, body, 403);
    await send("PUT", url, organizer, { ...body, report_id: 999 }, 400);
    const changed = await send("PUT", url, organizer, { ...body, location: "Park gate", capacity: 3 }, 200);
    assert.equal(changed.data.event.location, "Park gate");
    assert.equal(changed.data.event.capacity, 3);
});

test("Invalid capacities, dates and repetitive descriptions fail on create and edit", async () => {
    const { url, body } = await createPair();
    for (const change of [{ capacity: 1 }, { capacity: 101 }, { capacity: 3.5 },
        { capacity: "3" }, { event_date: "bad date" }, { event_date: new Date(0).toISOString() },
        { description: "xxxxxxxxxxxxxxxxxx" }]) {
        await send("POST", "/events", organizer, { ...body, ...change }, 400);
        await send("PUT", url, organizer, { ...body, ...change }, 400);
    }
});

test("Two volunteers compete for the final place. Leaving reopens it", async () => {
    const { url, id } = await createPair();
    const results = await Promise.all([volunteer, other].map(cookie =>
        fetch(base + url + "/join", { method: "POST", headers: { Cookie: cookie } })
    ));
    assert.deepEqual(results.map(item => item.status).sort(), [201, 409]);
    const winner = results[0].status === 201 ? volunteer : other;
    const loser = winner === volunteer ? other : volunteer;
    await send("POST", url + "/join", winner, undefined, 409);
    await send("DELETE", url + "/leave", winner, undefined, 200);
    const joined = await send("POST", url + "/join", loser, undefined, 201);
    assert.equal(joined.data.event.participant_count, 2);
    await send("DELETE", url, organizer, undefined, 200);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM participants WHERE event_id = ?").get(id).n, 0);
});

test("Signups protect meeting details and prevent reducing capacity below attendance", async () => {
    const { url, body } = await createPair(4);
    await send("POST", url + "/join", volunteer, undefined, 201);
    await send("POST", url + "/join", other, undefined, 201);
    await send("PUT", url, organizer, { ...body, location: "New meeting place" }, 409);
    await send("PUT", url, organizer, { ...body, capacity: 2 }, 409);
    await send("PUT", url, organizer, { ...body, capacity: 3 }, 200);
});

test("Only the organizer can complete a started cleanup and update the dashboard", async () => {
    const { url, body, id } = await createPair();
    await send("PATCH", url + "/complete", organizer, undefined, 409);
    db.prepare("UPDATE events SET event_date = ? WHERE id = ?").run(new Date(0).toISOString(), id);
    await send("PUT", url, organizer, body, 409);
    await send("PATCH", url + "/complete", volunteer, undefined, 403);
    await send("PATCH", url + "/complete", organizer, undefined, 200);
    const result = await send("GET", "/dashboard", organizer, undefined, 200);
    assert.equal(result.data.reports.find(row => row.id === body.report_id).status, "resolved");
});
