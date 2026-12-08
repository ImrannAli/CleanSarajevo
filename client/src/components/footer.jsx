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
          <a href="#home">Home</a>
          <a href="#about">About Us</a>
          <a href="#initiatives">Our Initiatives</a>
          <a href="#get-involved">Get Involved</a>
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
          © {new Date().getFullYear()} CleanSarajevo.
          All rights reserved.
        </p>
        <p>Made for a greener future 🌱</p>
      </div>
    </footer>
  );
}

export default Footer;
