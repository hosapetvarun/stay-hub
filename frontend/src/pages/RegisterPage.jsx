import { useState } from "react";

import {
    Link,
    Navigate,
    useNavigate
} from "react-router";

import {
    UserRound,
    Mail,
    LockKeyhole,
    ArrowRight
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import "../styles/auth.css";

function RegisterPage() {
    const navigate = useNavigate();

    const {
        register,
        loading,
        isAuthenticated
    } = useAuth();

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");

    if (isAuthenticated) {
        return <Navigate to="/account" replace />;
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

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (
            form.password.length < 12 ||
            new TextEncoder().encode(form.password).length > 72
        ) {
            setError(
                "Password must contain at least 12 characters and at most 72 UTF-8 bytes."
            );

            return;
        }

        try {
            await register({
                fullName: form.fullName,
                email: form.email,
                password: form.password
            });

            navigate("/account", {
                replace: true
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Registration failed. Please try again."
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
                            JOIN STAY HUB
                        </span>

                        <h1>Create your account</h1>

                        <p>
                            Discover beautiful stays
                            and start planning your next journey.
                        </p>

                    </div>

                    {error && (
                        <div className="auth-error" role="alert">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="auth-field">
                            <label htmlFor="register-name">
                                Full name
                            </label>

                            <div className="auth-input-wrapper">
                                <UserRound size={19} />

                                <input
                                    id="register-name"
                                    name="fullName"
                                    type="text"
                                    placeholder="Your full name"
                                    value={form.fullName}
                                    onChange={handleChange}
                                    autoComplete="name"
                                    minLength={2}
                                    maxLength={150}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-email">
                                Email address
                            </label>

                            <div className="auth-input-wrapper">
                                <Mail size={19} />

                                <input
                                    id="register-email"
                                    name="email"
                                    type="email"
                                    placeholder="Enter your email"
                                    value={form.email}
                                    onChange={handleChange}
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-password">
                                Password
                            </label>

                            <div className="auth-input-wrapper">
                                <LockKeyhole size={19} />

                                <input
                                    id="register-password"
                                    name="password"
                                    type="password"
                                    placeholder="Create a password"
                                    value={form.password}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    minLength={12}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-confirm-password">
                                Confirm password
                            </label>

                            <div className="auth-input-wrapper">
                                <LockKeyhole size={19} />

                                <input
                                    id="register-confirm-password"
                                    name="confirmPassword"
                                    type="password"
                                    placeholder="Confirm your password"
                                    value={form.confirmPassword}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={loading}
                        >
                            {loading ? (
                                "Creating account..."
                            ) : (
                                <>
                                    Create account
                                    <ArrowRight size={19} />
                                </>
                            )}
                        </button>

                    </form>

                    <p className="auth-footer-text">
                        Already have an account?{" "}
                        <Link to="/login">
                            Log in
                        </Link>
                    </p>

                </section>
            </main>

            <Footer />
        </div>
    );
}

export default RegisterPage;