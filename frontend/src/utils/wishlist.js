const STORAGE_KEY = "stay-hub-wishlist";

export function getWishlistIds() {
    try {
        const value = JSON.parse(
            window.localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(value)
            ? value.map(String)
            : [];
    } catch {
        return [];
    }
}

export function isWishlisted(propertyId) {
    return getWishlistIds().includes(String(propertyId));
}

export function toggleWishlist(propertyId) {
    const id = String(propertyId);
    const current = getWishlistIds();
    const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];

    window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(next)
    );

    window.dispatchEvent(
        new CustomEvent("stay-hub:wishlist")
    );

    return next;
}
