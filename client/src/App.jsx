import { useState, useEffect, useLayoutEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router";

import Navbar from "./components/navbar";
import Footer from "./components/footer";
import Home from "./pages/home";
import Reports from "./pages/Reports.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Events from "./pages/Events.jsx";

import { getCurrentUser, logout } from "./services/auth.js";

import "./App.css";

function ScrollToTop({ userId }) {
    const { pathname, key, hash } = useLocation();

    const dashboardUserId =
        pathname === "/dashboard" ? userId : null;

    useLayoutEffect(() => {
        if (pathname !== "/" || !hash) {
            window.scrollTo({
                top: 0,
                left: 0,
                behavior: pathname === "/" ? "smooth" : "instant"
            });
        }
    }, [pathname, key, hash, dashboardUserId]);

    return null;
}

function App() {
    const [status, setStatus] = useState("Connecting...");
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [authError, setAuthError] = useState("");
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        fetch("/api/health")
            .then(response => {
                if (!response.ok) {
                    throw new Error("Request failed");
                }

                return response.json();
            })
            .then(data => {
                setStatus(data.status);
            })
            .catch(() => {
                setStatus("Connection failed");
            });
    }, []);

    useEffect(() => {
        let ignore = false;

        getCurrentUser()
            .then(data => {
                if (!ignore) setUser(data);
            })
            .catch(error => {
                if (!ignore) setAuthError(error.message);
            })
            .finally(() => {
                if (!ignore) setAuthLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, []);

    async function handleLogout() {
        setAuthError("");
        setLoggingOut(true);

        try {
            await logout();
            setUser(null);
        } catch (error) {
            setAuthError(error.message);
        } finally {
            setLoggingOut(false);
        }
    }

    return (
        <BrowserRouter>
            <ScrollToTop userId={user?.id} />

            <Navbar
                user={user}
                authLoading={authLoading}
                loggingOut={loggingOut}
                onLogout={handleLogout}
            />

            {authError && <p role="alert">{authError}</p>}

            <Routes>
                <Route path="/" element={<Home />} />

                <Route
                    path="/reports"
                    element={<Reports key={user?.id ?? "guest"} user={user} />}
                />

                <Route
                    path="/login"
                    element={<Login onLogin={setUser} />}
                />

                <Route path="/register" element={<Register />} />
                <Route
                    path="/dashboard"
                    element={
                        <Dashboard
                            key={user?.id ?? "guest"}
                            user={user}
                            authLoading={authLoading}
                        />
                    }
                />
                <Route
                    path="/events"
                    element={<Events key={user?.id ?? "guest"} user={user} />}
                />
            </Routes>

            <div className="backend-status">
                Backend status: {status}
            </div>

            <Footer />
        </BrowserRouter>
    );
}

export default App;