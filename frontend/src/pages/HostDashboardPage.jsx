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
import { formatDateOnly, getTodayString } from "../utils/bookingUtils";
import { useAuth } from "../context/AuthContext";

import {
    fetchHostProperties,
    publishHostProperty,
    unpublishHostProperty,
    fetchHostBookings,
    updateHostBookingStatus,
    fetchHostEarnings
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
    const [bookings, setBookings] = useState([]);
    const [earnings, setEarnings] = useState(null);
    const [propertyFilter, setPropertyFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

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
            const [hostBookings, hostEarnings] = await Promise.all([
                fetchHostBookings(),
                fetchHostEarnings()
            ]);

            setServerProperties(
                Array.isArray(properties) ? properties : []
            );
            setBookings(Array.isArray(hostBookings) ? hostBookings : []);
            setEarnings(hostEarnings);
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

    async function handleBookingStatus(booking, status) {
        if (actionLoading !== null) return;
        const label = status === "confirmed" ? "accept" : status;
        if (!window.confirm(`Are you sure you want to ${label} booking #${booking.id}?`)) return;

        setActionLoading(`booking-${booking.id}`);
        setError("");
        setNotice("");
        try {
            await updateHostBookingStatus(booking.id, status);
            setNotice(`Booking #${booking.id} updated to ${status}.`);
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

                            <strong>{loading ? "..." : bookings.length}</strong>

                            <span>Booking requests</span>
                        </article>

                        <article>
                            <IndianRupee size={24} />

                            <strong>
                                {loading || !earnings
                                    ? "..."
                                    : `₹${Number(earnings.completed_revenue).toLocaleString("en-IN")}`}
                            </strong>

                            <span>Completed revenue</span>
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
                        {earnings && (
                            <div className="dashboard-grid">
                                <article><strong>₹{Number(earnings.total_booking_revenue).toLocaleString("en-IN")}</strong><span>Total booking revenue</span></article>
                                <article><strong>₹{Number(earnings.confirmed_revenue).toLocaleString("en-IN")}</strong><span>Confirmed revenue</span></article>
                                <article><strong>₹{Number(earnings.completed_revenue).toLocaleString("en-IN")}</strong><span>Completed revenue</span></article>
                                <article><strong>{earnings.upcoming_reservations}</strong><span>Upcoming reservations</span></article>
                                <article><strong>{earnings.completed_stays}</strong><span>Completed stays</span></article>
                            </div>
                        )}
                        <p>No payment or payout integration is connected. These totals reflect booking records only.</p>

                        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "16px 0" }}>
                            <select value={propertyFilter} onChange={(event) => setPropertyFilter(event.target.value)} aria-label="Filter by property">
                                <option value="">All properties</option>
                                {serverProperties.map((property) => (
                                    <option key={property.id} value={String(property.id)}>{property.title}</option>
                                ))}
                            </select>
                            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
                                <option value="">All statuses</option>
                                {["pending","confirmed","rejected","cancelled","completed","expired"].map((status) => (
                                    <option key={status} value={status}>{status}</option>
                                ))}
                            </select>
                        </div>

                        {bookings
                            .filter((booking) => !propertyFilter || String(booking.property_id) === propertyFilter)
                            .filter((booking) => !statusFilter || booking.status === statusFilter)
                            .map((booking) => (
                                <article className="host-draft-card" key={booking.id}>
                                    <div className="host-listing-header">
                                        <span className="draft-badge">{booking.status.toUpperCase()}</span>
                                        <span>#{booking.booking_reference || booking.id}</span>
                                    </div>
                                    <h3>{booking.property_title}</h3>
                                    <p>{booking.guest_name} · {booking.guests} guest(s)</p>
                                    <p>{formatDateOnly(booking.check_in)} to {formatDateOnly(booking.check_out)}</p>
                                    <p>₹{Number(booking.total_amount).toLocaleString("en-IN")}</p>
                                    {booking.status === "pending" && booking.check_in > getTodayString() && (
                                        <div className="host-listing-actions">
                                            <button type="button" className="primary-button" disabled={actionLoading !== null} onClick={() => handleBookingStatus(booking, "confirmed")}>Accept</button>
                                            <button type="button" className="secondary-button" disabled={actionLoading !== null} onClick={() => handleBookingStatus(booking, "rejected")}>Reject</button>
                                        </div>
                                    )}
                                    {["pending","confirmed"].includes(booking.status) && booking.check_in > getTodayString() && (
                                        <button type="button" className="secondary-button" disabled={actionLoading !== null} onClick={() => handleBookingStatus(booking, "cancelled")}>Cancel</button>
                                    )}
                                </article>
                            ))}

                        {earnings?.monthly?.length > 0 && (
                            <div>
                                <h3 style={{ marginTop: 24 }}>Revenue by month</h3>
                                {earnings.monthly.map((item) => (
                                    <p key={item.month}>{item.month}: ₹{Number(item.revenue).toLocaleString("en-IN")} ({item.booking_count} bookings)</p>
                                ))}
                            </div>
                        )}
                    </section>

                </div>
            </main>

            <Footer />
        </div>
    );
}

export default HostDashboardPage;