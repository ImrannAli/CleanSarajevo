import ReportCard from "../components/ReportCard.jsx";

function Reports() {
    return (
        <main>
            <h1>Environmental Reports</h1>
            <p>Explore environmental issues around Sarajevo.</p>

            <ReportCard
                title="Illegal waste dumping"
                location="Ilidza"
                description="Garbage dumped near the river."
                category="Waste"
                status="Pending"
            />

            <ReportCard
                title="River pollution"
                location="Grbavica"
                description="Plastic waste found in the river."
                category="Pollution"
                status="Resolved"
            />
        </main>
    );
}

export default Reports;