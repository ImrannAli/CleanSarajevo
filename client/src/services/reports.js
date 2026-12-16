import { apiRequest } from "./api.js";

export function createReport(report) {
    return apiRequest("/api/reports", "POST", report);
}

export function updateReport(id, report) {
    return apiRequest(`/api/reports/${id}`, "PUT", report);
}

export function deleteReport(id) {
    return apiRequest(`/api/reports/${id}`, "DELETE");
}