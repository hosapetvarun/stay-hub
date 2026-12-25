import { useMemo, useState } from "react";

import {
    useLocation,
    useNavigate
} from "react-router";

import {
    CalendarDays,
    Users,
    Info,
    ShieldCheck,
    Minus,
    Plus
} from "lucide-react";

import {
    formatCurrency,
    getTodayString,
    calculateNights,
    validateBookingDates,
    calculateBookingEstimate
} from "../../utils/bookingUtils";

import {
    createBooking,
    getBookingErrorMessage
} from "../../services/bookingService";

import {
    useAuth
} from "../../context/AuthContext";

/* ============================================
   STAY HUB
   REAL BOOKING CARD
============================================ */

function BookingCard({
    property,
    initialCheckIn = "",
    initialCheckOut = "",
    initialGuests = 1
}) {
    const navigate = useNavigate();
    const location = useLocation();

    const {
        isAuthenticated,
        initializing
    } = useAuth();

    const maxGuests = Math.max(
        1,
        Number(property.guests) || 1
    );

    const [checkIn, setCheckIn] = useState(
        initialCheckIn
    );

    const [checkOut, setCheckOut] = useState(
        initialCheckOut
    );

    const [guests, setGuests] = useState(
        Math.max(
            1,
            Math.min(
                maxGuests,
                Number(initialGuests) || 1
            )
        )
    );

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [confirmedBooking, setConfirmedBooking] =
        useState(null);

    const today = getTodayString();

    /* ============================================
       DATE VALIDATION
    ============================================ */

    const validation = validateBookingDates(
        checkIn,
        checkOut
    );

    const nights = validation.valid
        ? calculateNights(checkIn, checkOut)
        : 0;

    /* ============================================
       PRICE ESTIMATE
    ============================================ */

    const estimate = useMemo(() => {
        return calculateBookingEstimate(
            Number(property.price),
            nights
        );
    }, [property.price, nights]);

    /* ============================================
       RESET FEEDBACK
    ============================================ */

    function clearFeedback() {
        setMessage("");
        setMessageType("");
        setConfirmedBooking(null);
    }

    function updateBookingParams(nextCheckIn, nextCheckOut, nextGuests) {
        const params = new URLSearchParams(location.search);

        if (nextCheckIn) {
            params.set("checkIn", nextCheckIn);
        } else {
            params.delete("checkIn");
        }

        if (nextCheckOut) {
            params.set("checkOut", nextCheckOut);
        } else {
            params.delete("checkOut");
        }

        params.set("guests", String(nextGuests));

        navigate(
            {
                pathname: location.pathname,
                search: `?${params.toString()}`
            },
            { replace: true }
        );
    }

    /* ============================================
       DATE HANDLERS
    ============================================ */

    function handleCheckInChange(event) {
        const value = event.target.value;

        setCheckIn(value);

        const nextCheckOut =
            checkOut && checkOut <= value
                ? ""
                : checkOut;

        if (nextCheckOut !== checkOut) {
            setCheckOut("");
        }

        updateBookingParams(value, nextCheckOut, guests);
        clearFeedback();
    }

    function handleCheckOutChange(event) {
        setCheckOut(event.target.value);
        updateBookingParams(checkIn, event.target.value, guests);
        clearFeedback();
    }

    function changeGuests(direction) {
        const nextGuests =
            Math.max(1, Math.min(maxGuests, guests + direction));

        setGuests(nextGuests);
        updateBookingParams(checkIn, checkOut, nextGuests);
        clearFeedback();
    }

    /* ============================================
       RESERVE PROPERTY
    ============================================ */

    async function handleReserve() {
        if (submitting || initializing) {
            return;
        }

        clearFeedback();

        if (property.demo) {
            setMessage(
                "This is a demonstration listing. Reservations are not available."
            );
            setMessageType("error");
            return;
        }

        if (!validation.valid) {
            setMessage(validation.message);
            setMessageType("error");
            return;
        }

        if (
            !Number.isInteger(guests) ||
            guests < 1 ||
            guests > maxGuests
        ) {
            setMessage("Invalid number of guests.");
            setMessageType("error");
            return;
        }

        if (!isAuthenticated) {
            navigate("/login", {
                state: {
                    from: location
                }
            });

            return;
        }

        const propertyId = Number(property.id);

        if (
            !Number.isSafeInteger(propertyId) ||
            propertyId < 1
        ) {
            setMessage("Invalid property information.");
            setMessageType("error");
            return;
        }

        setSubmitting(true);

        try {
            const booking = await createBooking({
                propertyId,
                checkIn,
                checkOut,
                guests
            });

            setConfirmedBooking(booking);

            setMessage(
                `Reservation created successfully! Booking #${booking.id}`
            );

            setMessageType("success");

        } catch (error) {
            setMessage(
                getBookingErrorMessage(error)
            );

            setMessageType("error");

        } finally {
            setSubmitting(false);
        }
    }

    /* ============================================
       PROPERTY RATING
    ============================================ */

    const rating = (
        typeof property.rating === "number" &&
        Number.isFinite(property.rating)
    )
        ? property.rating.toFixed(2)
        : "New listing";

    /* ============================================
       RENDER
    ============================================ */

    return (
        <aside className="booking-card">

            {/* PRICE HEADER */}

            <div className="booking-card-header">

                <div className="booking-price">
                    <strong>
                        {formatCurrency(property.price)}
                    </strong>

                    <span>/ night</span>
                </div>

                <div className="booking-rating">
                    ★ {rating}
                </div>

            </div>

            <p className="booking-description">
                Select your dates and guests to reserve
                this property.
            </p>

            {/* DATE SELECTION */}

            <div className="booking-date-grid">

                <label className="booking-input">
                    <span>
                        <CalendarDays size={15} />
                        CHECK-IN
                    </span>

                    <input
                        type="date"
                        value={checkIn}
                        min={today}
                        onChange={handleCheckInChange}
                        disabled={submitting}
                    />
                </label>

                <label className="booking-input">
                    <span>
                        <CalendarDays size={15} />
                        CHECK-OUT
                    </span>

                    <input
                        type="date"
                        value={checkOut}
                        min={checkIn || today}
                        onChange={handleCheckOutChange}
                        disabled={submitting}
                    />
                </label>

            </div>

            {/* GUEST SELECTION */}

            <div className="booking-guests">
                <span>
                    <Users size={17} />
                    GUESTS
                </span>

                <div className="booking-guest-stepper">
                    <button
                        type="button"
                        aria-label="Remove one guest"
                        disabled={submitting || guests <= 1}
                        onClick={() => changeGuests(-1)}
                    >
                        <Minus size={15} />
                    </button>

                    <strong aria-live="polite">
                        {guests} {guests === 1 ? "guest" : "guests"}
                    </strong>

                    <button
                        type="button"
                        aria-label="Add one guest"
                        disabled={
                            submitting ||
                            guests >= maxGuests
                        }
                        onClick={() => changeGuests(1)}
                    >
                        <Plus size={15} />
                    </button>
                </div>
            </div>

            {/* VALIDATION */}

            {checkIn && checkOut && !validation.valid && (
                <p
                    className="booking-validation"
                    role="alert"
                >
                    {validation.message}
                </p>
            )}

            {/* PRICE BREAKDOWN */}

            <div className="booking-breakdown">

                <div>
                    <span>Nights</span>
                    <strong>{nights}</strong>
                </div>

                <div>
                    <span>
                        {formatCurrency(property.price)}
                        {" × "}
                        {nights} nights
                    </span>

                    <span>
                        {formatCurrency(estimate.subtotal)}
                    </span>
                </div>

                <div>
                    <span>Service fee</span>

                    <span>
                        {formatCurrency(0)}
                    </span>
                </div>

                <div className="booking-total">
                    <strong>
                        Estimated total
                    </strong>

                    <strong>
                        {formatCurrency(estimate.subtotal)}
                    </strong>
                </div>

            </div>

            {/* RESERVATION BUTTON */}

            <button
                type="button"
                className="reserve-button"
                onClick={handleReserve}
                disabled={
                    submitting ||
                    initializing ||
                    Boolean(confirmedBooking) ||
                    Boolean(property.demo)
                }
            >
                {property.demo
                    ? "Demonstration listing"
                    : submitting
                    ? "Creating reservation..."
                    : confirmedBooking
                        ? "Reservation created"
                        : initializing
                            ? "Checking session..."
                            : isAuthenticated
                                ? "Reserve now"
                                : "Log in to reserve"}
            </button>

            {/* BOOKING FEEDBACK */}

            {message && (
                <p
                    className="booking-feedback"
                    role={
                        messageType === "error"
                            ? "alert"
                            : "status"
                    }
                >
                    <Info size={17} />
                    {message}
                </p>
            )}

            {/* CONFIRMED BOOKING DETAILS */}

            {confirmedBooking && (
                <div
                    className="booking-breakdown"
                    role="status"
                >
                    <div>
                        <strong>Booking ID</strong>
                        <span>#{confirmedBooking.id}</span>
                    </div>

                    <div>
                        <span>Status</span>
                        <strong>
                            {confirmedBooking.status}
                        </strong>
                    </div>

                    <div>
                        <span>Check-in</span>
                        <span>
                            {confirmedBooking.checkIn}
                        </span>
                    </div>

                    <div>
                        <span>Check-out</span>
                        <span>
                            {confirmedBooking.checkOut}
                        </span>
                    </div>

                    <div className="booking-total">
                        <strong>
                            Booking total
                        </strong>

                        <strong>
                            {formatCurrency(
                                confirmedBooking.totalAmount
                            )}
                        </strong>
                    </div>
                </div>
            )}

            {/* DISCLAIMER */}

            <div className="booking-disclaimer">
                <ShieldCheck size={18} />

                <p>
                    Reservations are stored securely.
                    Prices are calculated by the server.
                    No payment is collected at this stage.
                </p>
            </div>

        </aside>
    );
}

export default BookingCard;