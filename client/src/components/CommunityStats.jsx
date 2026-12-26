import { useState, useEffect } from "react";
import { getCommunityStats } from "../services/dashboard.js";
import { useLocation } from "react-router";

function CommunityStats() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { key } = useLocation();

    useEffect(() => {
        let ignore = false;

        getCommunityStats()
            .then(data => {
                if (!ignore) {
                    setError("");
                    setStats(data);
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
    }, [key]);

    // Keep the space above the homepage anchors stable while totals load.
    const items = [
        {
            icon: "👥",
            value: stats?.totalUsers,
            label: "Community Members"
        },
        {
            icon: "📋",
            value: stats?.totalReports,
            label: "Submitted Reports"
        },
        {
            icon: "✅",
            value: stats?.resolvedReports,
            label: "Resolved Reports"
        },
        {
            icon: "📅",
            value: stats?.totalEvents,
            label: "Cleanup Events"
        },
        {
            icon: "🤝",
            value: stats?.totalParticipations,
            label: "Event Signups"
        }
    ];

    return (
        <section className="section">
            <div className="section-heading">
                <span className="section-label">COMMUNITY ACTIVITY</span>
                <h2>Our Community in Numbers</h2>
                {error ? (
                    <p role="alert">{error}</p>
                ) : (
                    <p role="status">
                        {loading ? "Loading community statistics..." :
                            "Signups include organizers. Residents report issues and organizers mark them resolved."}
                    </p>
                )}
            </div>

            <div className="initiative-grid" aria-busy={loading}>
                {items.map(item => (
                    <article className="initiative-card" key={item.label}>
                        <div className="initiative-icon">{item.icon}</div>
                        <h2>{error ? "—" : item.value ?? "…"}</h2>
                        <h3>{item.label}</h3>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default CommunityStats;
