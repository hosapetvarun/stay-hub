import { SearchX } from "lucide-react";

import PropertyCard from "./PropertyCard";

function PropertyGrid({
    properties,
    onClearFilters
}) {
    if (properties.length === 0) {
        return (
            <div className="empty-properties">

                <SearchX size={45} strokeWidth={1.5} />

                <h3>
                    No stays found
                </h3>

                <p>
                    We couldn't find any demonstration listings
                    matching your selected filters.
                </p>

                <button
                    type="button"
                    className="primary-button"
                    onClick={onClearFilters}
                >
                    Clear filters
                </button>

            </div>
        );
    }

    return (
        <div className="property-grid">

            {properties.map((property) => (
                <PropertyCard
                    key={property.id}
                    property={property}
                />
            ))}

        </div>
    );
}

export default PropertyGrid;