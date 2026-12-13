import { apiRequest } from "./api.js";

export function register(name, email, password) {
    return apiRequest("/api/auth/register", "POST", {
        name,
        email,
        password
    });
}

export function login(email, password) {
    return apiRequest("/api/auth/login", "POST", {
        email,
        password
    });
}

export function logout() {
    return apiRequest("/api/auth/logout", "POST");
}

export async function getCurrentUser() {
    try {
        const data = await apiRequest("/api/auth/me");
        return data.user;
    } catch (error) {
        if (error.status === 401) {
            return null;
        }

        throw error;
    }
}