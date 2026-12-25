import { Link } from "react-router";

import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Star,
  ShieldCheck,
  Heart,
  Sparkles,
  Search,
  Compass,
  CheckCircle2
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

function HomePage() {
  return (
    <div className="page-shell">
      <Navbar />

      <main>
        {/* Announcement */}
        <div className="announcement-bar">
          <Sparkles size={15} />
          <span>A new way to discover extraordinary stays</span>
          <ArrowRight size={15} />
        </div>

        {/* Hero Section */}
        <section className="home-hero">
          <div className="home-hero-inner">
            <div className="home-hero-content">
              <div className="hero-label">
                <span className="hero-label-dot"></span>
                YOUR WORLD. YOUR STAY.
              </div>

              <h1>
                Find a place
                <br />
                you'll
                <span className="hero-script"> {" "}love to stay.</span>
              </h1>

              <p className="hero-description">
                From peaceful countryside escapes to breathtaking coastal
                hideaways, discover spaces that feel just right for every
                journey.
              </p>

              <div className="hero-buttons">
                <a
                  href="#discover"
                  className="primary-button hero-primary"
                >
                  Explore stays
                  <ArrowRight size={19} />
                </a>

                <Link to="/preview/host" className="secondary-button">
                  Become a host
                  <ArrowUpRight size={18} />
                </Link>
              </div>

              <div className="hero-highlights">
                <div>
                  <CheckCircle2 size={18} />
                  Beautiful spaces
                </div>

                <div>
                  <CheckCircle2 size={18} />
                  Thoughtful experiences
                </div>
              </div>
            </div>

            {/* Hero Photography */}
            <div className="hero-image-area">
              <div className="hero-main-image">
                <img
                  src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&auto=format&fit=crop&q=85"
                  alt="Luxury villa with a swimming pool"
                />
              </div>

              <div className="hero-floating-card">
                <div className="floating-icon">
                  <MapPin size={20} />
                </div>

                <div>
                  <span className="floating-label">
                    A world of possibilities
                  </span>
                  <strong>Your next escape awaits</strong>
                </div>

                <ArrowUpRight size={18} />
              </div>

              <div className="hero-decoration">
                <Sparkles size={24} />
              </div>
            </div>
          </div>
        </section>

        {/* Introductory Discovery Section */}
        <section className="discover-section" id="discover">
          <div className="section-heading">
            <div>
              <span className="eyebrow">DISCOVER STAY HUB</span>

              <h2>
                A stay for every
                <span> kind of journey.</span>
              </h2>

              <p>
                Whether you're dreaming of a quiet retreat, a weekend getaway,
                or a new adventure, your perfect space starts here.
              </p>
            </div>

            <div className="section-heading-icon">
              <Compass size={31} />
            </div>
          </div>

          <div className="discovery-grid">
            <div className="discovery-card">
              <div className="discovery-card-icon">
                <MapPin size={24} />
              </div>

              <h3>Explore destinations</h3>

              <p>
                Discover inspiring places and explore destinations worth
                visiting.
              </p>
            </div>

            <div className="discovery-card">
              <div className="discovery-card-icon">
                <Heart size={24} />
              </div>

              <h3>Find your favourites</h3>

              <p>
                Build a collection of places that feel perfectly suited to you.
              </p>
            </div>

            <div className="discovery-card">
              <div className="discovery-card-icon">
                <ShieldCheck size={24} />
              </div>

              <h3>Plan with confidence</h3>

              <p>
                Our upcoming booking tools will make planning your stay easier.
              </p>
            </div>
          </div>
        </section>

        {/* Editorial Showcase */}
        <section className="editorial-section">
          <div className="editorial-image">
            <img
              src="https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=1000&auto=format&fit=crop&q=85"
              alt="Beautiful house surrounded by greenery"
              loading="lazy"
            />
          </div>

          <div className="editorial-content">
            <span className="eyebrow">MORE THAN A PLACE TO STAY</span>

            <h2>
              Every great trip starts with the
              <span> right place.</span>
            </h2>

            <p>
              We believe where you stay should be just as memorable as where
              you go.
            </p>

            <p>
              STAY HUB is being built to bring unique stays, inspiring
              destinations, and thoughtful travel tools together in one seamless
              experience.
            </p>

            <a href="#discover" className="text-link">
              Discover STAY HUB
              <ArrowRight size={19} />
            </a>
          </div>
        </section>

        {/* Newsletter-Style Introduction */}
        <section className="closing-section">
          <div className="closing-content">
            <div className="closing-icon">
              <Star size={25} />
            </div>

            <span className="eyebrow">YOUR NEXT CHAPTER</span>

            <h2>Your next story starts somewhere beautiful.</h2>

            <p>Discover a new way to explore, stay, and feel at home</p>

            <a href="#discover" className="primary-button">
              Start exploring
              <Search size={18} />
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default HomePage;