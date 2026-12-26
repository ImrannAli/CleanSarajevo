import { apiRequest } from "./api.js";

export function getEvents() {
    return apiRequest("/api/events");
}

export function createEvent(event) {
    return apiRequest("/api/events", "POST", event);
}

export function updateEvent(id, event) {
    return apiRequest(`/api/events/${id}`, "PUT", event);
}

export function joinEvent(id) {
    return apiRequest(`/api/events/${id}/join`, "POST");
}

export function leaveEvent(id) {
    return apiRequest(`/api/events/${id}/leave`, "DELETE");
}

export function completeEvent(id) {
    return apiRequest(`/api/events/${id}/complete`, "PATCH");
}
export function deleteEvent(id) {
    return apiRequest(`/api/events/${id}`, "DELETE");
}