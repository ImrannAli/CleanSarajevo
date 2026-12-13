function ReportCard(props) {
    return (
        <article className="report-card">
            <h2>{props.title}</h2>
            <p>Location: {props.location}</p>
            <p>{props.description}</p>
            <p>Category: {props.category}</p>
            <p>Status: {props.status}</p>

            {props.children}
        </article>
    );
}

export default ReportCard;