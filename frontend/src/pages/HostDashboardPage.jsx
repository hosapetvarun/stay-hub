import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ClipboardCheck, House, Inbox, IndianRupee } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { getHostDrafts } from "../utils/hostDrafts";
import { useAuth } from "../context/AuthContext";
import { fetchHostProperties } from "../services/hostService";
import "../styles/pages.css";

function HostDashboardPage() {
    const { isAuthenticated } = useAuth();
    const [drafts, setDrafts] = useState([]);
    const [serverProperties, setServerProperties] =
        useState([]);

    useEffect(() => {
        setDrafts(getHostDrafts());

        if (isAuthenticated) {
            fetchHostProperties()
                .then(setServerProperties)
                .catch(() => setServerProperties([]));
        }
    }, [isAuthenticated]);

    return (
        <div className="page-shell">
            <Navbar />
            <main className="content-page">
                <div className="content-container">
                    <header className="content-page-header">
                        <span className="eyebrow">HOST DASHBOARD</span>
                        <h1>Your hosting workspace</h1>
                        <p>Local-only draft management. Live listing, booking, and earnings data require backend integration.</p>
                    </header>

                    <div className="dashboard-grid">
                        <article><House size={24} /><strong>{drafts.length}</strong><span>Local drafts</span></article>
                        <article><ClipboardCheck size={24} /><strong>{serverProperties.filter((item) => item.status === "published").length}</strong><span>Published listings</span></article>
                        <article><Inbox size={24} /><strong>Unavailable</strong><span>Booking requests</span></article>
                        <article><IndianRupee size={24} /><strong>Unavailable</strong><span>Earnings</span></article>
                    </div>

                    <section className="dashboard-section">
                        <h2>Draft listings</h2>
                        {drafts.length === 0 ? (
                            <p className="host-empty">No drafts yet.</p>
                        ) : drafts.map((draft) => (
                            <article className="host-draft-card" key={draft.id}>
                                <span className="draft-badge">UNPUBLISHED</span>
                                <h3>{draft.title}</h3>
                                <p>{draft.location}</p>
                            </article>
                        ))}
                        <Link to="/host" className="primary-button">Create or edit drafts</Link>
                    </section>

                    {serverProperties.length > 0 && (
                        <section className="dashboard-section">
                            <h2>Server listings</h2>
                            {serverProperties.map((property) => (
                                <article className="host-draft-card" key={property.id}>
                                    <span className="draft-badge">
                                        {String(property.status).toUpperCase()}
                                    </span>
                                    <h3>{property.title}</h3>
                                    <p>{property.location}, {property.city}</p>
                                </article>
                            ))}
                        </section>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default HostDashboardPage;
