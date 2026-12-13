
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router";

import Navbar from "./components/navbar";
import Footer from "./components/footer";
import Home from "./pages/home";
import Reports from "./pages/Reports.jsx";
import AuthForm from "./pages/AuthForm.jsx";
import { getCurrentUser, logout } from "./services/auth.js";

import "./App.css";

function App() {
    const [status, setStatus] = useState("Connecting...");
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [authError, setAuthError] = useState("");
    const [loggingOut, setLoggingOut] = useState(false);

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
            <Navbar />

            <nav>
                <Link to="/">Home</Link>
                {" | "}
                <Link to="/reports">Reports</Link>

                {!authLoading && (
                    user ? (
                        <>
                            {" | "}
                            <span>Welcome, {user.name}</span>
                            {" | "}
                            <button onClick={handleLogout} disabled={loggingOut}>
                                {loggingOut ? "Logging out..." : "Logout"}
                            </button>
                        </>
                    ) : (
                        <>
                            {" | "}
                            <Link to="/login">Login</Link>
                            {" | "}
                            <Link to="/register">Register</Link>
                        </>
                    )
                )}
            </nav>

            {authError && <p role="alert">{authError}</p>}

            <Routes>
                <Route path="/" element={<Home />} />
                <Route
                    path="/reports"
                    element={<Reports key={user?.id ?? "guest"} user={user} />}
                />
                <Route
                    path="/login"
                    element={<AuthForm key="login" mode="login" onLogin={setUser} />}
                />

                <Route
                    path="/register"
                    element={<AuthForm key="register" mode="register" />}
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
