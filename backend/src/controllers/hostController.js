
import {
    activateHostAccount,
    getHostProperties,
    getHostProperty,
    createHostProperty,
    updateHostProperty,
    setHostPropertyStatus,
    getHostBookings,
    setHostBookingStatus,
    getHostEarnings
} from "../models/hostModel.js";

function parsePositiveId(value) {
    const text = String(value ?? "");

    if (!/^[1-9]\d*$/.test(text)) {
        return null;
    }

    const id = Number(text);

    return Number.isSafeInteger(id) ? id : null;
}

function cleanText(value, maxLength) {
    if (typeof value !== "string") {
        return "";
    }

    return value.trim().slice(0, maxLength);
}

function normalizePropertyInput(body) {
    const amenities = Array.isArray(body?.amenities)
        ? body.amenities
            .map((item) => cleanText(item, 120))
            .filter(Boolean)
            .slice(0, 30)
        : [];

    const images = Array.isArray(body?.images)
        ? body.images
            .filter((item) =>
                typeof item === "string" &&
                /^https?:\/\//i.test(item)
            )
            .slice(0, 10)
        : [];

    return {
        title: cleanText(body?.title, 200),

        description: cleanText(body?.description, 5000),

        location: cleanText(body?.location, 255),

        city: cleanText(body?.city, 120),

        country: cleanText(body?.country || "India", 120),

        category: cleanText(body?.category, 100),

        property_type: cleanText(
            body?.propertyType ?? body?.property_type,
            100
        ),

        nightly_price: Number(
            body?.nightlyPrice ?? body?.nightly_price
        ),

        max_guests: Number(
            body?.guests ?? body?.max_guests
        ),

        bedrooms: Number(body?.bedrooms),

        beds: Number(
            body?.beds ?? body?.bedrooms
        ),

        bathrooms: Number(body?.bathrooms),

        check_in_time:
            typeof body?.checkInTime === "string"
                ? body.checkInTime
                : "14:00:00",

        check_out_time:
            typeof body?.checkOutTime === "string"
                ? body.checkOutTime
                : "11:00:00",

        house_rules: cleanText(
            body?.houseRules ?? body?.house_rules,
            5000
        ),

        amenities,

        images
    };
}

function validateProperty(property) {
    if (
        property.title.length < 3 ||
        property.description.length < 10 ||
        property.location.length < 2 ||
        property.city.length < 2 ||
        property.category.length < 2 ||
        property.property_type.length < 2
    ) {
        return "Title, description, location, city, category, and property type are required";
    }

    if (
        !Number.isFinite(property.nightly_price) ||
        property.nightly_price < 0 ||
        !Number.isInteger(property.max_guests) ||
        property.max_guests < 1 ||
        !Number.isInteger(property.bedrooms) ||
        property.bedrooms < 0 ||
        !Number.isInteger(property.beds) ||
        property.beds < 0 ||
        !Number.isInteger(property.bathrooms) ||
        property.bathrooms < 0
    ) {
        return "A valid nightly price, guest capacity, bedroom, bed, and bathroom count is required";
    }

    return "";
}

// Activate host account
export async function activateHost(req, res, next) {
    try {
        const user = await activateHostAccount(req.user.id);

        req.user.role = "host";

        return res.status(200).json({
            success: true,
            message: "Host account activated",
            data: { user }
        });
    } catch (error) {
        next(error);
    }
}

// Get all properties belonging to the logged-in host
export async function listHostProperties(req, res, next) {
    try {
        const properties = await getHostProperties(req.user.id);

        return res.status(200).json({
            success: true,
            data: { properties }
        });
    } catch (error) {
        next(error);
    }
}

// Create a new property draft
export async function createProperty(req, res, next) {
    try {
        const property = normalizePropertyInput(req.body);

        const validation = validateProperty(property);

        if (validation) {
            return res.status(400).json({
                success: false,
                message: validation
            });
        }

        const created = await createHostProperty(
            req.user.id,
            property
        );

        return res.status(201).json({
            success: true,
            message: "Draft listing created",
            data: { property: created }
        });
    } catch (error) {
        next(error);
    }
}

// Update an existing property
export async function updateProperty(req, res, next) {
    try {
        const propertyId = parsePositiveId(
            req.params.propertyId
        );

        if (!propertyId) {
            return res.status(400).json({
                success: false,
                message: "A valid property ID is required"
            });
        }

        const property = normalizePropertyInput(req.body);

        const validation = validateProperty(property);

        if (validation) {
            return res.status(400).json({
                success: false,
                message: validation
            });
        }

        const updated = await updateHostProperty(
            req.user.id,
            propertyId,
            property
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Property not found or not owned by this host"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Draft listing updated",
            data: { property: updated }
        });
    } catch (error) {
        next(error);
    }
}

// Publish a property
export async function publishProperty(req, res, next) {
    try {
        const propertyId = parsePositiveId(
            req.params.propertyId
        );

        if (!propertyId) {
            return res.status(400).json({
                success: false,
                message: "A valid property ID is required"
            });
        }

        const property = await getHostProperty(
            req.user.id,
            propertyId
        );

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found or not owned by this host"
            });
        }

        if (
            !property.title ||
            !property.description ||
            !property.location ||
            !property.city ||
            !property.category ||
            !property.property_type ||
            !Array.isArray(property.images) ||
            property.images.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Complete the listing and add at least one image before publishing"
            });
        }

        const success = await setHostPropertyStatus(
            req.user.id,
            propertyId,
            "published"
        );

        if (!success) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Listing published"
        });
    } catch (error) {
        next(error);
    }
}

// Unpublish a property
export async function unpublishProperty(req, res, next) {
    try {
        const propertyId = parsePositiveId(
            req.params.propertyId
        );

        if (!propertyId) {
            return res.status(400).json({
                success: false,
                message: "A valid property ID is required"
            });
        }

        const success = await setHostPropertyStatus(
            req.user.id,
            propertyId,
            "draft"
        );

        if (!success) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Listing unpublished"
        });
    } catch (error) {
        next(error);
    }
}

export async function listHostBookings(req, res, next) {
    try {
        const propertyId = parsePositiveId(req.query.propertyId);
        const status = ["pending", "confirmed", "rejected", "cancelled", "completed", "expired"]
            .includes(req.query.status)
            ? req.query.status
            : "";

        const bookings = await getHostBookings(req.user.id, {
            propertyId,
            status
        });

        return res.status(200).json({
            success: true,
            data: { bookings }
        });
    } catch (error) {
        next(error);
    }
}

export async function updateHostBookingStatus(req, res, next) {
    try {
        const bookingId = parsePositiveId(req.params.bookingId);
        const nextStatus = cleanText(req.body?.status, 20).toLowerCase();

        if (!bookingId) {
            return res.status(400).json({ success: false, message: "A valid booking ID is required" });
        }
        if (!["confirmed", "rejected", "cancelled", "completed"].includes(nextStatus)) {
            return res.status(400).json({ success: false, message: "Invalid booking status" });
        }

        const result = await setHostBookingStatus(req.user.id, bookingId, nextStatus);

        if (result.error === "not_found") {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }
        if (result.error === "forbidden") {
            return res.status(403).json({ success: false, message: "You do not own this booking" });
        }
        if (result.error === "invalid_transition") {
            return res.status(409).json({
                success: false,
                message: `Booking status cannot change from ${result.currentStatus} to ${nextStatus}`
            });
        }
        if (result.error === "check_in_started") {
            return res.status(409).json({
                success: false,
                message: "This booking can no longer be changed after check-in has started"
            });
        }
        if (result.error === "stay_not_finished") {
            return res.status(409).json({
                success: false,
                message: "A confirmed stay cannot be completed before checkout"
            });
        }
        if (result.error === "double_booking") {
            return res.status(409).json({
                success: false,
                message: "This property is already confirmed for overlapping dates"
            });
        }

        return res.status(200).json({
            success: true,
            message: `Booking ${nextStatus}`,
            data: { booking: { id: bookingId, status: nextStatus } }
        });
    } catch (error) {
        next(error);
    }
}

export async function getHostBookingEarnings(req, res, next) {
    try {
        const earnings = await getHostEarnings(req.user.id);
        return res.status(200).json({
            success: true,
            data: { earnings }
        });
    } catch (error) {
        next(error);
    }
}
