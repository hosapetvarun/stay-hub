import { Link } from "react-router";
import { Bell, ArrowLeft } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import "../styles/pages.css";

function NotificationsPage() {
    return (
        <div className="page-shell">
            <Navbar />
            <main className="content-page">
                <div className="content-container preview-page">
                    <div className="preview-icon"><Bell size={32} /></div>
                    <span className="eyebrow">NOTIFICATIONS</span>
                    <h1>No notifications</h1>
                    <p>
                        Notification events require backend integration.
                        STAY HUB is not creating or synchronizing
                        simulated booking or payment notifications.
                    </p>
                    <Link to="/" className="primary-button">
                        <ArrowLeft size={18} /> Back to stays
                    </Link>
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default NotificationsPage;
