
import ReportCard from "../components/ReportCard.jsx";
import { useState } from "react";
import "../styles/Reports.css";

const reports = [
    {
        id: 1,
        title: "Illegal waste dumping",
        location: "Ilidza",
        description: "Garbage dumped near the river.",
        category: "Waste",
        status: "Pending"
    },
    {
        id: 2,
        title: "River pollution",
        location: "Grbavica",
        description: "Plastic waste found in the river.",
        category: "Pollution",
        status: "Resolved"
    },
    {
        id: 3,
        title: "Overflowing garbage bins",
        location: "Dobrinja",
        description: "Garbage bins have not been emptied.",
        category: "Waste",
        status: "Pending"
    },
    {
        id: 4,
        title: "Damaged public park",
        location: "Centar",
        description: "Damaged benches and neglected green areas.",
        category: "Public Spaces",
        status: "In Progress"
    }
];

function Reports() {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");

    const filteredReports = reports.filter(report => {
        const matchesSearch =
            report.title.toLowerCase().includes(search.toLowerCase()) ||
            report.location.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
            category === "All" || report.category === category;

        return matchesSearch && matchesCategory;
    });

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

            <div className="report-controls">
                <input
                    type="text"
                    placeholder="Search by title or location..."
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
                    <option value="Waste">Waste</option>
                    <option value="Pollution">Pollution</option>
                    <option value="Public Spaces">Public Spaces</option>
                </select>
            </div>

            <p className="reports-count">
                Showing {filteredReports.length} of {reports.length} reports
            </p>

            {filteredReports.length === 0 ? (
                <p className="no-reports">
                    No matching reports found. Try another search or category.
                </p>
            ) : (
                <div className="reports-grid">
                    {filteredReports.map(report => (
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
            )}
        </main>
    );
}

export default Reports;