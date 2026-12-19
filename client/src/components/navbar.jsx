
import { useState } from "react";
import { Link } from "react-router";

function Navbar({ user, authLoading, loggingOut, onLogout }) {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    return (
        <nav className="navbar">
            <Link to="/" className="logo" onClick={closeMenu}>
                <span className="logo-icon">♻</span>
                Clean<span>Sarajevo</span>
            </Link>

            <button
                className="menu-toggle"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Toggle navigation"
                aria-expanded={menuOpen}
            >
                {menuOpen ? "✕" : "☰"}
            </button>

            <div className={`nav-links ${menuOpen ? "active" : ""}`}>
                <Link to="/" onClick={closeMenu}>Home</Link>
                <Link to="/#about" onClick={closeMenu}>About</Link>
                <Link to="/#initiatives" onClick={closeMenu}>Initiatives</Link>
                <Link to="/reports" onClick={closeMenu}>Reports</Link>
                <Link to="/dashboard" onClick={closeMenu}>Dashboard</Link>
                <Link to="/events" onClick={closeMenu}>Events</Link>
                {!authLoading && (
                    user ? (
                        <>
                            <span>Welcome, {user.name}</span>

                            <button
                                type="button"
                                className="nav-button"
                                disabled={loggingOut}
                                onClick={() => {
                                    closeMenu();
                                    onLogout();
                                }}
                            >
                                {loggingOut ? "Logging out..." : "Logout"}
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" onClick={closeMenu}>Login</Link>

                            <Link
                                to="/register"
                                className="nav-button"
                                onClick={closeMenu}
                            >
                                Register
                            </Link>
                        </>
                    )
                )}
            </div>
        </nav>
    );
}

export default Navbar;
