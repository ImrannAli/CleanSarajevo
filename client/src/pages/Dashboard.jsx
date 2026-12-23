import { useState, useEffect } from "react";
import { Link } from "react-router";
import { getDashboard } from "../services/dashboard.js";
import "../styles/Dashboard.css";

function Dashboard({ user, authLoading }) {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!user) return;

        let ignore = false;

        getDashboard()
            .then(data => {
                if (!ignore) {
                    setError("");
                    setDashboard(data);
                }
            })
            .catch(error => {
                if (!ignore) setError(error.message);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [user]);

    if (authLoading) {
        return (
            <main className="dashboard-page">
                <p role="status">Checking authentication...</p>
            </main>
        );
    }

    if (!user) {
        return (
            <main className="dashboard-page">
                <section className="dashboard-welcome">
                    <div>
                        <h1>Your Personal Dashboard</h1>
                        <p>Please log in to view your activity.</p>
                    </div>

                    <Link to="/login" className="dashboard-primary-button">
                        Login →
                    </Link>
                </section>
            </main>
        );
    }

    if (loading) {
        return (
            <main className="dashboard-page">
                <p role="status">Loading dashboard...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="dashboard-page">
                <p role="alert">{error}</p>
            </main>
        );
    }

    if (!dashboard) return null;

    const dashboardStats = [
        {
            icon: "📋",
            value: dashboard.stats.reportsSubmitted,
            label: "Reports Submitted",
            description: "Environmental issues you reported"
        },
        {
            icon: "✅",
            value: dashboard.stats.resolvedReports,
            label: "Resolved Reports",
            description: "Your successfully addressed reports"
        },
        {
            icon: "📅",
            value: dashboard.stats.eventsOrganized,
            label: "Events Organized",
            description: "Cleanup events you organized"
        },
        {
            icon: "🤝",
            value: dashboard.stats.eventsJoined,
            label: "Events Joined",
            description: "Your cleanup event participation"
        }
    ];

    return (
        <main className="dashboard-page">
            <section className="dashboard-welcome">
                <div>
                    <span className="section-label">
                        YOUR COMMUNITY OVERVIEW
                    </span>

                    <h1>Welcome, {dashboard.user.name}</h1>

                    <p>
                        Track your environmental reports, cleanup events
                        and contributions to a cleaner Sarajevo.
                    </p>
                </div>

                <Link to="/reports" className="dashboard-primary-button">
                    View Reports →
                </Link>
            </section>

            <section className="dashboard-stats">
                {dashboardStats.map(stat => (
                    <article
                        className="dashboard-stat-card"
                        key={stat.label}
                    >
                        <span className="dashboard-stat-icon">
                            {stat.icon}
                        </span>

                        <h2>{stat.value}</h2>
                        <h3>{stat.label}</h3>
                        <p>{stat.description}</p>
                    </article>
                ))}
            </section>

            <section className="dashboard-content">
                <div className="dashboard-recent">
                    <div className="dashboard-section-heading">
                        <div>
                            <span className="section-label">
                                YOUR ACTIVITY
                            </span>
                            <h2>Your Reports</h2>
                        </div>

                        <Link to="/reports">View all →</Link>
                    </div>

                    <div className="dashboard-report-list">
                        {dashboard.reports.length === 0 && (
                            <p>You haven't submitted any reports yet.</p>
                        )}

                        {dashboard.reports.map(report => {
                            const statusClass = report.status
                                .toLowerCase()
                                .replace(/[\s_]+/g, "-");

                            return (
                                <article
                                    className="dashboard-report"
                                    key={report.id}
                                >
                                    <div>
                                        <h3>{report.title}</h3>
                                        <p>📍 {report.location}</p>
                                    </div>

                                    <span
                                        className={`dashboard-status status-${statusClass}`}
                                    >
                                        {report.status.replace(/_/g, " ").replace(/\b\w/g, char => char.toUpperCase())}
                                    </span>
                                </article>
                            );
                        })}
                    </div>
                </div>

                <aside className="dashboard-actions">
                    <span className="section-label">GET INVOLVED</span>
                    <h2>Make a Difference</h2>

                    <p>
                        Every contribution helps create a cleaner,
                        healthier and greener Sarajevo.
                    </p>

                    <Link
                        to="/reports"
                        className="dashboard-action-link"
                    >
                        Explore Reports →
                    </Link>

                    <Link
                        to="/events"
                        className="dashboard-action-link secondary"
                    >
                        Explore Cleanup Events →
                    </Link>
                </aside>
            </section>

            <section className="dashboard-content">
                <div className="dashboard-recent">
                    <div className="dashboard-section-heading">
                        <h2>Your Organized Events</h2>
                        <Link to="/events">View events →</Link>
                    </div>

                    <div className="dashboard-report-list">
                        {dashboard.organizedEvents.length === 0 && (
                            <p>You haven't organized any events yet.</p>
                        )}

                        {dashboard.organizedEvents.map(event => (
                            <article
                                className="dashboard-report"
                                key={event.id}
                            >
                                <div>
                                    <h3>{event.title}</h3>
                                    <p>📍 {event.location}</p>
                                    <p>
                                        {new Date(event.event_date)
                                            .toLocaleString("en-GB")}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>

                <div className="dashboard-recent">
                    <div className="dashboard-section-heading">
                        <h2>Your Joined Events</h2>
                    </div>

                    <div className="dashboard-report-list">
                        {dashboard.joinedEvents.length === 0 && (
                            <p>You haven't joined any events yet.</p>
                        )}

                        {dashboard.joinedEvents.map(event => (
                            <article
                                className="dashboard-report"
                                key={event.id}
                            >
                                <div>
                                    <h3>{event.title}</h3>
                                    <p>📍 {event.location}</p>
                                    <p>
                                        {new Date(event.event_date)
                                            .toLocaleString("en-GB")}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>
        </main>
    );
}

export default Dashboard;
