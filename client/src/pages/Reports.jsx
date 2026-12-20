import ReportCard from "../components/ReportCard.jsx";
import ReportForm from "../components/ReportForm.jsx";
import { deleteReport } from "../services/reports.js";
import { useState, useEffect } from "react";
import "../styles/Reports.css";

function Reports({ user }) {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");

    const [showForm, setShowForm] = useState(false);
    const [editingReport, setEditingReport] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [actionError, setActionError] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        const params = new URLSearchParams();

        if (search.trim()) {
            params.set("search", search.trim());
        }

        if (category !== "All") {
            params.set("category", category);
        }

        setLoading(true);
        setError("");

        fetch(`/api/reports?${params.toString()}`, {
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
                    setReports(data);
                }
            })
            .catch(error => {
                if (!controller.signal.aborted) {
                    setError(error.message);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [search, category, refreshKey]);

    function openCreateForm() {
        setActionError("");
        setEditingReport(null);
        setShowForm(true);
    }

    function openEditForm(report) {
        setActionError("");
        setEditingReport(report);
        setShowForm(true);
    }

    function closeForm() {
        setShowForm(false);
        setEditingReport(null);
    }

    function handleSaved() {
        closeForm();
        setRefreshKey(previous => previous + 1);
    }

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to delete this report?")) {
            return;
        }

        setActionError("");
        setDeletingId(id);

        try {
            await deleteReport(id);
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
                    Explore environmental issues around Sarajevo and
                    follow the progress of reports submitted by the community.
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

            <div className="report-controls">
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
            </div>

            {loading && <p>Loading reports...</p>}

            {error && <p role="alert">{error}</p>}

            {!loading && !error && (
                <p className="reports-count">
                    Showing {reports.length} reports
                </p>
            )}

            {!loading && !error && reports.length === 0 && (
                <p className="no-reports">
                    No matching reports found. Try another search or category.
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