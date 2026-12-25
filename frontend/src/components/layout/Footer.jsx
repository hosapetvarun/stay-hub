import { Link } from "react-router";

import {
  House,
  Globe2,
  Heart,
  Compass,
  Mail
} from "lucide-react";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">

      <div className="footer-container">

        <div className="footer-top">

          <div className="footer-brand-column">

            <Link to="/" className="brand footer-brand">
              <img
                src="/branding/stayhub-logo.png"
                alt="STAY HUB"
                className="official-brand-image footer-official-brand"
                width="1460"
                height="365"
              />
            </Link>

            <p>
              Discover exceptional places,
              explore new destinations,
              and feel at home wherever you go.
            </p>

            <div
              className="footer-socials"
              aria-label="STAY HUB features"
            >
              <Compass size={19} aria-label="Explore" />

              <Mail size={19} aria-label="Communication" />

              <Globe2 size={19} aria-label="Destinations" />
            </div>

          </div>

          <div className="footer-links-column">

            <h4>Explore</h4>

            <Link to="/">
              Discover stays
            </Link>

            <Link to="/experiences">
              Experiences
            </Link>

            <Link to="/wishlist">
              Wishlist
            </Link>

          </div>

          <div className="footer-links-column">

            <h4>Hosting</h4>

            <Link to="/host">
              Become a host
            </Link>

            <Link to="/host/dashboard">
              Host resources
            </Link>

            <Link to="/host/dashboard">
              Host dashboard
            </Link>

          </div>

          <div className="footer-links-column">

            <h4>Account</h4>

            <Link to="/login">
              Log in
            </Link>

            <Link to="/register">
              Create account
            </Link>

            <Link to="/status">
              System status
            </Link>

            <Link to="/messages">
              Messages
            </Link>

            <Link to="/notifications">
              Notifications
            </Link>

          </div>

        </div>

        <div className="footer-bottom">

          <p>
            © {year} STAY HUB.
            All rights reserved.
          </p>

          <p className="footer-made">
            Made for people who love to explore.
            <Heart size={14} />
          </p>

        </div>

      </div>

    </footer>
  );
}

export default Footer;
