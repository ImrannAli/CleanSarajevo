
const db = require("../database/db");

const {
    hashPassword,
    verifyPassword
} = require("../utils/password");

async function register(req, res) {
    try {
        const { name, email, password } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (cleanName.length < 2 || cleanName.length > 100) {
            return res.status(400).json({
                message: "Name must be 2–100 characters"
            });
        }

        if (
            cleanEmail.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
        ) {
            return res.status(400).json({
                message: "Invalid email address"
            });
        }

        if (password.length < 15 || password.length > 128) {
            return res.status(400).json({
                message: "Password must be 15–128 characters"
            });
        }

        const existingUser = db.prepare(
            "SELECT id FROM users WHERE email = ?"
        ).get(cleanEmail);

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const passwordHash = await hashPassword(password);

        const result = db.prepare(`
            INSERT INTO users (name, email, password_hash)
            VALUES (?, ?, ?)
            ON CONFLICT(email) DO NOTHING
        `).run(cleanName, cleanEmail, passwordHash);

        if (result.changes === 0) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        return res.status(201).json({
            message: "Registration successful",
            user: {
                id: Number(result.lastInsertRowid),
                name: cleanName,
                email: cleanEmail
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Registration failed"
        });
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            email.length > 254 ||
            password.length > 128
        ) {
            return res.status(400).json({
                message: "Invalid login information"
            });
        }

        const user = db.prepare(`
            SELECT id, name, email, password_hash
            FROM users
            WHERE email = ?
        `).get(email.trim().toLowerCase());

        const validPassword = user
            ? await verifyPassword(password, user.password_hash)
            : await verifyPassword(
                password,
                "0".repeat(32) + ":" + "0".repeat(128)
            );

        if (!user || !validPassword) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    message: "Login failed"
                });
            }

            req.session.userId = user.id;

            req.session.save((error) => {
                if (error) {
                    return res.status(500).json({
                        message: "Login failed"
                    });
                }

                return res.json({
                    message: "Login successful",
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email
                    }
                });
            });
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Login failed"
        });
    }
}

function logout(req, res) {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("cleansarajevo.sid", {
            path: "/",
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production"
        });

        return res.json({
            message: "Logout successful"
        });
    });
}

function getCurrentUser(req, res) {
    try {
        const user = db.prepare(`
            SELECT id, name, email
            FROM users
            WHERE id = ?
        `).get(req.session.userId);

        if (!user) {
            return res.status(401).json({
                message: "Not authenticated"
            });
        }

        return res.json({ user });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to retrieve user"
        });
    }
}

module.exports = {
    register,
    login,
    logout,
    getCurrentUser
};
