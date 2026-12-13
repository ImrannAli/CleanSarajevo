
import { Link } from "react-router";
import "../styles/Events.css";

const events = [
    {
        day: "17",
        month: "JAN",
        year: "2027",
        title: "Community Park Cleanup",
        location: "Vilsonovo šetalište, Sarajevo",
        category: "Community Cleanup",
        description:
            "Join local volunteers to collect litter and help keep one of Sarajevo's favourite walking areas clean.",
    },
    {
        day: "24",
        month: "JAN",
        year: "2027",
        title: "Green Neighbourhood Initiative",
        location: "Dobrinja, Sarajevo",
        category: "Neighbourhood Project",
        description:
            "Help improve the neighbourhood by collecting waste and encouraging responsible waste disposal.",
    },
    {
        day: "07",
        month: "FEB",
        year: "2027",
        title: "River Protection Day",
        location: "Miljacka River, Sarajevo",
        category: "Environmental Action",
        description:
            "Take part in a community effort to remove litter from areas around the river and raise awareness about water pollution.",
    },
];

function Events() {
    return (
        <main className="events-page">
            <section className="events-header">
                <span className="section-label">GET INVOLVED</span>
                <h1>Community Events</h1>
                <p>
                    Take part in local activities, meet other volunteers
                    and help make Sarajevo a cleaner, greener city.
                </p>
                <Link to="/register" className="events-header-button">
                    Become a Volunteer →
                </Link>
            </section>

            <section className="events-list-section">
                <div className="events-section-heading">
                    <div>
                        <span className="section-label">UPCOMING ACTIVITIES</span>
                        <h2>Upcoming Events</h2>
                    </div>
                    <span className="events-count">
                        {events.length} Events
                    </span>
                </div>

                <div className="events-grid">
                    {events.map((event) => (
                        <article className="event-card" key={event.title}>
                            <div className="event-date">
                                <span>{event.day}</span>
                                <strong>{event.month}</strong>
                                <small>{event.year}</small>
                            </div>

                            <div className="event-details">
                                <span className="event-category">
                                    {event.category}
                                </span>
                                <h3>{event.title}</h3>
                                <p className="event-location">
                                    📍 {event.location}
                                </p>
                                <p className="event-description">
                                    {event.description}
                                </p>
                                <Link
                                    to="/register"
                                    className="event-register-link"
                                >
                                    Join this event →
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <p className="events-demo-note">
                Event dates and details are sample content for demonstration.
            </p>
        </main>
    );
}

export default Events;
