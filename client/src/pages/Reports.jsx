import ReportCard from "../components/ReportCard.jsx";
import ReportForm from "../components/ReportForm.jsx";
import { deleteReport } from "../services/reports.js";
import { useState, useEffect } from "react";
import "../styles/Reports.css";

function useReports(query, refreshKey) {
    const [result, setResult] = useState(null);

    useEffect(() => {
        if (query === null) return;
        const controller = new AbortController();

        fetch(query ? `/api/reports?${query}` : "/api/reports", {
            signal: controller.signal
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to retrieve reports");
                }

                return response.json();
            })
            .then(data => {
                if (!controller.signal.aborted) {
                    setResult({ query, refreshKey, reports: data, error: "" });
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setResult({
                        query, refreshKey, reports: [],
                        error: "Could not load reports. Please try again."
                    });
                }
            });

        return () => controller.abort();
    }, [query, refreshKey]);

    const loading = result?.query !== query || result?.refreshKey !== refreshKey;
    return {
        reports: result?.reports ?? [],
        loading,
        error: loading ? "" : result.error
    };
}

function Reports({ user }) {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [priority, setPriority] = useState("");
    const [status, setStatus] = useState("");
    const [location, setLocation] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingReport, setEditingReport] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [actionError, setActionError] = useState("");
    const [success, setSuccess] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category !== "All") params.set("category", category);
    if (priority) params.set("priority", priority);
    if (status) params.set("status", status);
    if (location) params.set("location", location);

    // Keep all location choices available even when a filter returns no matches.
    const all = useReports("", refreshKey);
    const filtered = useReports(params.toString() || null, refreshKey);
    const { reports, loading, error } = params.size ? filtered : all;
    const locations = [...new Set(all.reports.map(report => report.location))]
        .sort((a, b) => a.localeCompare(b, "bs"));

    function clearFeedback() {
        setActionError("");
        setSuccess("");
    }

    function openCreateForm() {
        clearFeedback();
        setEditingReport(null);
        setShowForm(true);
    }

    function openEditForm(report) {
        clearFeedback();
        setEditingReport(report);
        setShowForm(true);
    }

    function closeForm() {
        setShowForm(false);
        setEditingReport(null);
    }

    function handleSaved(message) {
        closeForm();
        setSuccess(message);
        setRefreshKey(previous => previous + 1);
    }

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to delete this report?")) {
            return;
        }

        clearFeedback();
        setDeletingId(id);

        try {
            const result = await deleteReport(id);
            setSuccess(result.message);
            setRefreshKey(previous => previous + 1);
        } catch (error) {
            setActionError(error.message);
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <main className="reports-page">
            <div className="reports-header">
                <span className="section-label">COMMUNITY REPORTS</span>
                <h1>Environmental Reports</h1>
                <p>
                    Residents set the priority of their reports. Open issues appear first,
                    with the highest priorities at the top.
                </p>
            </div>

            {user && (
                <button
                    className="ui-button ui-button-primary"
                    onClick={openCreateForm}
                    disabled={showForm || deletingId !== null}
                >
                    Submit a Report
                </button>
            )}

            {user && showForm && (
                <ReportForm
                    key={editingReport?.id ?? "new"}
                    report={editingReport}
                    onSaved={handleSaved}
                    onCancel={closeForm}
                />
            )}

            {actionError && <p role="alert">{actionError}</p>}
            {success && <p role="status">{success}</p>}

            <div className="report-controls" onChange={clearFeedback}>
                <input
                    type="text"
                    placeholder="Search by title or description..."
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    aria-label="Search reports"
                />

                <select
                    value={category}
                    onChange={event => setCategory(event.target.value)}
                    aria-label="Filter reports by category"
                >
                    <option value="All">All categories</option>
                    <option value="Litter">Litter</option>
                    <option value="Illegal dumping">Illegal dumping</option>
                    <option value="Waste">Waste</option>
                    <option value="Pollution">Pollution</option>
                    <option value="Public Spaces">Public Spaces</option>
                </select>

                <select
                    value={priority}
                    onChange={event => setPriority(event.target.value)}
                    aria-label="Filter reports by priority"
                >
                    <option value="">All priorities</option>
                    <option>High</option>
                    <option>Normal</option>
                    <option>Low</option>
                </select>

                <select
                    value={status}
                    onChange={event => setStatus(event.target.value)}
                    aria-label="Filter reports by status"
                >
                    <option value="">All statuses</option>
                    <option value="reported">Reported</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="in_progress">In progress</option>
                    <option value="resolved">Resolved</option>
                </select>

                <select
                    value={location}
                    onChange={event => setLocation(event.target.value)}
                    aria-label="Filter reports by location"
                >
                    <option value="">All locations</option>
                    {location && !locations.includes(location) && (
                        <option value={location}>{location}</option>
                    )}
                    {locations.map(place => (
                        <option key={place} value={place}>{place}</option>
                    ))}
                </select>
            </div>

            {loading && <p role="status">Loading reports...</p>}

            {error && <p role="alert">{error}</p>}
            {!!params.size && all.error && !error && (
                <p role="alert">Could not load all locations.</p>
            )}

            {!loading && !error && (
                <p className="reports-count">
                    Showing {reports.length} {reports.length === 1 ? "report" : "reports"}
                </p>
            )}

            {!loading && !error && reports.length === 0 && (
                <p className="no-reports">
                    No matching reports found. Try changing your search or filters.
                </p>
            )}

            <div className="reports-grid">
                {!loading && !error && reports.map(report => (
                    <ReportCard
                        key={report.id}
                        title={report.title}
                        location={report.location}
                        description={report.description}
                        category={report.category}
                        status={report.status}
                        priority={report.priority}
                    >
                        {user && user.id === report.user_id && (
                            <div className="report-actions">
                                <button
                                    className="ui-button ui-button-secondary"
                                    onClick={() => openEditForm(report)}
                                    disabled={showForm || deletingId !== null}
                                >
                                    Edit
                                </button>

                                <button
                                    className="ui-button ui-button-danger"
                                    onClick={() => handleDelete(report.id)}
                                    disabled={showForm || deletingId !== null}
                                >
                                    {deletingId === report.id
                                        ? "Deleting..."
                                        : "Delete"}
                                </button>
                            </div>
                        )}
                    </ReportCard>
                ))}
            </div>
        </main>
    );
}

export default Reports;
