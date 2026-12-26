import { useState, useEffect, useRef } from "react";
import { createReport, updateReport } from "../services/reports.js";
import "../styles/Forms.css";

function ReportForm({ report, onSaved, onCancel }) {
    const [title, setTitle] = useState(report?.title ?? "");
    const [description, setDescription] = useState(report?.description ?? "");
    const [location, setLocation] = useState(report?.location ?? "");
    const [category, setCategory] = useState(report?.category ?? "");

    const [priority, setPriority] = useState(report?.priority ?? "Normal");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const formRef = useRef(null);

    useEffect(() => {
        formRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setLoading(true);

        const reportData = {
            title,
            description,
            location,
            category,
            priority
        };

        try {
            const result = report
                ? await updateReport(report.id, reportData)
                : await createReport(reportData);
            onSaved(result.message);
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <form
            ref={formRef}
            className="report-form"
            onSubmit={handleSubmit}
        >
            <h2>{report ? "Edit Report" : "Submit a Report"}</h2>

            <div>
                <label htmlFor="report-title">Title</label>
                <input
                    id="report-title"
                    value={title}
                    onChange={event => setTitle(event.target.value)}
                    minLength={3}
                    maxLength={100}
                    required
                />
            </div>

            <div>
                <label htmlFor="report-description">Description</label>
                <textarea
                    id="report-description"
                    placeholder="What did you see? Use at least three different words."
                    value={description}
                    onChange={event => setDescription(event.target.value)}
                    minLength={10}
                    maxLength={2000}
                    required
                />
            </div>

            <div>
                <label htmlFor="report-location">Location</label>
                <input
                    id="report-location"
                    value={location}
                    onChange={event => setLocation(event.target.value)}
                    minLength={2}
                    maxLength={200}
                    required
                />
            </div>

            <div>
                <label htmlFor="report-category">Category</label>
                <select
                    id="report-category"
                    value={category}
                    onChange={event => setCategory(event.target.value)}
                    required
                >
                    <option value="">Select a category</option>
                    <option value="Litter">Litter</option>
                    <option value="Illegal dumping">Illegal dumping</option>
                    <option value="Waste">Waste</option>
                    <option value="Pollution">Pollution</option>
                    <option value="Public Spaces">Public Spaces</option>
                </select>
            </div>

            <div>
                <label htmlFor="report-priority">Priority according to the reporter</label>
                <select id="report-priority" value={priority}
                    onChange={event => setPriority(event.target.value)}>
                    <option>Low</option>
                    <option>Normal</option>
                    <option>High</option>
                </select>
                <small>Choose High if waiting could make the problem worse. Report hazards directly to local services.</small>
            </div>

            {error && <p role="alert">{error}</p>}

            <button
                type="submit"
                className="ui-button ui-button-primary"
                disabled={loading}
            >
                {loading ? "Saving..." : report ? "Save Changes" : "Submit Report"}
            </button>

            <button
                type="button"
                className="ui-button ui-button-secondary"
                onClick={onCancel}
                disabled={loading}
            >
                Cancel
            </button>
        </form>
    );
}

export default ReportForm;
