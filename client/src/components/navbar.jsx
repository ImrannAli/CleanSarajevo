import { useState } from "react";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <a href="#home" className="logo" onClick={closeMenu}>
        <span className="logo-icon">♻</span>
        Clean<span>Sarajevo</span>
      </a>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <a href="#home" onClick={closeMenu}>Home</a>
        <a href="#about" onClick={closeMenu}>About</a>
        <a href="#initiatives" onClick={closeMenu}>Initiatives</a>
        <a href="#get-involved" onClick={closeMenu}>Get Involved</a>
        <a href="#contact" className="nav-button" onClick={closeMenu}>
          Join Us
        </a>
      </div>
    </nav>
  );
}

export default Navbar;
