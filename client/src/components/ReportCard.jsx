function ReportCard({ title, location, description, category, status }) {
    const statusClass = status.toLowerCase().replace(/\s+/g, "-");

    return (
        <article className="report-card">
            <span className="report-category">{category}</span>

            <h2>{title}</h2>

            <p className="report-location">📍 {location}</p>

            <p>{description}</p>

            <span className={`report-status status-${statusClass}`}>
                {status}
            </span>
        </article>
    );
}

export default ReportCard;
