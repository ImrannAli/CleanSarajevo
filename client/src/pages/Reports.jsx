import ReportCard from "../components/ReportCard.jsx";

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
    return (
        <main>
            <h1>Environmental Reports</h1>
            <p>Explore environmental issues around Sarajevo.</p>

            {reports.map(report => (
                <ReportCard
                    key={report.id}
                    title={report.title}
                    location={report.location}
                    description={report.description}
                    category={report.category}
                    status={report.status}
                />
            ))}
        </main>
    );
}

export default Reports;