import { Link } from "react-router";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" id="footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <Link to="/" className="footer-logo" aria-label="Stayhub home">
              <img
                src="/branding/stayhub-logo.png"
                alt="Stayhub"
                className="official-brand-image footer-official-brand"
                width="1460"
                height="365"
              />
            </Link>

            <p className="footer-description">
              Discover beautiful places, explore new destinations,
              and find your next memorable stay.
            </p>
          </div>

          <div className="footer-links-column">
            <h4>Explore</h4>
            <Link to="/#stays">All stays</Link>
            <Link to="/experiences">Experiences</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/#about">Why STAY HUB</Link>
          </div>

          <div className="footer-links-column">
            <h4>Hosting</h4>
            <Link to="/host">Become a host</Link>
            <Link to="/host/dashboard">Host dashboard</Link>
            <Link to="/messages">Messages</Link>
            <Link to="/notifications">Notifications</Link>
          </div>

          <div className="footer-links-column">
            <h4>Account</h4>
            <Link to="/login">Log in</Link>
            <Link to="/register">Create account</Link>
            <Link to="/my-bookings">My bookings</Link>
            <Link to="/status">System status</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {year} STAY HUB. All rights reserved.</span>
          <span>Made for people who love to explore.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
