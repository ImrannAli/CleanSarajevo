import { Link } from "react-router";
import "../styles/Dashboard.css";

const dashboardStats = [
    {
        icon: "📋",
        value: "4",
        label: "Total Reports",
        description: "Community reports"
    },
    {
        icon: "⏳",
        value: "2",
        label: "Pending",
        description: "Awaiting attention"
    },
    {
        icon: "🔄",
        value: "1",
        label: "In Progress",
        description: "Currently being addressed"
    },
    {
        icon: "✅",
        value: "1",
        label: "Resolved",
        description: "Successfully addressed"
    }
];

const recentReports = [
    {
        title: "Illegal waste dumping",
        location: "Ilidza",
        status: "Pending"
    },
    {
        title: "River pollution",
        location: "Grbavica",
        status: "Resolved"
    },
    {
        title: "Overflowing garbage bins",
        location: "Dobrinja",
        status: "Pending"
    }
];

function Dashboard() {
    return (
        <main className="dashboard-page">
            <section className="dashboard-welcome">
                <div>
                    <span className="section-label">YOUR COMMUNITY OVERVIEW</span>
                    <h1>Welcome to Your Dashboard</h1>
                    <p>
                        Stay informed about environmental reports
                        and discover ways to make Sarajevo cleaner.
                    </p>
                </div>

                <Link to="/reports" className="dashboard-primary-button">
                    View Reports →
                </Link>
            </section>

            <section className="dashboard-stats">
                {dashboardStats.map((stat) => (
                    <article className="dashboard-stat-card" key={stat.label}>
                        <span className="dashboard-stat-icon">{stat.icon}</span>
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
                            <span className="section-label">LATEST ACTIVITY</span>
                            <h2>Recent Reports</h2>
                        </div>

                        <Link to="/reports">View all →</Link>
                    </div>

                    <div className="dashboard-report-list">
                        {recentReports.map((report) => {
                            const statusClass = report.status
                                .toLowerCase()
                                .replace(/\s+/g, "-");

                            return (
                                <article className="dashboard-report" key={report.title}>
                                    <div>
                                        <h3>{report.title}</h3>
                                        <p>📍 {report.location}</p>
                                    </div>

                                    <span className={`dashboard-status status-${statusClass}`}>
                                        {report.status}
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

                    <Link to="/reports" className="dashboard-action-link">
                        Explore Reports →
                    </Link>

                    <Link to="/register" className="dashboard-action-link secondary">
                        Join the Community →
                    </Link>
                </aside>
            </section>

            <p className="dashboard-demo-note">
                Dashboard figures and recent activity currently use sample data.
            </p>
        </main>
    );
}

export default Dashboard;
