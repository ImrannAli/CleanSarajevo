
const {
    randomBytes,
    scrypt,
    timingSafeEqual
} = require("node:crypto");

const { promisify } = require("node:util");

const scryptAsync = promisify(scrypt);

const options = {
    N: 131072,
    r: 8,
    p: 1,
    maxmem: 256 * 1024 * 1024
};

async function hashPassword(password) {
    const salt = randomBytes(16).toString("hex");

    const hash = await scryptAsync(
        password,
        salt,
        64,
        options
    );

    return `${salt}:${hash.toString("hex")}`;
}

async function verifyPassword(password, storedPassword) {
    if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(storedPassword)) {
        return false;
    }

    const [salt, storedHash] = storedPassword.split(":");

    const hash = await scryptAsync(
        password,
        salt,
        64,
        options
    );

    return timingSafeEqual(
        Buffer.from(storedHash, "hex"),
        hash
    );
}

module.exports = {
    hashPassword,
    verifyPassword
};
