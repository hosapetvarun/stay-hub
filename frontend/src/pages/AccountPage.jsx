import {
    Link,
    useNavigate
} from "react-router";

import {
    useState
} from "react";

import { useAuth } from "../context/AuthContext";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import "../styles/auth.css";

/* ============================================
   STAY HUB
   ACCOUNT PAGE
============================================ */

function AccountPage() {
    const navigate = useNavigate();

    const {
        user,
        logout
    } = useAuth();

    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState("");

    async function handleLogout() {
        if (loggingOut) return;

        setLoggingOut(true);
        setError("");

        try {
            await logout();

            navigate("/", {
                replace: true
            });

        } catch (err) {
            setError(
                "Unable to log out. Please try again."
            );

        } finally {
            setLoggingOut(false);
        }
    }

    return (
        <div className="page-shell">

            <Navbar />

            <main className="auth-page">

                <section className="auth-card auth-account">

                    <span className="auth-eyebrow">
                        MY ACCOUNT
                    </span>

                    <h1>
                        Welcome, {user?.full_name || "Guest"}!
                    </h1>

                    <p>
                        Your STAY HUB account is ready.
                    </p>

                    <p>
                        <strong>Email:</strong> {user?.email}
                    </p>

                    <p>
                        <strong>Account type:</strong> {user?.role}
                    </p>

                    {/* MY BOOKINGS BUTTON */}

                    <Link
                        to="/my-bookings"
                        className="auth-submit"
                        style={{
                            textDecoration: "none"
                        }}
                    >
                        View My Bookings
                    </Link>

                    {/* LOGOUT ERROR */}

                    {error && (
                        <p
                            className="auth-error"
                            role="alert"
                        >
                            {error}
                        </p>
                    )}

                    {/* LOGOUT BUTTON */}

                    <button
                        className="auth-submit"
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                    >
                        {loggingOut
                            ? "Logging out..."
                            : "Log out"}
                    </button>

                </section>

            </main>

            <Footer />

        </div>
    );
}

export default AccountPage;