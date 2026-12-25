import { Link } from "react-router";
import { useEffect, useState } from "react";
import { Bell, ArrowLeft } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import "../styles/pages.css";
import { useAuth } from "../context/AuthContext";
import {
    fetchNotifications,
    markAllNotificationsRead
} from "../services/notificationService";

function NotificationsPage() {
    const { isAuthenticated } = useAuth();
    const [notifications, setNotifications] =
        useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        fetchNotifications()
            .then((result) =>
                setNotifications(result.notifications)
            )
            .catch((loadError) =>
                setError(
                    loadError?.response?.data?.message ||
                    "Notifications are not available until the database migration is applied."
                )
            );
    }, [isAuthenticated]);

    async function markAllRead() {
        try {
            await markAllNotificationsRead();
            setNotifications((current) =>
                current.map((item) => ({
                    ...item,
                    read_at: item.read_at || new Date().toISOString()
                }))
            );
        } catch (markError) {
            setError(
                markError?.response?.data?.message ||
                "Unable to mark notifications read."
            );
        }
    }

    return (
        <div className="page-shell">
            <Navbar />
            <main className="content-page">
                <div className="content-container">
                    <header className="content-page-header">
                        <span className="eyebrow">NOTIFICATIONS</span>
                        <h1>Your notifications</h1>
                        <p>
                            {isAuthenticated
                                ? "Authenticated account notifications."
                                : "Sign in to access account notifications."}
                        </p>
                    </header>

                    {error && (
                        <p className="page-error" role="alert">
                            {error}
                        </p>
                    )}

                    {isAuthenticated ? (
                        <>
                            {notifications.length > 0 && (
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={markAllRead}
                                >
                                    Mark all read
                                </button>
                            )}

                            {notifications.length === 0 ? (
                                <div className="preview-page">
                                    <div className="preview-icon">
                                        <Bell size={32} />
                                    </div>
                                    <h2>No notifications</h2>
                                </div>
                            ) : (
                                <div className="notification-list">
                                    {notifications.map((item) => (
                                        <article
                                            key={item.id}
                                            className={
                                                item.read_at
                                                    ? "notification-item"
                                                    : "notification-item unread"
                                            }
                                        >
                                            <strong>{item.title}</strong>
                                            <p>{item.body}</p>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="preview-page">
                            <Link to="/login" className="primary-button">
                                Log in
                            </Link>
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default NotificationsPage;
