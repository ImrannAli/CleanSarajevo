
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router";

import Navbar from "./components/navbar";
import Footer from "./components/footer";
import Home from "./pages/home";
import Reports from "./pages/Reports.jsx";

import "./App.css";

function App() {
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
        <BrowserRouter>
            <Navbar />

            <nav>
                <Link to="/">Home</Link>
                {" | "}
                <Link to="/reports">Reports</Link>
            </nav>

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/reports" element={<Reports />} />
            </Routes>

            <div className="backend-status">
                Backend status: {status}
            </div>

            <Footer />
        </BrowserRouter>
    );
}

export default App;
