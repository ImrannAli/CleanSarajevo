import { useState, useEffect } from "react";
import { Link } from "react-router";
import EventForm from "../components/EventForm.jsx";
import { apiRequest } from "../services/api.js";

import {
    getEvents,
    joinEvent,
    leaveEvent,
    completeEvent,
    deleteEvent
} from "../services/events.js";

import "../styles/Reports.css";
import "../styles/Events.css";

function Events({ user }) {
    const [events, setEvents] = useState([]);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [success, setSuccess] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [busyId, setBusyId] = useState(null);
    const [now, setNow] = useState(Date.now);

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 30000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let ignore = false;

        Promise.all([
            getEvents(),
            apiRequest("/api/reports")
        ])
            .then(([eventsData, reportsData]) => {
                if (!ignore) {
                    setError("");
                    setNow(Date.now());
                    setEvents(eventsData);
                    setReports(reportsData);
                }
            })
            .catch(error => {
                if (!ignore) {
                    setError(error.message);
                }
            })
            .finally(() => {
                if (!ignore) {
                    setLoading(false);
                }
            });

        return () => {
            ignore = true;
        };
    }, [refreshKey]);

    function handleSaved(message) {
        setShowForm(false);
        setSuccess(message);
        setLoading(true);
        setRefreshKey(previous => previous + 1);
    }

    async function handleAction(id, action) {
        setActionError("");
        setSuccess("");
        setBusyId(id);

        try {
            const result = await action(id);
            handleSaved(result.message);
        } catch (error) {
            setActionError(error.message);
        } finally {
            setBusyId(null);
        }
    }

    return (
        <main className="events-page">
            <section className="events-header">
                <span className="section-label">GET INVOLVED</span>
                <h1>Community Events</h1>

                <p>
                    Take part in local activities, meet other volunteers
                    and help make Sarajevo a cleaner, greener city.
                </p>

                {user ? (
                    <button
                        className="events-header-button ui-button ui-button-primary"
                        onClick={() => {
                            setActionError("");
                            setSuccess("");
                            setShowForm(true);
                        }}
                        disabled={showForm || loading || busyId !== null || !!error}
                    >
                        Organize an Event
                    </button>
                ) : (
                    <Link
                        to="/register"
                        className="events-header-button ui-button ui-button-primary"
                    >
                        Become a Volunteer →
                    </Link>
                )}
            </section>

            {user && showForm && (
                <EventForm
                    reports={reports}
                    onSaved={handleSaved}
                    onCancel={() => setShowForm(false)}
                />
            )}

            <section className="events-list-section">
                <div className="events-section-heading">
                    <div>
                        <span className="section-label">
                            COMMUNITY ACTIVITIES
                        </span>
                        <h2>Cleanup Events</h2>
                    </div>

                    {!loading && !error && (
                        <span className="events-count">
                            {events.length} {events.length === 1 ? "Event" : "Events"}
                        </span>
                    )}
                </div>

                {success && <p role="status">{success}</p>}
                {loading && <p role="status">Loading events...</p>}
                {error && <p role="alert">{error}</p>}
                {actionError && <p role="alert">{actionError}</p>}

                {!loading && !error && events.length === 0 && (
                    <p>No cleanup events have been organized yet.</p>
                )}

                <div className="events-grid">
                    {!loading && !error && events.map(event => {
                        const date = new Date(event.event_date);

                        const isOrganizer =
                            user?.id === event.organizer_id;

                        const hasStarted =
                            date.getTime() <= now;

                        const associatedReport = reports.find(
                            report => report.id === event.report_id
                        );

                        const isResolved =
                            associatedReport?.status === "resolved";

                        return (
                            <article className="event-card" key={event.id}>
                                <div className="event-date">
                                    <span>{date.getDate()}</span>
                                    <strong>
                                        {date.toLocaleString("en", {
                                            month: "short"
                                        }).toUpperCase()}
                                    </strong>
                                    <small>{date.getFullYear()}</small>
                                </div>

                                <div className="event-details">
                                    <span className="event-category">
                                        Community Cleanup
                                    </span>

                                    <h3>{event.title}</h3>

                                    <p className="event-location">
                                        📍 {event.location}
                                    </p>

                                    <p className="event-description">
                                        {event.description}
                                    </p>

                                    <p>
                                        Time: {date.toLocaleTimeString("en-GB", {
                                            hour: "2-digit",
                                            minute: "2-digit"
                                        })}
                                    </p>

                                    <p>Organizer: {event.organizer_name}</p>
                                    <p>Report: {event.report_title}</p>
                                    <p>Participants: {event.participant_count}</p>

                                    {isResolved && <p>Report resolved</p>}

                                    {isOrganizer && <p>You organize this event.</p>}

                                    {user && Boolean(event.is_joined) && !isOrganizer && (
                                        <p>You have joined this event.</p>
                                    )}

                                    {!hasStarted && !isOrganizer && (
                                        user ? (
                                            <button
                                                className={`ui-button ${
                                                    event.is_joined
                                                        ? "ui-button-secondary"
                                                        : "ui-button-primary"
                                                }`}
                                                disabled={busyId !== null || showForm}
                                                onClick={() => handleAction(
                                                    event.id,
                                                    event.is_joined
                                                        ? leaveEvent
                                                        : joinEvent
                                                )}
                                            >
                                                {busyId === event.id
                                                    ? "Please wait..."
                                                    : event.is_joined
                                                        ? "Leave Event"
                                                        : "Join Event"}
                                            </button>
                                        ) : (
                                            <Link
                                                to="/login"
                                                className="event-register-link"
                                            >
                                                Login to Join →
</Link>
                                        )
                                    )}

                                    {hasStarted && <p>Event has started or passed.</p>}
                                    {isOrganizer && (
    <button
        type="button"
        className="ui-button ui-button-danger"
        disabled={busyId !== null || showForm}
        onClick={() => {
            if (window.confirm(
                "Are you sure you want to delete this event?"
            )) {
                handleAction(event.id, deleteEvent);
            }
        }}
    >
        {busyId === event.id
            ? "Please wait..."
            : "Delete Event"}
    </button>
)}

                                    {isOrganizer && hasStarted && !isResolved && (
                                        <button
                                            className="ui-button ui-button-success"
                                            disabled={busyId !== null || showForm}
                                            onClick={() => {
                                                if (window.confirm(
                                                    "Complete this event and mark the report as resolved?"
                                                )) {
                                                    handleAction(
                                                        event.id,
                                                        completeEvent
                                                    );
                                                }
                                            }}
                                        >
                                            Complete Event
                                        </button>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>
        </main>
    );
}

export default Events;
