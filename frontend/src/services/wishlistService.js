import api from "./api";
import {
    getWishlistIds,
    toggleWishlist as toggleLocalWishlist
} from "../utils/wishlist";

async function getCsrfToken() {
    const response = await api.get("/session/csrf");
    const token = response.data?.data?.csrfToken;

    if (!token) {
        throw new Error("Unable to retrieve CSRF token");
    }

    return token;
}

export async function fetchServerWishlist() {
    const response = await api.get("/wishlists");

    if (response.data?.success !== true) {
        throw new Error("Unable to retrieve wishlist");
    }

    return response.data.data.propertyIds.map(String);
}

export async function mergeWishlistWithAccount() {
    const localIds = getWishlistIds();
    const csrfToken = await getCsrfToken();

    const response = await api.post(
        "/wishlists/merge",
        { propertyIds: localIds },
        { headers: { "X-CSRF-Token": csrfToken } }
    );

    if (response.data?.success !== true) {
        throw new Error("Unable to merge wishlist");
    }

    return response.data.data.propertyIds.map(String);
}

export async function saveServerWishlistProperty(propertyId) {
    const csrfToken = await getCsrfToken();
    const response = await api.post(
        "/wishlists",
        { propertyId: Number(propertyId) },
        { headers: { "X-CSRF-Token": csrfToken } }
    );

    if (response.data?.success !== true) {
        throw new Error("Unable to save wishlist");
    }

    return response.data.data.propertyIds.map(String);
}

export async function removeServerWishlistProperty(propertyId) {
    const csrfToken = await getCsrfToken();
    const response = await api.delete(
        `/wishlists/${encodeURIComponent(propertyId)}`,
        { headers: { "X-CSRF-Token": csrfToken } }
    );

    if (response.data?.success !== true) {
        throw new Error("Unable to remove wishlist");
    }

    return response.data.data.propertyIds.map(String);
}

export function setWishlistIds(ids) {
    window.localStorage.setItem(
        "stay-hub-wishlist",
        JSON.stringify([...new Set(ids.map(String))])
    );
    window.dispatchEvent(
        new CustomEvent("stay-hub:wishlist")
    );
}
