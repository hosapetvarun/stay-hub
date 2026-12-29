import api from "./api";

export function formatPropertyLocation(property) {
    const rawParts = [
        property?.location,
        property?.city,
        property?.country
    ]
        .filter((value) => typeof value === "string" && value.trim())
        .flatMap((value) => value.split(","))
        .map((part) => part.trim())
        .filter(Boolean);

    const country =
        typeof property?.country === "string"
            ? property.country.trim()
            : "";

    const seen = new Set();
    const unique = [];

    for (const part of rawParts) {
        const key = part.toLowerCase();
        if (seen.has(key)) {
            continue;
        }
        seen.add(key);

        if (country && key === country.toLowerCase()) {
            unique.push(country);
        } else {
            unique.push(part);
        }
    }

    return unique.join(", ");
}

const PROPERTY_TYPE_LABELS = {
    apartment: "Apartment",
    apartments: "Apartment",
    villa: "Villa",
    villas: "Villa",
    cottage: "Cottage",
    cottages: "Cottage",
    cabin: "Cabin",
    cabins: "Cabin",
    resort: "Resort",
    resorts: "Resort",
    homestay: "Homestay",
    homestays: "Homestay",
    treehouse: "Treehouse",
    treehouses: "Treehouse",
    house: "House",
    houses: "House"
};

export function formatPropertyType(value) {
    if (typeof value !== "string") {
        return "";
    }

    const trimmed = value.trim();
    if (!trimmed) {
        return "";
    }

    const mapped = PROPERTY_TYPE_LABELS[trimmed.toLowerCase()];
    if (mapped) {
        return mapped;
    }

    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function normalizeProperty(property, usedCoverUrls = null) {
    const images = Array.isArray(property.images)
        ? property.images
            .map((image) =>
                typeof image?.image_url === "string"
                    ? { ...image, image_url: image.image_url.trim() }
                    : null
            )
            .filter((image) => Boolean(image?.image_url))
        : [];

    const primaryImage =
        images.find((image) => Boolean(image?.is_cover)) ||
        images[0] ||
        null;

    let selectedImage = primaryImage;
    if (
        usedCoverUrls &&
        primaryImage &&
        usedCoverUrls.has(primaryImage.image_url)
    ) {
        const alternate = images.find(
            (image) => !usedCoverUrls.has(image.image_url)
        );
        if (alternate) {
            selectedImage = alternate;
        }
    }

    if (usedCoverUrls && selectedImage?.image_url) {
        usedCoverUrls.add(selectedImage.image_url);
    }

    return {
        ...property,

        location: formatPropertyLocation(property),

        type: formatPropertyType(property.property_type),

        price: Number(property.nightly_price),

        guests: Number(property.max_guests),

        image: selectedImage?.image_url || "",

        featured: Boolean(property.featured),

        rating:
            typeof property.rating === "number"
                ? property.rating
                : null,

        reviews:
            Number(property.reviews) || 0,

        amenities: property.amenities || []
    };
}

export async function fetchProperties() {
    const response = await api.get("/properties");

    if (
        response.data?.success !== true ||
        !Array.isArray(response.data.data)
    ) {
        throw new Error("Invalid property API response");
    }

    const usedCoverUrls = new Set();
    return response.data.data.map((property) =>
        normalizeProperty(property, usedCoverUrls)
    );
}

export async function fetchPropertyById(id) {
    const response = await api.get(
        `/properties/${encodeURIComponent(id)}`
    );

    if (
        response.data?.success !== true ||
        !response.data.data
    ) {
        throw new Error("Invalid property API response");
    }

    return normalizeProperty(response.data.data);
}