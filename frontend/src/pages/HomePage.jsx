import { useEffect, useMemo, useState } from "react";

import { useSearchParams } from "react-router";

import {
  ArrowRight,
  Sparkles,
  SlidersHorizontal,
  MapPin
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import SearchBar from "../components/search/SearchBar";
import CategoryBar from "../components/categories/CategoryBar";
import PropertyGrid from "../components/properties/PropertyGrid";

import { fetchProperties } from "../services/propertyService";
import {
  propertyMatchesCategory
} from "../utils/propertyCategories";

import "../styles/properties.css";

function HomePage() {
  const [properties, setProperties] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProperties() {
      try {
        const data = await fetchProperties();

        if (!cancelled) {
          setProperties(data);
          setError("");
        }
      } catch (err) {
        console.error("Property loading failed:", err);

        if (!cancelled) {
          setError("Unable to load properties.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProperties();

    return () => {
      cancelled = true;
    };
  }, []);
  const [searchParams, setSearchParams] = useSearchParams();

  const destination =
    searchParams.get("destination") || "";

  const checkIn =
    searchParams.get("checkIn") || "";

  const checkOut =
    searchParams.get("checkOut") || "";

  const parsedGuests = Number(
    searchParams.get("guests") || 1
  );

  const guests =
    Number.isInteger(parsedGuests) &&
      parsedGuests >= 1 &&
      parsedGuests <= 16
      ? parsedGuests
      : 1;

  const category =
    searchParams.get("category") || "All stays";

  const sort =
    searchParams.get("sort") || "recommended";

  const minPrice =
    searchParams.get("minPrice") || "";
  const maxPrice =
    searchParams.get("maxPrice") || "";
  const bedrooms =
    searchParams.get("bedrooms") || "";
  const amenities =
    searchParams.get("amenities") || "";
  const rating =
    searchParams.get("rating") || "";

  const [filtersOpen, setFiltersOpen] =
    useState(false);

  const initialValues = {
    destination,
    checkIn,
    checkOut,
    guests
  };

  function updateParams(values) {
    const nextParams = new URLSearchParams(searchParams);

    Object.entries(values).forEach(([key, value]) => {
      if (
        value === "" ||
        value === null ||
        value === undefined
      ) {
        nextParams.delete(key);
      } else {
        nextParams.set(key, String(value));
      }
    });

    setSearchParams(nextParams);
  }

  function handleSearch(values) {
    updateParams(values);

    document.getElementById("properties")?.scrollIntoView({
      behavior: "smooth"
    });
  }

  function handleCategoryChange(selectedCategory) {
    updateParams({
      category:
        selectedCategory === "All stays"
          ? ""
          : selectedCategory
    });
  }

  function clearFilters() {
    setSearchParams({});
  }

  function clearAdvancedFilters() {
    updateParams({
      minPrice: "",
      maxPrice: "",
      bedrooms: "",
      amenities: "",
      rating: ""
    });
  }

  const filteredProperties = useMemo(() => {
    let results = [...properties];

    if (destination.trim()) {
      const query = destination.toLowerCase().trim();

      results = results.filter((property) => {
        return (
          property.location.toLowerCase().includes(query) ||
          property.title.toLowerCase().includes(query) ||
          property.description.toLowerCase().includes(query)
        );
      });
    }

    if (category !== "All stays") {
      results = results.filter(
        (property) =>
          propertyMatchesCategory(property, category)
      );
    }

    results = results.filter(
      (property) => property.guests >= guests
    );

    if (minPrice && Number.isFinite(Number(minPrice))) {
      results = results.filter(
        (property) => property.price >= Number(minPrice)
      );
    }

    if (maxPrice && Number.isFinite(Number(maxPrice))) {
      results = results.filter(
        (property) => property.price <= Number(maxPrice)
      );
    }

    if (bedrooms) {
      results = results.filter(
        (property) =>
          Number(property.bedrooms) >= Number(bedrooms)
      );
    }

    if (amenities.trim()) {
      const requestedAmenity =
        amenities.toLowerCase().trim();

      results = results.filter((property) =>
        (property.amenities || []).some((amenity) =>
          String(amenity.name || amenity)
            .toLowerCase()
            .includes(requestedAmenity)
        )
      );
    }

    if (rating && Number.isFinite(Number(rating))) {
      results = results.filter(
        (property) =>
          typeof property.rating === "number" &&
          property.rating >= Number(rating)
      );
    }

    if (sort === "price-low") {
      results.sort((a, b) => a.price - b.price);
    }

    if (sort === "price-high") {
      results.sort((a, b) => b.price - a.price);
    }

    if (sort === "rating") {
      results.sort((a, b) =>
        (b.rating ?? 0) - (a.rating ?? 0)
      );
    }

    if (sort === "recommended") {
      results.sort((a, b) => {
        if (a.featured !== b.featured) {
          return Number(b.featured) - Number(a.featured);
        }

        return (b.rating ?? 0) - (a.rating ?? 0);
      });
    }

    return results;
  }, [
    properties,
    destination,
    category,
    guests,
    sort,
    minPrice,
    maxPrice,
    bedrooms,
    amenities,
    rating
  ]);

  return (
    <div className="page-shell">

      <Navbar />

      <main>

        {/* Hero Section */}
        <section className="listings-hero">

          <div className="listings-hero-content">

            <span className="hero-eyebrow">
              <Sparkles size={16} />
              DISCOVER STAY HUB
            </span>

            <h1>
              Find your next
              <span> unforgettable stay.</span>
            </h1>

            <p>
              From charming cabins to beautiful villas,
              explore inspiring places for your next journey.
            </p>

            <a
              href="#properties"
              className="hero-explore-link"
            >
              Explore stays
              <ArrowRight size={18} />
            </a>

          </div>

          <div className="listings-hero-image">

            <img
              src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&auto=format&fit=crop&q=85"
              alt="Illustrative luxury villa"
            />

            <div className="hero-image-caption">
              <MapPin size={17} />
              Your next escape starts here
            </div>

          </div>

        </section>

        {/* Search Section */}
        <section className="search-section">

          <div className="section-container">

            <SearchBar
              initialValues={initialValues}
              onSearch={handleSearch}
            />

          </div>

        </section>

        {/* Categories and Listings */}

        <section
          className="property-listings-section"
          id="properties"
        >

          <div className="section-container">

            <CategoryBar
              selectedCategory={category}
              onCategoryChange={handleCategoryChange}
            />

            <div className="listings-heading">

              <div className="listings-heading-copy">

                <span className="eyebrow">
                  DISCOVER STAY HUB
                </span>

                <h2>
                  Stays worth travelling for.
                </h2>

                <p>
                  Explore thoughtfully selected escapes,
                  from peaceful mountain cabins to
                  beautiful coastal villas.
                </p>

                <p className="listings-count">
                  {filteredProperties.length}
                  {" "}
                  {filteredProperties.length === 1
                    ? "stay"
                    : "stays"}
                  {" "}to explore
                </p>

              </div>

              <div className="listings-controls">

                <SlidersHorizontal size={19} />

                <label
                  htmlFor="property-sort"
                  className="visually-hidden"
                >
                  Sort properties
                </label>

                <select
                  id="property-sort"
                  value={sort}
                  onChange={(event) =>
                    updateParams({
                      sort: event.target.value
                    })
                  }
                >
                  <option value="recommended">
                    Recommended
                  </option>

                  <option value="price-low">
                    Price: Low to High
                  </option>

                  <option value="price-high">
                    Price: High to Low
                  </option>

                  <option value="rating">
                    Highest Rated
                  </option>
                </select>

              </div>

            </div>

            <div className="advanced-filter-bar">
              <button
                type="button"
                className="advanced-filter-toggle"
                aria-expanded={filtersOpen}
                aria-controls="advanced-property-filters"
                onClick={() => setFiltersOpen((open) => !open)}
              >
                <SlidersHorizontal size={17} />
                Filters
                {(minPrice || maxPrice || bedrooms || amenities || rating) && (
                  <span className="active-filter-dot" aria-label="Active filters" />
                )}
              </button>

              {(minPrice || maxPrice || bedrooms || amenities || rating) && (
                <button
                  type="button"
                  className="clear-advanced-button"
                  onClick={clearAdvancedFilters}
                >
                  Clear advanced filters
                </button>
              )}
            </div>

            {filtersOpen && (
              <div
                id="advanced-property-filters"
                className="advanced-filter-panel"
              >
                <label>
                  <span>Minimum price</span>
                  <input
                    type="number"
                    min="0"
                    value={minPrice}
                    placeholder="₹0"
                    onChange={(event) =>
                      updateParams({ minPrice: event.target.value })
                    }
                  />
                </label>

                <label>
                  <span>Maximum price</span>
                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    placeholder="No limit"
                    onChange={(event) =>
                      updateParams({ maxPrice: event.target.value })
                    }
                  />
                </label>

                <label>
                  <span>Bedrooms</span>
                  <select
                    value={bedrooms}
                    onChange={(event) =>
                      updateParams({ bedrooms: event.target.value })
                    }
                  >
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </label>

                <label>
                  <span>Amenities</span>
                  <input
                    type="text"
                    value={amenities}
                    placeholder="Wi-Fi, Pool..."
                    onChange={(event) =>
                      updateParams({ amenities: event.target.value })
                    }
                  />
                </label>

                <label>
                  <span>Rating</span>
                  <select
                    value={rating}
                    onChange={(event) =>
                      updateParams({ rating: event.target.value })
                    }
                  >
                    <option value="">Any rating</option>
                    <option value="4.5">4.5+</option>
                    <option value="4">4.0+</option>
                    <option value="3.5">3.5+</option>
                  </select>
                </label>
              </div>
            )}


            {loading ? (
              <p role="status">Loading beautiful stays...</p>
            ) : error ? (
              <p role="alert">{error}</p>
            ) : (
              <PropertyGrid
                properties={filteredProperties}
                onClearFilters={clearFilters}
              />
            )}

          </div>

        </section>

      </main>

      <Footer />

    </div>
  );
}

export default HomePage;