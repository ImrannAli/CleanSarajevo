function Home() {
  const initiatives = [
    {
      icon: "🌳",
      title: "Green Spaces",
      description:
        "Protecting parks, planting trees and creating greener neighbourhoods."
    },
    {
      icon: "♻️",
      title: "Waste Management",
      description:
        "Encouraging recycling and responsible waste disposal across the city."
    },
    {
      icon: "🤝",
      title: "Community Action",
      description:
        "Bringing residents together through clean-up events and volunteering."
    }
  ];

  return (
    <main>
      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="hero-label">
            🌱 Together for a better Sarajevo
          </span>

          <h1>
            A Cleaner City.
            <br />
            <span>A Greener Future.</span>
          </h1>

          <p>
            Let's work together to make Sarajevo cleaner,
            healthier and more sustainable for everyone.
            Every small action makes a difference.
          </p>

          <div className="hero-buttons">
            <a href="#get-involved" className="btn btn-primary">
              Get Involved →
            </a>

            <a href="#about" className="btn btn-secondary">
              Learn More
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-circle">
            <span>🌳</span>
            <h2>Love Your City</h2>
            <p>Keep Sarajevo Clean</p>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about section" id="about">
        <div className="section-heading">
          <span className="section-label">WHO WE ARE</span>
          <h2>Small Actions, Big Changes</h2>
          <p>
            CleanSarajevo is a community initiative focused
            on making our city a better place to live.
            We believe that a cleaner environment starts
            with responsible citizens.
          </p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span>🌍</span>
            <h3>Cleaner City</h3>
            <p>A healthier environment for everyone.</p>
          </div>

          <div className="stat-card">
            <span>👥</span>
            <h3>Stronger Community</h3>
            <p>People working together for change.</p>
          </div>

          <div className="stat-card">
            <span>🌱</span>
            <h3>Greener Future</h3>
            <p>Building sustainable habits for tomorrow.</p>
          </div>
        </div>
      </section>

      {/* Initiatives Section */}
      <section className="initiatives section" id="initiatives">
        <div className="section-heading">
          <span className="section-label">WHAT WE DO</span>
          <h2>Our Initiatives</h2>
          <p>
            Discover the different ways we can improve
            our environment and our community.
          </p>
        </div>

        <div className="initiative-grid">
          {initiatives.map((item, index) => (
            <div className="initiative-card" key={index}>
              <div className="initiative-icon">{item.icon}</div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <a href="#get-involved">Learn more →</a>
            </div>
          ))}
        </div>
      </section>

      {/* Get Involved Section */}
      <section className="get-involved" id="get-involved">
        <div>
          <span className="section-label">BE PART OF THE CHANGE</span>
          <h2>Let's Make Sarajevo Shine!</h2>
          <p>
            Whether you volunteer, recycle or spread awareness,
            your contribution matters.
          </p>
          <a href="mailto:info@cleansarajevo.ba" className="btn btn-light">
            Become a Volunteer →
          </a>
        </div>
      </section>
    </main>
  );
}

export default Home;
