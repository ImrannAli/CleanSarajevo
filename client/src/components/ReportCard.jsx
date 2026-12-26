function ReportCard({ title, location, description, category, status, priority, children }) {
    const statusClass = status.toLowerCase().replace(/[\s_]+/g, "-");

    return (
        <article className="report-card">
            <div className="report-labels">
                <span className="report-category">{category}</span>
                <span className={`priority priority-${priority}`}>{priority} priority</span>
            </div>

            <h2>{title}</h2>

            <p className="report-location">📍 {location}</p>

            <p>{description}</p>

            <span className={`status-badge status-badge--${statusClass}`}>
                {status.replace(/_/g, " ").replace(/\b\w/g, char => char.toUpperCase())}
            </span>

            {children}
        </article>
    );
}

export default ReportCard;
