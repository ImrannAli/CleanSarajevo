import { Link } from "react-router";
import "../styles/auth.css";

function Login() {
    return (
        <main className="auth-page">
            <div className="auth-card">
                <span className="section-label">WELCOME BACK</span>
                <h1>Login to CleanSarajevo</h1>
                <p className="auth-description">
                    Welcome back! Sign in to continue making Sarajevo cleaner.
                </p>

                <form className="auth-form">
                    <div className="form-group">
                        <label htmlFor="email">Email address</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="Enter your email"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    <button type="submit" className="auth-button">
                        Login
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
