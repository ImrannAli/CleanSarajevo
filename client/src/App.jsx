import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router";
import Reports from "./pages/Reports.jsx";
import "./App.css";

function TemporaryHome() {
    const [status, setStatus] = useState("Connecting...");

    useEffect(() => {
        fetch("/api/health")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Request failed");
                }

                return response.json();
            })
            .then((data) => {
                setStatus(data.status);
            })
            .catch(() => {
                setStatus("Connection failed");
            });
    }, []);

    return (
        <main>
            <h1>CleanSarajevo</h1>
            <p>Report. Unite. Restore.</p>
            <p>Backend status: {status}</p>
        </main>
    );
}

function App() {
    return (
        <BrowserRouter>
            <nav>
                <Link to="/">Home</Link>
                {" | "}
                <Link to="/reports">Reports</Link>
            </nav>

            <Routes>
                <Route path="/" element={<TemporaryHome />} />
                <Route path="/reports" element={<Reports />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;