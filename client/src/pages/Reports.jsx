import ReportCard from "../components/ReportCard.jsx";
import { useState, useEffect } from "react";
import "../styles/Reports.css";

function Reports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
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
                setReports(data);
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
    }, [search, category]);

    return (
        <main className="reports-page">
            <h1>Environmental Reports</h1>
            <p>Explore environmental issues around Sarajevo.</p>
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
            </select>
            </div>

            {loading && <p>Loading reports...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && (
                <p>Showing {reports.length} reports</p>
            )}

            {!loading && !error && reports.length === 0 && (
                <p>No matching reports found.</p>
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
                />
            ))}
            </div>
        </main>
    );
}

export default Reports;