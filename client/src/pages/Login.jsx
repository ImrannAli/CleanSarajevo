import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { login } from "../services/auth.js";
import "../styles/auth.css";

function Login({ onLogin }) {
    const navigate = useNavigate();
    const { state } = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const data = await login(email, password);
            onLogin(data.user);
            navigate("/reports", { replace: true });
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="auth-page">
            <div className="auth-card">
                <span className="section-label">WELCOME BACK</span>
                <h1>Login to CleanSarajevo</h1>
                <p className="auth-description">
                    Welcome back! Sign in to continue making Sarajevo cleaner.
                </p>

                {state?.registered && !error && !loading && (
                    <p role="status">Account created. Log in to continue.</p>
                )}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="email">Email address</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={event => setEmail(event.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={event => setPassword(event.target.value)}
                            autoComplete="current-password"
                            maxLength={128}
                            required
                        />
                    </div>

                    {error && <p role="alert">{error}</p>}

                    <button
                        type="submit"
                        className="auth-button"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="auth-switch">
                    Don't have an account? <Link to="/register">Register</Link>
                </p>
            </div>
        </main>
    );
}

export default Login;
