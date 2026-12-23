import { useState, useEffect, useRef } from "react";
import { createEvent } from "../services/events.js";
import "../styles/Forms.css";

function EventForm({ reports, onSaved, onCancel }) {
    const [reportId, setReportId] = useState("");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [location, setLocation] = useState("");
    const [eventDate, setEventDate] = useState("");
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

        const date = new Date(eventDate);

        if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
            setError("Please select a future date and time.");
            return;
        }

        setLoading(true);

        try {
            const result = await createEvent({
                report_id: Number(reportId),
                title,
                description,
                location,
                event_date: date.toISOString()
            });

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
            <h2>Organize a Cleanup Event</h2>

            <div>
                <label htmlFor="event-report">Associated report</label>
                <select
                    id="event-report"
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
                    type="datetime-local"
                    value={eventDate}
                    onChange={event => setEventDate(event.target.value)}
                    required
                />
            </div>

            {error && <p role="alert">{error}</p>}

            <button
                type="submit"
                className="ui-button ui-button-primary"
                disabled={loading || availableReports.length === 0}
            >
                {loading ? "Creating..." : "Create Event"}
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
