import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { login, register } from "../services/auth.js";

function AuthForm({ mode, onLogin }) {
    const isRegister = mode === "register";
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            if (isRegister) {
                await register(name, email, password);
                navigate("/login");
            } else {
                const data = await login(email, password);
                onLogin(data.user);
                navigate("/reports");
            }
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main>
            <h1>{isRegister ? "Register" : "Login"}</h1>

            <form onSubmit={handleSubmit}>
                {isRegister && (
                    <div>
                        <label>
                            Name
                            <input
                                type="text"
                                value={name}
                                onChange={event => setName(event.target.value)}
                                required
                                minLength={2}
                                maxLength={100}
                                autoComplete="name"
                            />
                        </label>
                    </div>
                )}

                <div>
                    <label>
                        Email
                        <input
                            type="email"
                            value={email}
                            onChange={event => setEmail(event.target.value)}
                            required
                            autoComplete="email"
                        />
                    </label>
                </div>

                <div>
                    <label>
                        Password
                        <input
                            type="password"
                            value={password}
                            onChange={event => setPassword(event.target.value)}
                            required
                            minLength={isRegister ? 15 : undefined}
                            maxLength={128}
                            autoComplete={isRegister ? "new-password" : "current-password"}
                        />
                    </label>
                </div>

                {isRegister && <p>Password must contain at least 15 characters.</p>}

                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? "Please wait..." : isRegister ? "Register" : "Login"}
                </button>
            </form>

            {isRegister ? (
                <Link to="/login">Already have an account?</Link>
            ) : (
                <Link to="/register">Create an account</Link>
            )}
        </main>
    );
}

export default AuthForm;