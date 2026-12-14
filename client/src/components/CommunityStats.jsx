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
                if (!ignore) setStats(data);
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

    const items = stats ? [
        {
            icon: "👥",
            value: stats.totalUsers,
            label: "Community Members"
        },
        {
            icon: "📋",
            value: stats.totalReports,
            label: "Submitted Reports"
        },
        {
            icon: "✅",
            value: stats.resolvedReports,
            label: "Resolved Reports"
        },
        {
            icon: "📅",
            value: stats.totalEvents,
            label: "Cleanup Events"
        },
        {
            icon: "🤝",
            value: stats.totalParticipations,
            label: "Event Participations"
        }
    ] : [];

    return (
        <section className="section">
            <div className="section-heading">
                <span className="section-label">OUR IMPACT</span>
                <h2>Our Community in Numbers</h2>
                <p>
                    See what our community has achieved together.
                </p>
            </div>

            {loading && <p>Loading community statistics...</p>}

            {error && <p role="alert">{error}</p>}

            {!loading && !error && (
                <div className="initiative-grid">
                    {items.map(item => (
                        <article
                            className="initiative-card"
                            key={item.label}
                        >
                            <div className="initiative-icon">
                                {item.icon}
                            </div>

                            <h2>{item.value}</h2>
                            <h3>{item.label}</h3>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default CommunityStats;