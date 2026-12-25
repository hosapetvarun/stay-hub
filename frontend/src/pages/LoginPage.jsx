import { useState } from "react";

import {
    Link,
    Navigate,
    useLocation,
    useNavigate
} from "react-router";

import {
    Mail,
    LockKeyhole,
    ArrowRight
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import "../styles/auth.css";

function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const {
        login,
        loading,
        isAuthenticated
    } = useAuth();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");

    const redirectTo =
        location.state?.from
            ? `${location.state.from.pathname || "/"}${location.state.from.search || ""}${location.state.from.hash || ""}`
            : "/account";

    if (isAuthenticated) {
        return <Navigate to={redirectTo} replace />;
    }

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (loading) return;

        setError("");

        try {
            await login(form);

            navigate(redirectTo, {
                replace: true
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to log in. Please try again."
            );
        }
    }

    return (
        <div className="page-shell">
            <Navbar />

            <main className="auth-page">
                <section className="auth-card">

                    <div className="auth-heading">
                        <span className="auth-eyebrow">
                            WELCOME BACK
                        </span>

                        <h1>Log in to STAY HUB</h1>

                        <p>
                            Your next unforgettable stay
                            is waiting for you.
                        </p>
                    </div>

                    {error && (
                        <div className="auth-error" role="alert">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="auth-field">
                            <label htmlFor="login-email">
                                Email address
                            </label>

                            <div className="auth-input-wrapper">
                                <Mail size={19} />

                                <input
                                    id="login-email"
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={form.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="login-password">
                                Password
                            </label>

                            <div className="auth-input-wrapper">
                                <LockKeyhole size={19} />

                                <input
                                    id="login-password"
                                    type="password"
                                    name="password"
                                    placeholder="Enter your password"
                                    value={form.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? (
                                "Logging in..."
                            ) : (
                                <>
                                    Log in
                                    <ArrowRight size={19} />
                                </>
                            )}
                        </button>

                    </form>

                    <p className="auth-footer-text">
                        New to STAY HUB?{" "}
                        <Link to="/register">
                            Create an account
                        </Link>
                    </p>

                </section>
            </main>

            <Footer />
        </div>
    );
}

export default LoginPage;