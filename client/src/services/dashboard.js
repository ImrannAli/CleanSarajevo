import { apiRequest } from "./api.js";

export function getDashboard() {
    return apiRequest("/api/dashboard");
}

export function getCommunityStats() {
    return apiRequest("/api/stats");
}