
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, } from "react-router";

import Navbar from "./components/navbar";
import Footer from "./components/footer";
import Home from "./pages/home";
import Reports from "./pages/Reports.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Events from "./pages/Events.jsx";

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

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/events" element={<Events />} />
            </Routes>

            <div className="backend-status">
                Backend status: {status}
            </div>

            <Footer />
        </BrowserRouter>
    );
}

export default App;
