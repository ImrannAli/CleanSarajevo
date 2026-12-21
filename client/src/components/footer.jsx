import { Link } from "react-router";

const year = new Date().getFullYear();

function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer-content">
        <div className="footer-brand">
          <h2>♻ CleanSarajevo</h2>
          <p>
            Working together for a cleaner, greener
            and healthier Sarajevo.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/#about">About Us</Link>
          <Link to="/#initiatives">Our Initiatives</Link>
          <Link to="/#get-involved">Get Involved</Link>
        </div>

        <div className="footer-contact">
          <h3>Contact</h3>
          <p>Have an idea for a cleaner Sarajevo?</p>
          <a href="mailto:info@cleansarajevo.ba">
            Get in touch
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {year} CleanSarajevo.
          All rights reserved.
        </p>
        <p>Made for a greener future 🌱</p>
      </div>
    </footer>
  );
}

export default Footer;
