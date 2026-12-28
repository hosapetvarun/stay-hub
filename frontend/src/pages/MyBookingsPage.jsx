import { useCallback, useEffect, useState } from "react";

import { Link } from "react-router";

import {
    CalendarDays,
    MapPin,
    Users,
    ArrowLeft,
    Clock3,
    CircleCheck,
    XCircle,
    RefreshCw,
    ShieldCheck
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import {
    getMyBookings,
    cancelBooking,
    getBookingErrorMessage
} from "../services/bookingService";

import {
    formatCurrency,
    getTodayString,
    formatDateOnly
} from "../utils/bookingUtils";

import "../styles/myBookings.css";

/* ============================================
   STAY HUB
   MY BOOKINGS DASHBOARD
============================================ */

function getBookingCategory(booking) {
    if (["cancelled", "rejected"].includes(booking.status)) {
        return "cancelled";
    }

    if (["completed", "expired"].includes(booking.status)) {
        return "past";
    }

    const today = getTodayString();

    if (booking.check_out < today) {
        return "past";
    }

    return "upcoming";
}

/* ============================================
   DATE FORMAT
============================================ */

function formatBookingDate(value) {
    return formatDateOnly(value);
}

/* ============================================
   STATUS BADGE
============================================ */

function BookingStatus({ status }) {
    const labels = {
        pending: "Pending",
        confirmed: "Confirmed",
        rejected: "Rejected",
        cancelled: "Cancelled",
        completed: "Completed",
        expired: "Expired"
    };

    return (
        <span
            className={`mb-status mb-status-${status}`}
        >
            {labels[status] || status}
        </span>
    );
}

/* ============================================
   BOOKING CARD
============================================ */

function BookingItem({
    booking,
    onCancel,
    cancellingId
}) {
    const category = getBookingCategory(booking);

    const canCancel =
        ["pending", "confirmed"].includes(
            booking.status
        ) &&
        booking.check_in > getTodayString();

    function getCancellationUnavailableReason() {
        if (booking.status === "cancelled") {
            return "This booking is already cancelled.";
        }
        if (booking.status === "rejected") {
            return "Cancellation is unavailable because the host rejected this request.";
        }
        if (booking.status === "expired") {
            return "Cancellation is unavailable because this pending request expired.";
        }
        if (booking.status === "completed") {
            return "Cancellation is unavailable because this stay is completed.";
        }
        if (["pending", "confirmed"].includes(booking.status) &&
            booking.check_in <= getTodayString()) {
            return "Cancellation is unavailable because check-in has started.";
        }
        return "";
    }

    const cancellationUnavailableReason =
        getCancellationUnavailableReason();

    const isCancelling =
        cancellingId === booking.id;

    return (
        <article className="mb-booking-card">

            <div className="mb-booking-top">

                <div>
                    <span className="mb-booking-number">
                        BOOKING {booking.booking_reference ? `#${booking.booking_reference}` : `#${booking.id}`}
                    </span>

                    <h3>
                        {booking.property_title}
                    </h3>

                    <p className="mb-location">
                        <MapPin size={15} />

                        {booking.city}, {booking.country}
                    </p>
                </div>

                <BookingStatus status={booking.status} />

            </div>

            <div className="mb-booking-details">

                <div className="mb-detail">
                    <CalendarDays size={18} />

                    <div>
                        <span>CHECK-IN</span>

                        <strong>
                            {formatBookingDate(
                                booking.check_in
                            )}
                        </strong>
                    </div>
                </div>

                <div className="mb-detail">
                    <CalendarDays size={18} />

                    <div>
                        <span>CHECKOUT</span>

                        <strong>
                            {formatBookingDate(
                                booking.check_out
                            )}
                        </strong>
                    </div>
                </div>

                <div className="mb-detail">
                    <Users size={18} />

                    <div>
                        <span>GUESTS</span>

                        <strong>
                            {booking.guests}
                        </strong>
                    </div>
                </div>

            </div>

            <div className="mb-booking-bottom">

                <div className="mb-total">
                    <span>Total amount</span>

                    <strong>
                        {formatCurrency(
                            Number(booking.total_amount)
                        )}
                    </strong>
                </div>

                <div className="mb-booking-actions">

                    <Link
                        to={`/properties/${booking.property_id}`}
                        className="mb-outline-button"
                    >
                        View property
                    </Link>

                    {canCancel && (
                        <button
                            type="button"
                            className="mb-cancel-button"
                            disabled={isCancelling}
                            onClick={() => onCancel(booking)}
                        >
                            {isCancelling
                                ? "Cancelling..."
                                : "Cancel booking"}
                        </button>
                    )}

                </div>

            </div>

            {cancellationUnavailableReason && (
                <p className="mb-booking-note">
                    <ShieldCheck size={15} />
                    {cancellationUnavailableReason}
                </p>
            )}

            {category === "past" && (
                <p className="mb-booking-note">
                    <Clock3 size={15} />
                    This stay is in your booking history.
                </p>
            )}

        </article>
    );
}

/* ============================================
   MAIN PAGE
============================================ */

function MyBookingsPage() {
    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [activeTab, setActiveTab] =
        useState("all");

    const [cancellingId, setCancellingId] =
        useState(null);

    const [notice, setNotice] = useState("");

    /* ============================================
       LOAD BOOKINGS
    ============================================ */

    const loadBookings = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const results = await getMyBookings();

            setBookings(results);

        } catch (err) {
            setError(
                getBookingErrorMessage(err)
            );

        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadBookings();
    }, [loadBookings]);

    /* ============================================
       CANCEL BOOKING
    ============================================ */

    async function handleCancel(booking) {
        if (cancellingId !== null) {
            return;
        }

        const confirmed = window.confirm(
            `Cancel booking #${booking.booking_reference || booking.id} for ${booking.property_title}?\n\n` +
            `Stay: ${formatBookingDate(booking.check_in)} to ${formatBookingDate(booking.check_out)}\n\n` +
            "This will release the reservation dates. This action cannot be undone."
        );

        if (!confirmed) {
            return;
        }

        setCancellingId(booking.id);
        setNotice("");
        setError("");

        try {
            await cancelBooking(booking.id);
            await loadBookings();

            setNotice(
                `Booking #${booking.booking_reference || booking.id} cancelled successfully.`
            );

        } catch (err) {
            setError(
                getBookingErrorMessage(err)
            );

        } finally {
            setCancellingId(null);
        }
    }

    /* ============================================
       FILTER BOOKINGS
    ============================================ */

    const filteredBookings = bookings.filter(
        (booking) => {
            if (activeTab === "all") {
                return true;
            }

            return (
                getBookingCategory(booking) === activeTab
            );
        }
    );

    const upcomingCount = bookings.filter(
        (booking) =>
            getBookingCategory(booking) === "upcoming"
    ).length;

    const pastCount = bookings.filter(
        (booking) =>
            getBookingCategory(booking) === "past"
    ).length;

    const cancelledCount = bookings.filter(
        (booking) =>
            getBookingCategory(booking) === "cancelled"
    ).length;

    const tabs = [
        {
            id: "all",
            label: "All bookings",
            count: bookings.length
        },
        {
            id: "upcoming",
            label: "Upcoming",
            count: upcomingCount
        },
        {
            id: "past",
            label: "Past",
            count: pastCount
        },
        {
            id: "cancelled",
            label: "Cancelled",
            count: cancelledCount
        }
    ];

    /* ============================================
       RENDER
    ============================================ */

    return (
        <div className="page-shell">

            <Navbar />

            <main className="mb-page">

                <div className="mb-container">

                    <Link
                        to="/account"
                        className="mb-back-link"
                    >
                        <ArrowLeft size={18} />
                        Back to account
                    </Link>

                    <header className="mb-header">

                        <div>
                            <span className="auth-eyebrow">
                                YOUR RESERVATIONS
                            </span>

                            <h1>
                                My Bookings
                            </h1>

                            <p>
                                Manage your upcoming stays,
                                review past reservations,
                                and track booking status.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="mb-refresh-button"
                            onClick={loadBookings}
                            disabled={loading}
                        >
                            <RefreshCw size={17} />

                            Refresh
                        </button>

                    </header>

                    {/* SUMMARY CARDS */}

                    <div className="mb-summary-grid">

                        <div className="mb-summary-card">
                            <CalendarDays size={23} />

                            <strong>
                                {bookings.length}
                            </strong>

                            <span>Total bookings</span>
                        </div>

                        <div className="mb-summary-card">
                            <Clock3 size={23} />

                            <strong>
                                {upcomingCount}
                            </strong>

                            <span>Upcoming stays</span>
                        </div>

                        <div className="mb-summary-card">
                            <CircleCheck size={23} />

                            <strong>
                                {pastCount}
                            </strong>

                            <span>Past stays</span>
                        </div>

                        <div className="mb-summary-card">
                            <XCircle size={23} />

                            <strong>
                                {cancelledCount}
                            </strong>

                            <span>Cancelled</span>
                        </div>

                    </div>

                    {/* FILTER TABS */}

                    <div className="mb-tabs">

                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                className={
                                    activeTab === tab.id
                                        ? "mb-tab active"
                                        : "mb-tab"
                                }
                                onClick={() => setActiveTab(tab.id)}
                                aria-pressed={activeTab === tab.id}
                            >
                                {tab.label}

                                <span>
                                    {tab.count}
                                </span>
                            </button>
                        ))}

                    </div>

                    {/* FEEDBACK */}

                    {notice && (
                        <div
                            className="mb-success"
                            role="status"
                        >
                            <CircleCheck size={18} />
                            {notice}
                        </div>
                    )}

                    {error && (
                        <div
                            className="mb-error"
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    {/* LOADING */}

                    {loading ? (
                        <div className="mb-empty">
                            <RefreshCw size={30} />

                            <h2>Loading your bookings...</h2>

                            <p>
                                Retrieving your reservations.
                            </p>
                        </div>
                    ) : filteredBookings.length === 0 ? (

                        /* EMPTY STATE */

                        <div className="mb-empty">
                            <CalendarDays size={40} />

                            <h2>
                                No bookings found
                            </h2>

                            <p>
                                {activeTab === "all"
                                    ? "You haven't made any reservations yet."
                                    : "There are no bookings in this category."}
                            </p>

                            <Link
                                to="/"
                                className="mb-primary-button"
                            >
                                Explore stays
                            </Link>
                        </div>

                    ) : (

                        /* BOOKING LIST */

                        <div className="mb-booking-list">

                            {filteredBookings.map((booking) => (
                                <BookingItem
                                    key={booking.id}
                                    booking={booking}
                                    onCancel={handleCancel}
                                    cancellingId={cancellingId}
                                />
                            ))}

                        </div>
                    )}

                    <div className="mb-security-note">
                        <ShieldCheck size={18} />

                        <span>
                            Your reservations are protected
                            by secure session authentication.
                            No payment is collected during
                            this development phase.
                        </span>
                    </div>

                </div>

            </main>

            <Footer />

        </div>
    );
}

export default MyBookingsPage;