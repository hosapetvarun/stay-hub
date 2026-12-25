import { useMemo } from "react";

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

import properties from "../data/properties";

import "../styles/properties.css";

function HomePage() {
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
        (property) => property.category === category
      );
    }

    results = results.filter(
      (property) => property.guests >= guests
    );

    if (sort === "price-low") {
      results.sort((a, b) => a.price - b.price);
    }

    if (sort === "price-high") {
      results.sort((a, b) => b.price - a.price);
    }

    if (sort === "rating") {
      results.sort((a, b) => b.rating - a.rating);
    }

    if (sort === "recommended") {
      results.sort((a, b) => {
        if (a.featured !== b.featured) {
          return Number(b.featured) - Number(a.featured);
        }

        return b.rating - a.rating;
      });
    }

    return results;
  }, [destination, category, guests, sort]);

  return (
    <div className="page-shell">

      <Navbar />

      <main>

        {/* Hero */}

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

        {/* Search */}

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

              <div>

                <span className="eyebrow">
                  EXPLORE BEAUTIFUL PLACES
                </span>

                <h2>
                  Discover your perfect stay
                </h2>

                <p>
                  {filteredProperties.length}
                  {" "}
                  demonstration
                  {filteredProperties.length === 1
                    ? " stay"
                    : " stays"}
                  {" "}found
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

            <div className="demo-notice">
              Demo listings only. Prices and ratings are illustrative.
              Dates are collected but availability is not yet checked.
              Live database search is planned for Phase 5.
            </div>

            <PropertyGrid
              properties={filteredProperties}
              onClearFilters={clearFilters}
            />

          </div>

        </section>

      </main>

      <Footer />

    </div>
  );
}

export default HomePage;