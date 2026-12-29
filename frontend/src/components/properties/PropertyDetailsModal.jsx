import { useEffect, useMemo, useRef, useState } from "react";
import {
    Link,
    useLocation,
    useNavigate,
    useParams,
    useSearchParams
} from "react-router";

import {
    fetchPropertyById,
    formatPropertyLocation
} from "../../services/propertyService";
import {
    createBooking,
    getBookingErrorMessage
} from "../../services/bookingService";
import { useAuth } from "../../context/AuthContext";
import {
    getPropertyImageUrl,
    handlePropertyImageError
} from "../../utils/propertyImages";
import {
    formatCurrency,
    getTodayString,
    calculateNights,
    validateBookingDates,
    calculateBookingEstimate
} from "../../utils/bookingUtils";
import "../../styles/properties.css";

function PropertyDetailsModal() {
    const { propertyId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { isAuthenticated, initializing } = useAuth();

    const backgroundLocation = location.state?.backgroundLocation;
    const initialProperty =
        location.state?.property &&
        String(location.state.property.id) === String(propertyId)
            ? location.state.property
            : null;

    const [property, setProperty] = useState(initialProperty);
    const [loading, setLoading] = useState(!initialProperty);
    const [error, setError] = useState("");

    const [checkIn, setCheckIn] = useState(
        searchParams.get("checkIn") || ""
    );
    const [checkOut, setCheckOut] = useState(
        searchParams.get("checkOut") || ""
    );
    const [guests, setGuests] = useState(() => {
        const requested = Number(searchParams.get("guests") || 1);
        return Number.isInteger(requested) && requested > 0
            ? requested
            : 1;
    });

    const [bookingMessage, setBookingMessage] = useState("");
    const [bookingMessageType, setBookingMessageType] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [confirmedBooking, setConfirmedBooking] = useState(null);

    const closeButtonRef = useRef(null);
    const modalRef = useRef(null);
    const previousFocusRef = useRef(null);

    const today = getTodayString();

    function handleClose() {
        if (backgroundLocation) {
            navigate(
                {
                    pathname: backgroundLocation.pathname,
                    search: backgroundLocation.search,
                    hash: backgroundLocation.hash
                },
                { replace: true }
            );
        } else {
            navigate("/", { replace: true });
        }
    }

    useEffect(() => {
        previousFocusRef.current = document.activeElement;
        document.body.style.overflow = "hidden";
        closeButtonRef.current?.focus();

        return () => {
            document.body.style.overflow = "";
            if (
                previousFocusRef.current &&
                typeof previousFocusRef.current.focus === "function"
            ) {
                previousFocusRef.current.focus();
            }
        };
    }, []);

    useEffect(() => {
        let cancelled = false;

        async function loadProperty() {
            if (!initialProperty) {
                setLoading(true);
            }
            setError("");

            try {
                const fullProperty = await fetchPropertyById(propertyId);
                if (!cancelled) {
                    setProperty(fullProperty);
                    setGuests((current) =>
                        Math.max(
                            1,
                            Math.min(
                                Math.max(1, Number(fullProperty.guests) || 1),
                                current
                            )
                        )
                    );
                }
            } catch (err) {
                if (!cancelled && !initialProperty) {
                    setError(
                        err?.response?.status === 404
                            ? "Property not found."
                            : "Unable to load property details."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadProperty();

        return () => {
            cancelled = true;
        };
    }, [propertyId]);

    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === "Escape") {
                handleClose();
                return;
            }

            if (event.key === "Tab" && modalRef.current) {
                const focusable = [
                    ...modalRef.current.querySelectorAll(
                        "button, input, select, textarea, a[href]"
                    )
                ].filter((element) => !element.disabled);

                if (focusable.length === 0) {
                    return;
                }

                const first = focusable[0];
                const last = focusable[focusable.length - 1];

                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        }

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [backgroundLocation]);

    const maxGuests = Math.max(1, Number(property?.guests) || 1);

    const validation = validateBookingDates(checkIn, checkOut);
    const nights = validation.valid
        ? calculateNights(checkIn, checkOut)
        : 0;

    const estimate = useMemo(() => {
        return calculateBookingEstimate(
            Number(property?.price) || 0,
            nights
        );
    }, [property?.price, nights]);

    async function handleBookingSubmit(event) {
        event.preventDefault();

        if (!property || submitting || initializing) {
            return;
        }

        setBookingMessage("");
        setBookingMessageType("");
        setConfirmedBooking(null);

        if (!validation.valid) {
            setBookingMessage(validation.message);
            setBookingMessageType("error");
            return;
        }

        if (
            !Number.isInteger(guests) ||
            guests < 1 ||
            guests > maxGuests
        ) {
            setBookingMessage("Invalid number of guests.");
            setBookingMessageType("error");
            return;
        }

        if (!isAuthenticated) {
            navigate("/login", {
                state: {
                    from: {
                        pathname: `/properties/${property.id}`,
                        search: location.search
                    }
                }
            });
            return;
        }

        const numericPropertyId = Number(property.id);

        if (
            !Number.isSafeInteger(numericPropertyId) ||
            numericPropertyId < 1
        ) {
            setBookingMessage("Invalid property information.");
            setBookingMessageType("error");
            return;
        }

        setSubmitting(true);

        try {
            const booking = await createBooking({
                propertyId: numericPropertyId,
                checkIn,
                checkOut,
                guests
            });

            setConfirmedBooking(booking);
            setBookingMessage(
                `Reservation created successfully! Booking #${booking.id}`
            );
            setBookingMessageType("success");
        } catch (err) {
            setBookingMessage(getBookingErrorMessage(err));
            setBookingMessageType("error");
        } finally {
            setSubmitting(false);
        }
    }

    const guestOptions = [];
    for (let i = 1; i <= maxGuests; i += 1) {
        guestOptions.push(i);
    }

    return (
        <div
            className="modal-overlay open"
            role="presentation"
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    handleClose();
                }
            }}
        >
            <div
                ref={modalRef}
                className="modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="property-modal-title"
            >
                <button
                    ref={closeButtonRef}
                    type="button"
                    className="close-modal"
                    aria-label="Close property details"
                    onClick={handleClose}
                >
                    ×
                </button>

                {loading && !property ? (
                    <div className="modal-state-panel">
                        <h2 id="property-modal-title">Loading stay...</h2>
                        <p>Getting the latest property details.</p>
                    </div>
                ) : error || !property ? (
                    <div className="modal-state-panel">
                        <h2 id="property-modal-title">Property unavailable</h2>
                        <p>{error || "Property not found."}</p>
                        <button
                            type="button"
                            className="reserve-button"
                            onClick={handleClose}
                        >
                            Back to stays
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="modal-photo">
                            <img
                                src={getPropertyImageUrl(property)}
                                alt={property.title}
                                referrerPolicy="no-referrer"
                                onError={(event) => {
                                    handlePropertyImageError(event, property);
                                }}
                            />
                        </div>

                        <div className="modal-content">
                            <span className="modal-location">
                                {property.location || formatPropertyLocation(property)}
                            </span>

                            <h2 id="property-modal-title">{property.title}</h2>

                            <p>{property.description}</p>

                            {Array.isArray(property.amenities) &&
                                property.amenities.length > 0 && (
                                    <div className="amenities">
                                        {property.amenities.map((amenity) => (
                                            <span key={amenity.id || amenity.name}>
                                                {amenity.name}
                                            </span>
                                        ))}
                                    </div>
                                )}

                            <form
                                className="booking-form"
                                onSubmit={handleBookingSubmit}
                                noValidate
                            >
                                <h3>
                                    {formatCurrency(property.price)} / night
                                </h3>

                                <div className="booking-fields">
                                    <label>
                                        Check in
                                        <input
                                            type="date"
                                            value={checkIn}
                                            min={today}
                                            disabled={submitting}
                                            onChange={(event) => {
                                                const next = event.target.value;
                                                setCheckIn(next);
                                                if (checkOut && checkOut <= next) {
                                                    setCheckOut("");
                                                }
                                                setBookingMessage("");
                                                setConfirmedBooking(null);
                                            }}
                                            required
                                        />
                                    </label>

                                    <label>
                                        Check out
                                        <input
                                            type="date"
                                            value={checkOut}
                                            min={checkIn || today}
                                            disabled={submitting}
                                            onChange={(event) => {
                                                setCheckOut(event.target.value);
                                                setBookingMessage("");
                                                setConfirmedBooking(null);
                                            }}
                                            required
                                        />
                                    </label>

                                    <label>
                                        Guests
                                        <select
                                            value={Math.min(guests, maxGuests)}
                                            disabled={submitting}
                                            onChange={(event) => {
                                                setGuests(Number(event.target.value));
                                                setBookingMessage("");
                                                setConfirmedBooking(null);
                                            }}
                                        >
                                            {guestOptions.map((count) => (
                                                <option key={count} value={count}>
                                                    {count}{" "}
                                                    {count === 1 ? "guest" : "guests"}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                </div>

                                <div className="booking-total">
                                    <span>
                                        {nights > 0
                                            ? `${formatCurrency(property.price)} × ${nights} ${
                                                  nights === 1 ? "night" : "nights"
                                              }`
                                            : "Select valid dates"}
                                    </span>

                                    <strong>
                                        {formatCurrency(estimate.total)}
                                    </strong>
                                </div>

                                <button
                                    type="submit"
                                    className="reserve-button"
                                    disabled={
                                        submitting ||
                                        initializing ||
                                        Boolean(confirmedBooking)
                                    }
                                >
                                    {submitting
                                        ? "Creating reservation..."
                                        : confirmedBooking
                                          ? "Reservation created"
                                          : initializing
                                            ? "Checking session..."
                                            : isAuthenticated
                                              ? "Request reservation"
                                              : "Log in to reserve"}
                                </button>

                                {bookingMessage && (
                                    <p
                                        className={`modal-booking-feedback ${bookingMessageType}`}
                                        role={
                                            bookingMessageType === "error"
                                                ? "alert"
                                                : "status"
                                        }
                                    >
                                        {bookingMessage}
                                    </p>
                                )}

                                {confirmedBooking && (
                                    <div className="modal-booking-confirmation" role="status">
                                        <span>
                                            Booking #{confirmedBooking.id} ·{" "}
                                            {confirmedBooking.status}
                                        </span>
                                        <strong>
                                            {formatCurrency(
                                                confirmedBooking.totalAmount
                                            )}
                                        </strong>
                                    </div>
                                )}

                                <p className="modal-security-note">
                                    Prices are calculated by the server. No payment is collected at this stage.
                                </p>
                            </form>

                            <Link
                                to={`/properties/${property.id}${location.search}`}
                                className="modal-full-page-link"
                            >
                                View full property page →
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default PropertyDetailsModal;
