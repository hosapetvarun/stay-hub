export const SERVICE_FEE_RATE = 0;

export function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
}

export function getTodayString() {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        today.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function formatDateOnly(value) {
    if (typeof value !== "string") {
        return "Not available";
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (!match) {
        return "Not available";
    }

    const [, year, month, day] = match;
    const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    if (
        Number.isNaN(date.getTime()) ||
        date.getFullYear() !== Number(year) ||
        date.getMonth() !== Number(month) - 1 ||
        date.getDate() !== Number(day)
    ) {
        return "Invalid date";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function parseCalendarDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return null;
    }

    const [year, month, day] = value
        .split("-")
        .map(Number);

    if (
        year < 1000 ||
        month < 1 ||
        month > 12 ||
        day < 1 ||
        day > 31
    ) {
        return null;
    }

    const timestamp = Date.UTC(
        year,
        month - 1,
        day
    );

    const date = new Date(timestamp);

    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
    ) {
        return null;
    }

    return timestamp;
}

export function calculateNights(
    checkIn,
    checkOut
) {
    const start = parseCalendarDate(checkIn);
    const end = parseCalendarDate(checkOut);

    if (start === null || end === null) {
        return 0;
    }

    const difference =
        (end - start) / 86400000;

    if (
        !Number.isInteger(difference) ||
        difference <= 0
    ) {
        return 0;
    }

    return difference;
}

export function validateBookingDates(
    checkIn,
    checkOut
) {
    if (!checkIn || !checkOut) {
        return {
            valid: false,
            message: "Please select both dates."
        };
    }

    const start = parseCalendarDate(checkIn);
    const end = parseCalendarDate(checkOut);

    if (start === null || end === null) {
        return {
            valid: false,
            message: "Please select valid calendar dates."
        };
    }

    if (checkIn < getTodayString()) {
        return {
            valid: false,
            message: "Check-in cannot be in the past."
        };
    }

    if (end <= start) {
        return {
            valid: false,
            message: "Check-out must be after check-in."
        };
    }

    return {
        valid: true,
        message: ""
    };
}

export function calculateBookingEstimate(
    nightlyPrice,
    nights
) {
    if (
        !Number.isFinite(nightlyPrice) ||
        nightlyPrice < 0 ||
        !Number.isInteger(nights) ||
        nights < 1
    ) {
        return {
            subtotal: 0,
            serviceFee: 0,
            total: 0
        };
    }

    const subtotal = nightlyPrice * nights;

    const serviceFee = Math.round(
        subtotal * SERVICE_FEE_RATE
    );

    return {
        subtotal,
        serviceFee,
        total: subtotal + serviceFee
    };
}