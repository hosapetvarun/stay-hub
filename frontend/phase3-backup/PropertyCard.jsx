import { Link } from "react-router";

import {
    Heart,
    Star,
    MapPin,
    Users,
    ArrowUpRight
} from "lucide-react";

const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(price);
};

function PropertyCard({ property }) {
    return (
        <article className="property-card">

            <div className="property-image-container">

                <Link
                    to="/preview/property-details"
                    className="property-image-link"
                    aria-label={`View details for ${property.title}`}
                >
                    <img
                        src={property.image}
                        alt={`Illustrative accommodation photograph for ${property.title}`}
                        loading="lazy"
                        onError={(event) => {
                            event.currentTarget.style.opacity = "0";
                        }}
                    />
                </Link>

                {property.featured && (
                    <span className="property-badge">
                        Guest favourite
                    </span>
                )}

                <Link
                    to="/preview/wishlist"
                    className="property-wishlist"
                    aria-label={`Wishlist feature for ${property.title}`}
                    title="Wishlist coming in Phase 8"
                >
                    <Heart size={21} />
                </Link>

            </div>

            <div className="property-information">

                <div className="property-top-row">

                    <span className="property-location">
                        <MapPin size={14} />
                        {property.location}
                    </span>

                    <span className="property-rating">
                        <Star size={15} fill="currentColor" />
                        {property.rating.toFixed(2)}
                    </span>

                </div>

                <Link
                    to="/preview/property-details"
                    className="property-title-link"
                >
                    <h3>{property.title}</h3>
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

                        <span>/ night</span>

                    </div>

                    <Link
                        to="/preview/property-details"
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