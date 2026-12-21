import CommunityStats from "../components/CommunityStats.jsx";
import { Link } from "react-router";

function Home({ user }) {
    const volunteerLink = user ? "/events" : "/register";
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
                        <Link to={volunteerLink} className="btn btn-primary">
                            Get Involved →
                        </Link>

                        <Link to="/#about" className="btn btn-secondary">
                            Learn More
                        </Link>

                        <Link to="/reports" className="btn btn-outline">
                            Explore Reports
                        </Link>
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

            <CommunityStats />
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
                            <Link to="/reports">Explore Reports →</Link>
                        </div>
                    ))}
                </div>
            </section>

            <section className="get-involved" id="get-involved">
                <div>
                    <span className="section-label">BE PART OF THE CHANGE</span>
                    <h2>Let's Make Sarajevo Shine!</h2>
                    <p>
                        Whether you volunteer, recycle or spread awareness,
                        your contribution matters.
                    </p>
                    <Link to={volunteerLink} className="btn btn-light">
                        Become a Volunteer →
                    </Link>
                </div>
            </section>
        </main>
    );
}

export default Home;
