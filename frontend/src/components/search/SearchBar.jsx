import { useEffect, useState } from "react";
import { X } from "lucide-react";

import {
    calculateNights,
    getTodayString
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
        initialValues.guests || 2
    );

    const [error, setError] = useState("");
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        setDestination(initialValues.destination || "");
        setCheckIn(initialValues.checkIn || "");
        setCheckOut(initialValues.checkOut || "");
        setGuests(initialValues.guests || 2);
    }, [
        initialValues.destination,
        initialValues.checkIn,
        initialValues.checkOut,
        initialValues.guests
    ]);

    const todayString = getTodayString();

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

        const parsed = Math.max(
            1,
            Math.min(16, Number(guests) || 1)
        );
        setGuests(parsed);
        setSearching(true);

        onSearch({
            destination: destination.trim(),
            checkIn,
            checkOut,
            guests: parsed
        });

        window.setTimeout(() => {
            setSearching(false);
        }, 300);
    }

    function clearDates() {
        setCheckIn("");
        setCheckOut("");
        setError("");

        onSearch({
            destination: destination.trim(),
            checkIn: "",
            checkOut: "",
            guests: Math.max(1, Math.min(16, Number(guests) || 1))
        });
    }

    const nights =
        checkIn && checkOut
            ? calculateNights(checkIn, checkOut)
            : 0;

    return (
        <div className="search-wrapper">
            <form
                className="search-bar"
                onSubmit={handleSubmit}
                noValidate
            >
                <div className="search-field">
                    <label htmlFor="search-destination">Where</label>
                    <input
                        id="search-destination"
                        type="text"
                        placeholder="Search destinations"
                        value={destination}
                        onChange={(event) =>
                            setDestination(event.target.value)
                        }
                        maxLength={120}
                    />
                </div>

                <div className="search-field">
                    <label htmlFor="search-checkin">Check in</label>
                    <input
                        id="search-checkin"
                        type="date"
                        value={checkIn}
                        min={todayString}
                        onChange={(event) => {
                            const next = event.target.value;
                            setCheckIn(next);
                            setError("");

                            if (checkOut && next >= checkOut) {
                                setCheckOut("");
                            }
                        }}
                    />
                </div>

                <div className="search-field">
                    <label htmlFor="search-checkout">Check out</label>
                    <input
                        id="search-checkout"
                        type="date"
                        value={checkOut}
                        min={checkIn || todayString}
                        onChange={(event) => {
                            setCheckOut(event.target.value);
                            setError("");
                        }}
                    />
                </div>

                <div className="search-field">
                    <label htmlFor="search-guests">Guests</label>
                    <input
                        id="search-guests"
                        type="number"
                        min="1"
                        max="16"
                        value={guests}
                        onChange={(event) => {
                            setGuests(event.target.value);
                            setError("");
                        }}
                    />
                </div>

                <button
                    className="search-button"
                    type="submit"
                    disabled={searching}
                >
                    {searching ? "Searching..." : "Search"}
                </button>
            </form>

            {(nights > 0 || checkIn || checkOut) && (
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
                            <X size={13} />
                            Clear dates
                        </button>
                    )}
                </div>
            )}

            {error && (
                <p className="search-error" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

export default SearchBar;
