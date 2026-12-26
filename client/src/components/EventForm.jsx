import { useState, useEffect, useRef } from "react";
import { createEvent, updateEvent } from "../services/events.js";
import "../styles/Forms.css";

// A datetime-local field displays local clock time. The API stores UTC.
function localTime(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
        .toISOString().slice(0, 16);
}

function EventForm({ reports, editingEvent, onSaved, onCancel }) {
    const locked = editingEvent?.participant_count > 1;
    const [reportId, setReportId] = useState(editingEvent?.report_id ?? "");
    const [title, setTitle] = useState(editingEvent?.title ?? "");
    const [description, setDescription] = useState(editingEvent?.description ?? "");
    const [location, setLocation] = useState(editingEvent?.location ?? "");
    const [capacity, setCapacity] = useState(editingEvent?.capacity ?? Math.max(10, editingEvent?.participant_count ?? 0));
    const [eventDate, setEventDate] = useState(localTime(editingEvent?.event_date));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const formRef = useRef(null);

    useEffect(() => {
        formRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }, []);

    const availableReports = reports.filter(
        report => report.status !== "resolved"
    );

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const unchanged = editingEvent && localTime(editingEvent.event_date) === eventDate;
        const date = new Date(unchanged ? editingEvent.event_date : eventDate);

        if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
            setError("Please select a future date and time.");
            return;
        }

        setLoading(true);

        try {
            const data = {
                capacity: Number(capacity),
                report_id: Number(reportId),
                title,
                description,
                location,
                event_date: date.toISOString()
            };
            const result = editingEvent
                ? await updateEvent(editingEvent.id, data)
                : await createEvent(data);

            onSaved(result.message);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <form
            ref={formRef}
            className="report-form"
            onSubmit={handleSubmit}
        >
            <h2>{editingEvent ? "Edit Cleanup Event" : "Organize a Cleanup Event"}</h2>
            {locked && <p>Other volunteers have joined. You can only adjust the group size.</p>}

            <div>
                <label htmlFor="event-report">Associated report</label>
                <select
                    id="event-report"
                    disabled={Boolean(editingEvent)}
                    value={reportId}
                    onChange={event => setReportId(event.target.value)}
                    required
                >
                    <option value="">Select a report</option>

                    {availableReports.map(report => (
                        <option key={report.id} value={report.id}>
                            {report.title} - {report.location}
                        </option>
                    ))}
                </select>
            </div>

            {availableReports.length === 0 && (
                <p>No unresolved reports are available.</p>
            )}

            <div>
                <label htmlFor="event-title">Title</label>
                <input
                    id="event-title"
                    disabled={locked}
                    value={title}
                    onChange={event => setTitle(event.target.value)}
                    minLength={3}
                    maxLength={100}
                    required
                />
            </div>

            <div>
                <label htmlFor="event-description">Description</label>
                <textarea
                    id="event-description"
                    placeholder="Describe the task in at least three different words."
                    disabled={locked}
                    value={description}
                    onChange={event => setDescription(event.target.value)}
                    minLength={10}
                    maxLength={2000}
                    required
                />
            </div>

            <div>
                <label htmlFor="event-location">Location</label>
                <input
                    id="event-location"
                    disabled={locked}
                    value={location}
                    onChange={event => setLocation(event.target.value)}
                    minLength={2}
                    maxLength={200}
                    required
                />
            </div>

            <div>
                <label htmlFor="event-date">Date and time</label>
                <input
                    id="event-date"
                    disabled={locked}
                    type="datetime-local"
                    value={eventDate}
                    onChange={event => setEventDate(event.target.value)}
                    required
                />
            </div>

            <div>
                <label htmlFor="event-capacity">Group size including the organizer (2–100)</label>
                <input id="event-capacity" type="number" min={Math.max(2, editingEvent?.participant_count ?? 0)}
                    max={100} step={1} required value={capacity}
                    onChange={event => setCapacity(event.target.value)} />
                <small>Choose the maximum number of people needed for this cleanup.</small>
            </div>

            {error && <p role="alert">{error}</p>}

            <button
                type="submit"
                className="ui-button ui-button-primary"
                disabled={loading || availableReports.length === 0}
            >
                {loading ? "Saving..." : editingEvent ? "Save Changes" : "Create Event"}
            </button>

            <button
                type="button"
                className="ui-button ui-button-secondary"
                onClick={onCancel}
                disabled={loading}
            >
                Cancel
            </button>
        </form>
    );
}

export default EventForm;
