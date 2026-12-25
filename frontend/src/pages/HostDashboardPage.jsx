import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import {
    ClipboardCheck,
    House,
    Inbox,
    IndianRupee,
    PencilLine,
    Eye,
    EyeOff,
    RefreshCw
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { getHostDrafts } from "../utils/hostDrafts";
import { useAuth } from "../context/AuthContext";

import {
    fetchHostProperties,
    publishHostProperty,
    unpublishHostProperty
} from "../services/hostService";

import "../styles/pages.css";

function getErrorMessage(error) {
    return (
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong. Please try again."
    );
}

function HostDashboardPage() {
    const { isAuthenticated } = useAuth();

    const [drafts, setDrafts] = useState([]);
    const [serverProperties, setServerProperties] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [actionLoading, setActionLoading] = useState(null);

    // Load dashboard data
    const loadDashboard = useCallback(async () => {
        setDrafts(getHostDrafts());

        if (!isAuthenticated) {
            setServerProperties([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const properties = await fetchHostProperties();

            setServerProperties(
                Array.isArray(properties) ? properties : []
            );
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    // Publish or unpublish a listing
    async function handleStatusChange(property) {
        if (!property?.id || actionLoading !== null) {
            return;
        }

        const isPublished = property.status === "published";

        const action = isPublished
            ? "unpublish"
            : "publish";

        const confirmed = window.confirm(
            isPublished
                ? "Are you sure you want to unpublish this listing?"
                : "Are you sure you want to publish this listing?"
        );

        if (!confirmed) {
            return;
        }

        setActionLoading(property.id);
        setError("");
        setNotice("");

        try {
            if (isPublished) {
                await unpublishHostProperty(property.id);

                setNotice("Your listing has been unpublished.");
            } else {
                await publishHostProperty(property.id);

                setNotice("Your listing has been published successfully.");
            }

            await loadDashboard();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setActionLoading(null);
        }
    }

    const publishedCount = serverProperties.filter(
        (property) => property.status === "published"
    ).length;

    const serverDraftCount = serverProperties.filter(
        (property) => property.status !== "published"
    ).length;

    return (
        <div className="page-shell">
            <Navbar />

            <main className="content-page">
                <div className="content-container">

                    {/* Header */}
                    <header className="content-page-header">
                        <span className="eyebrow">
                            HOST DASHBOARD
                        </span>

                        <h1>Your hosting workspace</h1>

                        <p>
                            Manage your property listings, edit details,
                            and control their publishing status.
                        </p>
                    </header>

                    {/* Notifications */}
                    {error && (
                        <div className="form-error" role="alert">
                            {error}
                        </div>
                    )}

                    {notice && (
                        <div className="form-success" role="status">
                            {notice}
                        </div>
                    )}

                    {/* Statistics */}
                    <div className="dashboard-grid">

                        <article>
                            <House size={24} />

                            <strong>{drafts.length}</strong>

                            <span>Local drafts</span>
                        </article>

                        <article>
                            <ClipboardCheck size={24} />

                            <strong>
                                {loading ? "..." : publishedCount}
                            </strong>

                            <span>Published listings</span>
                        </article>

                        <article>
                            <Inbox size={24} />

                            <strong>Unavailable</strong>

                            <span>Booking requests</span>
                        </article>

                        <article>
                            <IndianRupee size={24} />

                            <strong>Unavailable</strong>

                            <span>Earnings</span>
                        </article>

                    </div>

                    {/* Server Listings */}
                    <section className="dashboard-section">

                        <div className="dashboard-section-header">
                            <div>
                                <h2>Your listings</h2>

                                <p>
                                    {serverDraftCount} unpublished ·{" "}
                                    {publishedCount} published
                                </p>
                            </div>

                            <button
                                type="button"
                                className="secondary-button"
                                onClick={loadDashboard}
                                disabled={loading}
                            >
                                <RefreshCw size={16} />

                                {loading ? "Refreshing..." : "Refresh"}
                            </button>
                        </div>

                        {!isAuthenticated ? (
                            <p className="host-empty">
                                Sign in to manage your server listings.
                            </p>
                        ) : loading ? (
                            <p className="host-empty">
                                Loading your listings...
                            </p>
                        ) : serverProperties.length === 0 ? (
                            <p className="host-empty">
                                You haven't created any server listings yet.
                            </p>
                        ) : (
                            <div className="host-listings">

                                {serverProperties.map((property) => {
                                    const isPublished =
                                        property.status === "published";

                                    const isBusy =
                                        actionLoading === property.id;

                                    return (
                                        <article
                                            className="host-draft-card"
                                            key={property.id}
                                        >

                                            <div className="host-listing-header">

                                                <span
                                                    className="draft-badge"
                                                >
                                                    {String(
                                                        property.status || "draft"
                                                    ).toUpperCase()}
                                                </span>

                                                <span>
                                                    ID: {property.id}
                                                </span>

                                            </div>

                                            <h3>{property.title}</h3>

                                            <p>
                                                {property.location}
                                                {property.city
                                                    ? `, ${property.city}`
                                                    : ""}
                                            </p>

                                            <p>
                                                ₹
                                                {Number(
                                                    property.nightly_price ??
                                                    property.nightlyPrice ??
                                                    0
                                                ).toLocaleString("en-IN")}
                                                {" "} / night
                                            </p>

                                            <div className="host-listing-actions">

                                                {/* Edit */}
                                                <Link
                                                    to="/host"
                                                    state={{ property }}
                                                    className="secondary-button"
                                                >
                                                    <PencilLine size={16} />
                                                    Edit listing
                                                </Link>

                                                {/* Publish / Unpublish */}
                                                <button
                                                    type="button"
                                                    className="primary-button"
                                                    onClick={() =>
                                                        handleStatusChange(property)
                                                    }
                                                    disabled={
                                                        actionLoading !== null
                                                    }
                                                >
                                                    {isBusy ? (
                                                        "Please wait..."
                                                    ) : isPublished ? (
                                                        <>
                                                            <EyeOff size={16} />
                                                            Unpublish
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Eye size={16} />
                                                            Publish
                                                        </>
                                                    )}
                                                </button>

                                            </div>

                                        </article>
                                    );
                                })}

                            </div>
                        )}

                    </section>

                    {/* Local Drafts */}
                    <section className="dashboard-section">

                        <h2>Local drafts</h2>

                        <p>
                            These drafts are stored in this browser.
                            They are separate from your server listings.
                        </p>

                        {drafts.length === 0 ? (
                            <p className="host-empty">
                                No local drafts yet.
                            </p>
                        ) : (
                            drafts.map((draft) => (
                                <article
                                    className="host-draft-card"
                                    key={draft.id}
                                >
                                    <span className="draft-badge">
                                        LOCAL DRAFT
                                    </span>

                                    <h3>{draft.title}</h3>

                                    <p>{draft.location}</p>
                                </article>
                            ))
                        )}

                        <Link
                            to="/host"
                            className="primary-button"
                        >
                            Create a listing
                        </Link>

                    </section>

                    {/* Booking and Earnings Notice */}
                    <section className="dashboard-section">

                        <h2>Bookings and earnings</h2>

                        <p>
                            Host-side booking management and earnings
                            reporting are not connected yet.
                        </p>

                    </section>

                </div>
            </main>

            <Footer />
        </div>
    );
}

export default HostDashboardPage;