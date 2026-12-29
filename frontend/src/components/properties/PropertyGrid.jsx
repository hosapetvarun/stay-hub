import PropertyCard from "./PropertyCard";

function PropertyGrid({
    properties,
    onClearFilters,
    onToast
}) {
    if (properties.length === 0) {
        return (
            <div className="empty-state">
                <h3>No stays found</h3>
                <p>Try another destination or category.</p>
                <button
                    type="button"
                    className="view-button"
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
                    onToast={onToast}
                />
            ))}
        </div>
    );
}

export default PropertyGrid;
