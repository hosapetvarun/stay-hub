import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import {
    getPropertyImageUrl,
    handlePropertyImageError
} from "../../utils/propertyImages";
import { formatPropertyLocation } from "../../services/propertyService";
import {
    isWishlisted,
    toggleWishlist
} from "../../utils/wishlist";
import { useAuth } from "../../context/AuthContext";
import {
    saveServerWishlistProperty,
    removeServerWishlistProperty,
    setWishlistIds
} from "../../services/wishlistService";

const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(price);
};

function PropertyCard({ property, onToast }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const [wishlisted, setWishlisted] = useState(
        isWishlisted(property.id)
    );

    useEffect(() => {
        const syncWishlist = () =>
            setWishlisted(isWishlisted(property.id));

        window.addEventListener("stay-hub:wishlist", syncWishlist);
        return () =>
            window.removeEventListener("stay-hub:wishlist", syncWishlist);
    }, [property.id]);

    function handleOpenProperty() {
        navigate(`/properties/${property.id}${location.search}`, {
            state: {
                backgroundLocation: location,
                property
            }
        });
    }

    async function handleToggleFavorite(event) {
        event.stopPropagation();

        const nextSaved = !wishlisted;

        if (isAuthenticated) {
            try {
                const ids = wishlisted
                    ? await removeServerWishlistProperty(property.id)
                    : await saveServerWishlistProperty(property.id);
                setWishlistIds(ids);
                onToast?.(
                    nextSaved
                        ? "Added to saved stays"
                        : "Removed from saved stays"
                );
            } catch (error) {
                console.warn("Wishlist update failed:", error);
                onToast?.("Unable to update saved stays");
            }
        } else {
            toggleWishlist(property.id);
            onToast?.(
                nextSaved
                    ? "Added to saved stays"
                    : "Removed from saved stays"
            );
        }
    }

    const displayLocation =
        property.location || formatPropertyLocation(property);
    const bedrooms = Number(property.bedrooms) || 0;
    const guests = Number(property.guests) || 0;
    const stayLabel = property.type || "Entire place";

    return (
        <article className="property-card">
            <div
                className="property-image"
                role="button"
                tabIndex={0}
                aria-label={`View ${property.title}`}
                onClick={handleOpenProperty}
                onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        handleOpenProperty();
                    }
                }}
            >
                <img
                    src={getPropertyImageUrl(property)}
                    alt={property.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(event) => {
                        handlePropertyImageError(event, property);
                    }}
                />

                {property.featured && (
                    <span className="property-badge">
                        Guest favorite
                    </span>
                )}

                <button
                    type="button"
                    className={`favorite-button ${wishlisted ? "saved" : ""}`}
                    aria-label={
                        wishlisted
                            ? `Remove ${property.title} from favorites`
                            : `Add ${property.title} to favorites`
                    }
                    aria-pressed={wishlisted}
                    title={wishlisted ? "Remove from saved" : "Save stay"}
                    onClick={handleToggleFavorite}
                >
                    {wishlisted ? "♥" : "♡"}
                </button>
            </div>

            <div className="property-info">
                <div className="property-heading">
                    <h3>{property.title}</h3>

                    {property.rating != null && (
                        <div className="rating">
                            <span>★</span> {Number(property.rating).toFixed(2)}
                        </div>
                    )}
                </div>

                <p className="location-text">
                    {displayLocation}
                </p>

                <div className="property-details">
                    {guests} {guests === 1 ? "guest" : "guests"} · {bedrooms}{" "}
                    {bedrooms === 1 ? "bedroom" : "bedrooms"} · {stayLabel}
                </div>

                <div className="property-bottom">
                    <div className="price">
                        {formatPrice(property.price)}{" "}
                        <small>/ night</small>
                    </div>

                    <button
                        type="button"
                        className="view-button"
                        onClick={handleOpenProperty}
                    >
                        View stay →
                    </button>
                </div>
            </div>
        </article>
    );
}

export default PropertyCard;
