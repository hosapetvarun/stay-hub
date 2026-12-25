import { Link } from "react-router";

import {
  House,
  MapPin,
  ArrowRight,
  Heart,
  ShieldCheck
} from "lucide-react";

function HomePage() {
  return (
    <div className="app-container">

      <header className="navbar">
        <Link to="/" className="brand">
          <House size={26} />
          <span>STAY HUB</span>
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/status">System Status</Link>
        </nav>
      </header>

      <main className="hero">

        <div className="hero-content">

          <div className="hero-badge">
            Discover your next destination
          </div>

          <h1>
            Find your place.
            <br />
            <span>Feel at home.</span>
          </h1>

          <p>
            Discover beautiful places to stay,
            explore unforgettable destinations,
            and experience travel differently.
          </p>

          <Link
            to="/status"
            className="primary-button"
          >
            Check Application Status
            <ArrowRight size={18} />
          </Link>

          <p className="setup-note">
            STAY HUB is currently in development.
            Property discovery and booking features
            will be introduced in upcoming phases.
          </p>

        </div>

        <div className="feature-card">

          <div className="feature-icon">
            <MapPin size={32} />
          </div>

          <h2>Your world of stays</h2>

          <p>
            Beautiful destinations.
            Unique accommodation.
            Memorable experiences.
          </p>

          <div className="feature-list">
            <div>
              <House size={20} />
              Unique stays
            </div>

            <div>
              <Heart size={20} />
              Save your favourites
            </div>

            <div>
              <ShieldCheck size={20} />
              Booking tools
            </div>
          </div>

        </div>

      </main>

      <footer className="footer">
        � {new Date().getFullYear()} STAY HUB.
        All rights reserved.
      </footer>

    </div>
  );
}

export default HomePage;
