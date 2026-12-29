import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import SearchBar from "../components/search/SearchBar";
import CategoryBar from "../components/categories/CategoryBar";
import PropertyGrid from "../components/properties/PropertyGrid";

import { fetchProperties } from "../services/propertyService";
import { propertyMatchesCategory } from "../utils/propertyCategories";
import { getWishlistIds } from "../utils/wishlist";

import "../styles/properties.css";

function HomePage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savedIds, setSavedIds] = useState(() => getWishlistIds());
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef(null);

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  function showToast(message) {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }

    setToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToast("");
    }, 3500);
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const syncWishlist = () => setSavedIds(getWishlistIds());
    window.addEventListener("stay-hub:wishlist", syncWishlist);
    return () => window.removeEventListener("stay-hub:wishlist", syncWishlist);
  }, []);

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

  useEffect(() => {
    if (!location.hash) {
      return;
    }

    const targetId = location.hash.slice(1);
    const target = document.getElementById(targetId);

    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.hash]);

  const destination = searchParams.get("destination") || "";
  const checkIn = searchParams.get("checkIn") || "";
  const checkOut = searchParams.get("checkOut") || "";

  const parsedGuests = Number(searchParams.get("guests") || 1);
  const guests =
    Number.isInteger(parsedGuests) &&
    parsedGuests >= 1 &&
    parsedGuests <= 16
      ? parsedGuests
      : 1;

  const category = searchParams.get("category") || "All stays";
  const sort = searchParams.get("sort") || "recommended";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const bedrooms = searchParams.get("bedrooms") || "";
  const amenities = searchParams.get("amenities") || "";
  const rating = searchParams.get("rating") || "";

  const [filtersOpen, setFiltersOpen] = useState(false);

  const initialValues = {
    destination,
    checkIn,
    checkOut,
    guests: searchParams.has("guests") ? guests : 2
  };

  function updateParams(values) {
    const nextParams = new URLSearchParams(searchParams);

    Object.entries(values).forEach(([key, value]) => {
      if (value === "" || value === null || value === undefined) {
        nextParams.delete(key);
      } else {
        nextParams.set(key, String(value));
      }
    });

    setSearchParams(nextParams);
  }

  function handleSearch(values) {
    updateParams(values);
    document.getElementById("stays")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleCategoryChange(selectedCategory) {
    updateParams({
      category: selectedCategory === "All stays" ? "" : selectedCategory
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

  const hasAdvancedFilters = Boolean(
    minPrice || maxPrice || bedrooms || amenities || rating
  );

  const filteredProperties = useMemo(() => {
    let results = [...properties];

    if (destination.trim()) {
      const query = destination.toLowerCase().trim();

      results = results.filter((property) => {
        return (
          String(property.location || "").toLowerCase().includes(query) ||
          String(property.title || "").toLowerCase().includes(query) ||
          String(property.description || "").toLowerCase().includes(query)
        );
      });
    }

    if (category === "Saved") {
      results = results.filter((property) =>
        savedIds.includes(String(property.id))
      );
    } else if (category !== "All stays") {
      results = results.filter((property) =>
        propertyMatchesCategory(property, category)
      );
    }

    results = results.filter(
      (property) => Number(property.guests) >= guests
    );

    if (minPrice && Number.isFinite(Number(minPrice))) {
      results = results.filter(
        (property) => Number(property.price) >= Number(minPrice)
      );
    }

    if (maxPrice && Number.isFinite(Number(maxPrice))) {
      results = results.filter(
        (property) => Number(property.price) <= Number(maxPrice)
      );
    }

    if (bedrooms) {
      results = results.filter(
        (property) => Number(property.bedrooms) >= Number(bedrooms)
      );
    }

    if (amenities.trim()) {
      const requestedAmenity = amenities.toLowerCase().trim();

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
      results.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "price-high") {
      results.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sort === "rating") {
      results.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    } else if (sort === "recommended") {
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
    savedIds,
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
        {/* HERO */}
        <section className="container hero">
          <div className="hero-content">
            <span className="hero-label">FIND YOUR KIND OF PLACE</span>

            <h1>
              Somewhere new.
              <br />
              <span>Somewhere yours.</span>
            </h1>

            <p>
              From peaceful mountain cabins to beautiful beach villas,
              discover exceptional stays for your next adventure.
            </p>

            <a href="#stays" className="hero-cta">
              Explore stays <span aria-hidden="true">→</span>
            </a>
          </div>
        </section>

        {/* SEARCH */}
        <section className="container search-container">
          <SearchBar
            initialValues={initialValues}
            onSearch={handleSearch}
          />
        </section>

        {/* CATEGORIES */}
        <div className="container">
          <CategoryBar
            selectedCategory={category}
            onCategoryChange={handleCategoryChange}
          />
        </div>

        {/* LISTINGS */}
        <section className="container listings-section" id="stays">
          <div className="section-top">
            <div>
              <span className="section-eyebrow">CURATED PLACES</span>
              <h2>Discover your perfect escape.</h2>
              <p>
                {loading
                  ? "Loading available stays..."
                  : `${filteredProperties.length} ${
                      filteredProperties.length === 1 ? "stay" : "stays"
                    } available`}
              </p>
            </div>

            <div className="sort-area">
              <button
                type="button"
                className={`filters-toggle-button ${
                  filtersOpen || hasAdvancedFilters ? "active" : ""
                }`}
                aria-expanded={filtersOpen}
                aria-controls="advanced-property-filters"
                onClick={() => setFiltersOpen((open) => !open)}
              >
                Filters
                {hasAdvancedFilters && (
                  <span
                    className="active-filter-dot"
                    aria-label="Active filters"
                  />
                )}
              </button>

              <label htmlFor="sortSelect">Sort by</label>
              <select
                id="sortSelect"
                value={sort}
                onChange={(event) =>
                  updateParams({ sort: event.target.value })
                }
              >
                <option value="recommended">Recommended</option>
                <option value="price-low">Price: Low to high</option>
                <option value="price-high">Price: High to low</option>
                <option value="rating">Highest rated</option>
              </select>
            </div>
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

              {hasAdvancedFilters && (
                <button
                  type="button"
                  className="clear-advanced-button"
                  onClick={clearAdvancedFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="empty-state" role="status">
              <h3>Loading stays...</h3>
              <p>Fetching the latest available properties.</p>
            </div>
          ) : error ? (
            <div className="empty-state" role="alert">
              <h3>Unable to load stays</h3>
              <p>{error}</p>
            </div>
          ) : (
            <PropertyGrid
              properties={filteredProperties}
              onClearFilters={clearFilters}
              onToast={showToast}
            />
          )}
        </section>

        {/* PROMOTIONAL BANNER */}
        <section className="container" id="about">
          <div className="promo">
            <div>
              <h2>Every great journey starts somewhere.</h2>
              <p>
                Find spaces that inspire you to slow down, explore more,
                and make unforgettable memories. STAY HUB makes
                finding your next getaway feel effortless.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                document
                  .getElementById("stays")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Start exploring →
            </button>
          </div>
        </section>
      </main>

      <Footer />

      <div
        className={`toast ${toast ? "show" : ""}`}
        role="status"
        aria-live="polite"
      >
        {toast}
      </div>
    </div>
  );
}

export default HomePage;
