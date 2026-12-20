
import { useState } from "react";
import { Link, useLocation } from "react-router";
import { useEffect } from "react";

function Navbar({ user, authLoading, loggingOut, onLogout }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();
    const isActive = (path, hash = "") =>
        location.pathname === path &&
        (hash ? location.hash === hash : !location.hash);

    const closeMenu = () => setMenuOpen(false);

    useEffect(() => {
        if (location.pathname === "/" && location.hash) {
            const sectionId = location.hash.substring(1);

            requestAnimationFrame(() => {
                document.getElementById(sectionId)?.scrollIntoView({
                    behavior: "smooth"
                });
            });
        }
    }, [location.pathname, location.hash]);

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

            <div className={`nav-links ${menuOpen ? "active" : ""}`}>
            <Link
            to="/"
            onClick={closeMenu}
            className={isActive("/") ? "active" : ""}
            aria-current={isActive("/") ? "page" : undefined}
    >
        Home
    </Link>

    <Link
        to="/#about"
        onClick={closeMenu}
        className={isActive("/", "#about") ? "active" : ""}
        aria-current={isActive("/", "#about") ? "location" : undefined}
    >
        About
    </Link>

    <Link
        to="/#initiatives"
        onClick={closeMenu}
        className={isActive("/", "#initiatives") ? "active" : ""}
        aria-current={isActive("/", "#initiatives") ? "location" : undefined}
    >
        Initiatives
    </Link>

    <Link
        to="/reports"
        onClick={closeMenu}
        className={isActive("/reports") ? "active" : ""}
        aria-current={isActive("/reports") ? "page" : undefined}
    >
        Reports
    </Link>

    <Link
        to="/dashboard"
        onClick={closeMenu}
        className={isActive("/dashboard") ? "active" : ""}
        aria-current={isActive("/dashboard") ? "page" : undefined}
    >
        Dashboard
    </Link>

    <Link
        to="/events"
        onClick={closeMenu}
        className={isActive("/events") ? "active" : ""}
        aria-current={isActive("/events") ? "page" : undefined}
    >
        Events
    </Link>

    {/* Keep your existing authentication conditional below this point. */}
</div>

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