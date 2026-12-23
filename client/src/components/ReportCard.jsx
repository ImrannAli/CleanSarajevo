function ReportCard({ title, location, description, category, status, children }) {
    const statusClass = status.toLowerCase().replace(/[\s_]+/g, "-");

    return (
        <article className="report-card">
            <span className="report-category">{category}</span>

            <h2>{title}</h2>

            <p className="report-location">📍 {location}</p>

            <p>{description}</p>

            <span className={`report-status status-${statusClass}`}>
                {status.replace(/_/g, " ").replace(/\b\w/g, char => char.toUpperCase())}
            </span>

            {children}
        </article>
    );
}

export default ReportCard;