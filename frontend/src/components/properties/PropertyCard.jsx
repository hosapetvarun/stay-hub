import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";

import {
    Heart,
    Star,
    MapPin,
    Users,
    ArrowUpRight
} from "lucide-react";

import {
    getPropertyImageUrl,
    handlePropertyImageError
} from "../../utils/propertyImages";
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

function PropertyCard({ property }) {
    const location = useLocation();
    const { isAuthenticated } = useAuth();
    const [wishlisted, setWishlisted] =
        useState(isWishlisted(property.id));

    useEffect(() => {
        const syncWishlist = () =>
            setWishlisted(isWishlisted(property.id));

        window.addEventListener(
            "stay-hub:wishlist",
            syncWishlist
        );

        return () =>
            window.removeEventListener(
                "stay-hub:wishlist",
                syncWishlist
            );
    }, [property.id]);

    const detailsUrl =
        `/properties/${property.id}${location.search}`;

    return (
        <article className="property-card">

            <div className="property-image-container">

                <Link
                    to={detailsUrl}
                    className="property-image-link"
                    aria-label={`View details for ${property.title}`}
                >
                    <img
                        src={getPropertyImageUrl(property)}
                        alt={`Illustrative accommodation view for ${property.title}`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={(event) => {
                            handlePropertyImageError(event, property);
                        }}
                        onLoad={(event) => {
                            event.currentTarget.classList.add("loaded");
                        }}
                    />
                </Link>

                {property.featured && (
                    <span className="property-badge">
                        {property.demo
                            ? "Demonstration treehouse"
                            : "Guest favourite · Demo"}
                    </span>
                )}

                <button
                    type="button"
                    className="property-wishlist"
                    aria-label={
                        wishlisted
                            ? `Remove ${property.title} from wishlist`
                            : `Add ${property.title} to wishlist`
                    }
                    aria-pressed={wishlisted}
                    title={
                        wishlisted
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                    }
                    onClick={async () => {
                        if (isAuthenticated) {
                            try {
                                const ids = wishlisted
                                    ? await removeServerWishlistProperty(
                                        property.id
                                    )
                                    : await saveServerWishlistProperty(
                                        property.id
                                    );
                                setWishlistIds(ids);
                            } catch (error) {
                                console.warn(
                                    "Wishlist update failed:",
                                    error
                                );
                            }
                        } else {
                            toggleWishlist(property.id);
                        }
                    }}
                >
                    <Heart
                        size={21}
                        fill={wishlisted ? "currentColor" : "none"}
                    />
                </button>

            </div>

            <div className="property-information">

                <div className="property-top-row">

                    <span className="property-location">
                        <MapPin size={14} />
                        {property.location}
                    </span>

                    {property.rating != null && (
                        <span className="property-rating">
                            <Star
                                size={15}
                                fill="currentColor"
                            />
                            {Number(property.rating).toFixed(2)}
                        </span>
                    )}

                </div>

                <Link
                    to={detailsUrl}
                    className="property-title-link"
                >
                    <h3>
                        {property.title}
                    </h3>
                </Link>

                <p className="property-description">
                    {property.description}
                </p>

                <div className="property-meta">

                    <span>
                        <Users size={15} />
                        {property.guests} guests
                    </span>

                    <span>
                        {property.bedrooms} bedrooms
                    </span>

                </div>

                <div className="property-card-footer">

                    <div className="property-price">

                        <strong>
                            {formatPrice(property.price)}
                        </strong>

                        <span>
                            / night
                        </span>

                    </div>

                    <Link
                        to={detailsUrl}
                        className="property-open"
                        aria-label={`View ${property.title}`}
                    >
                        <ArrowUpRight size={19} />
                    </Link>

                </div>

            </div>

        </article>
    );
}

export default PropertyCard;