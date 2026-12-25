import { useState } from "react";

import {
    Link,
    NavLink,
    useNavigate
} from "react-router";

import {
    House,
    Heart,
    Menu,
    X,
    Globe2,
    UserRound,
    ArrowUpRight,
    LogOut,
    Bell,
    MessageCircle,
    CalendarDays
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const navigate = useNavigate();

    const {
        user,
        isAuthenticated,
        logout
    } = useAuth();

    function closeMenu() {
        setMenuOpen(false);
    }

    function handleLogout() {
        logout();
        closeMenu();
        navigate("/", { replace: true });
    }

    return (
        <header className="site-header">
            <div className="nav-container">

                {/* Brand */}
                <Link
                    to="/"
                    className="brand"
                    onClick={closeMenu}
                    aria-label="STAY HUB home"
                >
                    <div className="brand-mark">
                        <House size={23} strokeWidth={2.5} />
                    </div>

                    <span>
                        STAY
                        <span className="brand-accent">HUB</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <nav
                    className="desktop-nav"
                    aria-label="Main navigation"
                >
                    <NavLink
                        to="/"
                        end
                        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                    >
                        Stays
                    </NavLink>

                    <NavLink
                        to="/experiences"
                        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                    >
                        Experiences
                    </NavLink>

                    <NavLink
                        to="/wishlist"
                        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                    >
                        Wishlist
                    </NavLink>

                    <NavLink
                        to="/host"
                        className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                    >
                        Host
                    </NavLink>
                </nav>

                {/* Desktop Actions */}
                <div className="nav-actions">

                    <Link
                        to="/my-bookings"
                        className="icon-button"
                        aria-label="My bookings"
                        title="My bookings"
                    >
                        <CalendarDays size={18} />
                    </Link>

                    <Link
                        to="/messages"
                        className="icon-button"
                        aria-label="Messages"
                        title="Messages"
                    >
                        <MessageCircle size={18} />
                    </Link>

                    <Link
                        to="/notifications"
                        className="icon-button"
                        aria-label="Notifications"
                        title="Notifications"
                    >
                        <Bell size={18} />
                    </Link>

                    {isAuthenticated ? (
                        <>
                            <Link
                                to="/account"
                                className="login-button"
                            >
                                <UserRound size={17} />
                                {user?.full_name?.split(" ")[0] || "Account"}
                            </Link>

                            <button
                                type="button"
                                className="signup-button"
                                onClick={handleLogout}
                            >
                                Log out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="login-button"
                            >
                                Log in
                            </Link>

                            <Link
                                to="/register"
                                className="signup-button"
                            >
                                Sign up
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button
                    type="button"
                    className="mobile-menu-toggle"
                    aria-label={menuOpen ? "Close navigation" : "Open navigation"}
                    aria-expanded={menuOpen}
                    aria-controls="mobile-navigation"
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    {menuOpen ? <X size={25} /> : <Menu size={25} />}
                </button>

            </div>

            {/* Mobile Navigation */}
            <nav
                id="mobile-navigation"
                className={`mobile-navigation ${menuOpen ? "open" : ""}`}
                aria-label="Mobile navigation"
                hidden={!menuOpen}
            >

                <Link to="/" onClick={closeMenu}>
                    <House size={19} /> Stays
                </Link>

                <Link
                    to="/experiences"
                    onClick={closeMenu}
                >
                    <Globe2 size={19} /> Experiences
                </Link>

                <Link
                    to="/wishlist"
                    onClick={closeMenu}
                >
                    <Heart size={19} /> Wishlist
                </Link>

                <Link
                    to="/host"
                    onClick={closeMenu}
                >
                    <ArrowUpRight size={19} /> Become a host
                </Link>

                <Link
                    to="/host/dashboard"
                    onClick={closeMenu}
                >
                    <House size={19} /> Host dashboard
                </Link>

                <Link to="/messages" onClick={closeMenu}>
                    <MessageCircle size={19} /> Messages
                </Link>

                <Link to="/notifications" onClick={closeMenu}>
                    <Bell size={19} /> Notifications
                </Link>

                <div className="mobile-nav-divider" />

                {isAuthenticated ? (
                    <>
                        <Link
                            to="/account"
                            onClick={closeMenu}
                        >
                            <UserRound size={19} /> My Account
                        </Link>

                        <Link
                            to="/my-bookings"
                            onClick={closeMenu}
                        >
                            <CalendarDays size={19} /> My Bookings
                        </Link>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="mobile-signup"
                        >
                            <LogOut size={19} /> Log out
                        </button>
                    </>
                ) : (
                    <>
                        <Link
                            to="/login"
                            onClick={closeMenu}
                        >
                            <UserRound size={19} /> Log in
                        </Link>

                        <Link
                            to="/register"
                            onClick={closeMenu}
                            className="mobile-signup"
                        >
                            Sign up
                        </Link>
                    </>
                )}
            </nav>
        </header>
    );
}

export default Navbar;