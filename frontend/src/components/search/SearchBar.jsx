import { useEffect, useState } from "react";

import {
    MapPin,
    CalendarDays,
    Users,
    Search,
    Minus,
    Plus,
    X
} from "lucide-react";

import {
    calculateNights
} from "../../utils/bookingUtils";

function SearchBar({ initialValues, onSearch }) {
    const [destination, setDestination] = useState(
        initialValues.destination || ""
    );

    const [checkIn, setCheckIn] = useState(
        initialValues.checkIn || ""
    );

    const [checkOut, setCheckOut] = useState(
        initialValues.checkOut || ""
    );

    const [guests, setGuests] = useState(
        initialValues.guests || 1
    );

    const [error, setError] = useState("");
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        setDestination(initialValues.destination || "");
        setCheckIn(initialValues.checkIn || "");
        setCheckOut(initialValues.checkOut || "");
        setGuests(initialValues.guests || 1);
    }, [
        initialValues.destination,
        initialValues.checkIn,
        initialValues.checkOut,
        initialValues.guests
    ]);

    const today = new Date();

    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    function handleSubmit(event) {
        event.preventDefault();

        setError("");

        if ((checkIn && !checkOut) || (!checkIn && checkOut)) {
            setError("Please select both check-in and check-out dates.");
            return;
        }

        if (checkIn && checkIn < todayString) {
            setError("Check-in cannot be in the past.");
            return;
        }

        if (checkIn && checkOut <= checkIn) {
            setError("Check-out must be after check-in.");
            return;
        }

        const guestCount = Number(guests);

        if (
            !Number.isInteger(guestCount) ||
            guestCount < 1 ||
            guestCount > 16
        ) {
            setError("Please select between 1 and 16 guests.");
            return;
        }

        setSearching(true);

        onSearch({
            destination: destination.trim(),
            checkIn,
            checkOut,
            guests: guestCount
        });

        window.setTimeout(() => {
            setSearching(false);
        }, 350);
    }

    function clearDates() {
        setCheckIn("");
        setCheckOut("");
        setError("");

        onSearch({
            destination: destination.trim(),
            checkIn: "",
            checkOut: "",
            guests
        });
    }

    function changeGuests(direction) {
        setGuests((current) =>
            Math.max(
                1,
                Math.min(16, current + direction)
            )
        );
        setError("");
    }

    const nights =
        checkIn && checkOut
            ? calculateNights(checkIn, checkOut)
            : 0;

    return (
        <div className="search-wrapper">

            <form
                className="stay-search-bar"
                onSubmit={handleSubmit}
                noValidate
            >

                <div className="search-field destination-field">

                    <MapPin size={21} />

                    <label>
                        <span>Where</span>

                        <input
                            type="text"
                            placeholder="Search destinations"
                            value={destination}
                            onChange={(event) =>
                                setDestination(event.target.value)
                            }
                            maxLength={120}
                        />
                    </label>

                </div>

                <div className="search-field">

                    <CalendarDays size={20} />

                    <label>
                        <span>Check-in</span>

                        <input
                            type="date"
                            value={checkIn}
                            min={todayString}
                            onChange={(event) => {
                                setCheckIn(event.target.value);
                                setError("");

                                if (
                                    checkOut && event.target.value >= checkOut
                                ) {
                                    setCheckOut("");
                                }
                            }}
                        />
                    </label>

                </div>

                <div className="search-field">

                    <CalendarDays size={20} />

                    <label>
                        <span>Check-out</span>

                        <input
                            type="date"
                            value={checkOut}
                            min={checkIn || todayString}
                            onChange={(event) => {
                                setCheckOut(event.target.value)
                            }}
                        />
                    </label>

                </div>

                <div className="search-field guest-field">

                    <Users size={20} />

                    <div className="guest-stepper" role="group" aria-label="Guest count">
                        <span className="guest-stepper-label">Who</span>

                        <div className="guest-stepper-controls">
                            <button
                                type="button"
                                className="guest-stepper-button"
                                aria-label="Remove one guest"
                                disabled={guests <= 1}
                                onClick={() => changeGuests(-1)}
                            >
                                <Minus size={15} />
                            </button>

                            <strong aria-live="polite">
                                {guests} {guests === 1 ? "guest" : "guests"}
                            </strong>

                            <button
                                type="button"
                                className="guest-stepper-button"
                                aria-label="Add one guest"
                                disabled={guests >= 16}
                                onClick={() => changeGuests(1)}
                            >
                                <Plus size={15} />
                            </button>
                        </div>
                    </div>

                </div>

                <button
                    type="submit"
                    className="search-submit"
                    disabled={searching}
                >
                    <Search size={20} />
                    <span>{searching ? "Searching" : "Search"}</span>
                </button>

            </form>

            <div className="search-helper-row">
                {nights > 0 && (
                    <p className="search-nights" role="status">
                        {nights} {nights === 1 ? "night" : "nights"} selected
                    </p>
                )}

                {(checkIn || checkOut) && (
                    <button
                        type="button"
                        className="clear-dates-button"
                        onClick={clearDates}
                    >
                        <X size={14} />
                        Clear dates
                    </button>
                )}
            </div>

            {error && (
                <p className="search-error" role="alert">
                    {error}
                </p>
            )}

        </div>
    );
}

export default SearchBar;