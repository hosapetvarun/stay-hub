const fallbackImages = {
    beach: [
        "/property-fallbacks/beach-villa.jpg",
        "/property-fallbacks/tropical-villa.jpg"
    ],
    mountain: [
        "/property-fallbacks/forest-cabin.jpg",
        "/property-fallbacks/mountain-retreat.jpg",
        "/property-fallbacks/mountain-cabin.jpg"
    ],
    apartment: [
        "/property-fallbacks/modern-apartment.jpg",
        "/property-fallbacks/urban-apartment.jpg"
    ],
    countryside: [
        "/property-fallbacks/countryside-home.jpg",
        "/property-fallbacks/lake-villa.jpg"
    ],
    lake: [
        "/property-fallbacks/lake-villa.jpg",
        "/property-fallbacks/lake-retreat.jpg"
    ],
    resort: [
        "/property-fallbacks/tropical-villa.jpg",
        "/property-fallbacks/modern-apartment.jpg"
    ]
};

function getPropertyText(property) {
    return [
        property?.category,
        property?.type,
        property?.property_type,
        property?.title,
        property?.location,
        property?.city,
        property?.description
    ].filter(Boolean).join(" ").toLowerCase();
}

function getFallbackGroup(property) {
    const text = getPropertyText(property);

    if (
        text.includes("treehouse") ||
        text.includes("tree house") ||
        text.includes("canopy")
    ) {
        return "mountain";
    }

    if (
        text.includes("beach") ||
        text.includes("coast") ||
        text.includes("goa") ||
        text.includes("sea")
    ) {
        return "beach";
    }

    if (
        text.includes("lake") ||
        text.includes("river") ||
        text.includes("udaipur") ||
        text.includes("waterfront")
    ) {
        return "lake";
    }

    if (
        text.includes("mountain") ||
        text.includes("hill") ||
        text.includes("cabin") ||
        text.includes("cottage") ||
        text.includes("manali") ||
        text.includes("shimla") ||
        text.includes("coorg")
    ) {
        return "mountain";
    }

    if (
        text.includes("apartment") ||
        text.includes("city") ||
        text.includes("urban") ||
        text.includes("skyline")
    ) {
        return "apartment";
    }

    if (
        text.includes("resort") ||
        text.includes("luxury") ||
        text.includes("spa")
    ) {
        return "resort";
    }

    return "countryside";
}

export function getPropertyFallback(property) {
    const group = getFallbackGroup(property);
    const images = fallbackImages[group];
    const numericId = Number(property?.id) || 0;

    return images[numericId % images.length];
}

export function getPropertyImageUrl(property) {
    const original = typeof property?.image === "string"
        ? property.image.trim()
        : "";

    return original || getPropertyFallback(property);
}

export function getPropertyGalleryImages(property) {
    const original = typeof property?.image === "string"
        ? property.image.trim()
        : "";
    const fallback = getPropertyFallback(property);

    return [
        original || fallback,
        fallback,
        ...fallbackImages[getFallbackGroup(property)]
    ].filter((image, index, all) =>
        typeof image === "string" &&
        image.length > 0 &&
        all.indexOf(image) === index
    ).slice(0, 5);
}

export function handlePropertyImageError(event, property) {
    const image = event.currentTarget;

    if (!image?.dataset) {
        return;
    }

    if (image.dataset.fallbackApplied === "true") {
        image.style.display = "none";
        return;
    }

    const fallback = getPropertyFallback(property);
    const currentSource = image.currentSrc || image.src;

    if (!fallback || currentSource.endsWith(fallback)) {
        image.dataset.fallbackApplied = "true";
        image.style.display = "none";
        return;
    }

    image.dataset.fallbackApplied = "true";
    image.src = fallback;
}
