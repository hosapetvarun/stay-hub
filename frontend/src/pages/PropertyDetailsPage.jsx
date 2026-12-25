import {
  useEffect,
  useState
} from "react";

import {
  Link,
  useParams,
  useSearchParams
} from "react-router";

import {
  ArrowLeft,
  MapPin,
  Star,
  Users,
  BedDouble,
  Bath,
  House,
  Wifi,
  Car,
  Coffee,
  Wind,
  Tv,
  ShieldCheck,
  Clock3,
  CircleCheck,
  Waves,
  Mountain,
  Trees,
  Heart,
  Share2
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import PropertyGallery from "../components/properties/PropertyGallery";
import BookingCard from "../components/booking/BookingCard";

import {
  fetchPropertyById,
  fetchProperties
} from "../services/propertyService";
import {
  fetchPropertyReviews,
  submitPropertyReview
} from "../services/reviewService";
import {
  getMyBookings
} from "../services/bookingService";
import { useAuth } from "../context/AuthContext";
import PropertyCard from "../components/properties/PropertyCard";
import {
  isWishlisted,
  toggleWishlist
} from "../utils/wishlist";

import "../styles/propertyDetails.css";

/* ============================================
   STAY HUB
   PROPERTY DETAILS PAGE
   REAL MYSQL INTEGRATION
============================================ */

const amenityIcons = {
  "Wi-Fi": Wifi,
  "Free parking": Car,
  "Coffee essentials": Coffee,
  "Air Conditioning": Wind,
  "Air conditioning": Wind,
  "Television": Tv,
  "Beach access": Waves,
  "Mountain surroundings": Mountain,
  "Forest surroundings": Trees
};

/* ============================================
   MAIN COMPONENT
============================================ */

function PropertyDetailsPage() {
  const { propertyId } = useParams();

  const [searchParams] = useSearchParams();

  const [property, setProperty] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [similarProperties, setSimilarProperties] =
    useState([]);
  const [wishlisted, setWishlisted] =
    useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] =
    useState({ reviewCount: 0, averageRating: null });
  const [eligibleBookingId, setEligibleBookingId] =
    useState("");
  const [reviewRating, setReviewRating] =
    useState(5);
  const [reviewComment, setReviewComment] =
    useState("");
  const [reviewMessage, setReviewMessage] =
    useState("");
  const [reviewSubmitting, setReviewSubmitting] =
    useState(false);

  const { isAuthenticated } = useAuth();

  /* ============================================
     LOAD REAL PROPERTY
  ============================================ */

  useEffect(() => {
    let cancelled = false;

    async function loadProperty() {
      setLoading(true);
      setError("");
      setProperty(null);

      try {
        const result = await fetchPropertyById(
          propertyId
        );

        if (!cancelled) {
          setProperty(result);
        }

      } catch (err) {
        if (!cancelled) {
          setError(
            err?.response?.status === 404
              ? "Property not found."
              : "Unable to load property details."
          );
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProperty();

    return () => {
      cancelled = true;
    };

  }, [propertyId]);

  useEffect(() => {
    if (!property) {
      return;
    }

    setWishlisted(isWishlisted(property.id));

    async function loadSimilar() {
      try {
        const allProperties = await fetchProperties();
        const matches = allProperties
          .filter((item) =>
            String(item.id) !== String(property.id)
          )
          .filter((item) =>
            item.category === property.category ||
            item.city === property.city
          )
          .slice(0, 3);

        setSimilarProperties(matches);
      } catch {
        setSimilarProperties([]);
      }
    }

    loadSimilar();

    async function loadReviews() {
      try {
        const result =
          await fetchPropertyReviews(property.id);
        setReviews(result.reviews);
        setReviewSummary(result.summary);
      } catch {
        setReviews([]);
        setReviewSummary({
          reviewCount: 0,
          averageRating: null
        });
      }
    }

    async function loadEligibleBookings() {
      if (!isAuthenticated) {
        setEligibleBookingId("");
        return;
      }

      try {
        const bookings = await getMyBookings();
        const today = new Date()
          .toISOString()
          .slice(0, 10);
        const eligible = bookings.find(
          (booking) =>
            String(booking.property_id) ===
              String(property.id) &&
            ["confirmed", "completed"].includes(
              booking.status
            ) &&
            booking.check_out <= today
        );

        setEligibleBookingId(
          eligible ? String(eligible.id) : ""
        );
      } catch {
        setEligibleBookingId("");
      }
    }

    loadReviews();
    loadEligibleBookings();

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
  }, [property, isAuthenticated]);

  async function shareProperty() {
    const shareUrl = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: `View ${property.title} on STAY HUB`,
          url: shareUrl
        });
        return;
      } catch (error) {
        if (error?.name === "AbortError") {
          return;
        }
      }
    }

    await navigator.clipboard?.writeText(shareUrl);
  }

  async function handleReviewSubmit(event) {
    event.preventDefault();

    if (!eligibleBookingId) {
      setReviewMessage(
        "A completed booking is required before submitting a review."
      );
      return;
    }

    setReviewSubmitting(true);
    setReviewMessage("");

    try {
      const result = await submitPropertyReview({
        propertyId: property.id,
        bookingId: Number(eligibleBookingId),
        rating: reviewRating,
        comment: reviewComment
      });

      setReviewSummary(result.summary);
      setReviewMessage("Review submitted.");
      setReviewComment("");
      setEligibleBookingId("");

      const updated =
        await fetchPropertyReviews(property.id);
      setReviews(updated.reviews);
    } catch (error) {
      setReviewMessage(
        error?.response?.data?.message ||
        "Unable to submit review."
      );
    } finally {
      setReviewSubmitting(false);
    }
  }

  /* ============================================
     SEARCH PARAMETERS
  ============================================ */

  const checkIn =
    searchParams.get("checkIn") || "";

  const checkOut =
    searchParams.get("checkOut") || "";

  const requestedGuests = Number(
    searchParams.get("guests") || 1
  );

  const guests =
    Number.isInteger(requestedGuests) &&
    requestedGuests > 0
      ? requestedGuests
      : 1;

  /* ============================================
     LOADING
  ============================================ */

  if (loading) {
    return (
      <div className="page-shell">
        <Navbar />

        <main className="property-not-found">
          <House size={48} />

          <h1>Loading property...</h1>

          <p>
            Getting the latest property details.
          </p>
        </main>

        <Footer />
      </div>
    );
  }

  /* ============================================
     ERROR STATE
  ============================================ */

  if (error || !property) {
    return (
      <div className="page-shell">
        <Navbar />

        <main className="property-not-found">
          <House size={48} />

          <h1>Property unavailable</h1>

          <p>
            {error || "Property not found."}
          </p>

          <Link
            to="/"
            className="primary-button"
          >
            Back to stays
          </Link>
        </main>

        <Footer />
      </div>
    );
  }

  /* ============================================
     PROPERTY AMENITIES
  ============================================ */

  const amenities = (
    property.amenities || []
  ).map((amenity) => ({
    name: amenity.name,
    icon:
      amenityIcons[amenity.name] || CircleCheck
  }));

  /* ============================================
     PROPERTY RATING
  ============================================ */

  const hasRating =
    typeof property.rating === "number" &&
    Number.isFinite(property.rating);

  const ratingText = hasRating
    ? property.rating.toFixed(2)
    : "New listing";

  /* ============================================
     RENDER
  ============================================ */

  return (
    <div className="page-shell">

      <Navbar />

      <main className="property-details-page">

        <div className="property-details-container">

          {/* BACK NAVIGATION */}

          <Link
            to="/"
            className="property-back-link"
          >
            <ArrowLeft size={18} />
            Back to stays
          </Link>

          {/* PROPERTY HEADING */}

          <div className="property-details-heading">

            <h1>{property.title}</h1>

            {property.demo && (
              <p className="demo-property-notice">
                Demonstration listing — illustrative property details and photography.
              </p>
            )}

            <div className="property-details-meta">

              <span>
                <Star
                  size={17}
                  fill={
                    hasRating
                      ? "currentColor"
                      : "none"
                  }
                />

                {ratingText}

                {hasRating && (
                  <span className="review-count">
                    ({property.reviews} reviews)
                  </span>
                )}
              </span>

              <span>
                <MapPin size={17} />
                {property.location}
              </span>

            </div>

            <div className="property-detail-actions">
              <button
                type="button"
                aria-pressed={wishlisted}
                onClick={() => toggleWishlist(property.id)}
              >
                <Heart
                  size={17}
                  fill={wishlisted ? "currentColor" : "none"}
                />
                {wishlisted ? "Saved" : "Save"}
              </button>

              <button type="button" onClick={shareProperty}>
                <Share2 size={17} />
                Share
              </button>
            </div>

          </div>

          {/* PROPERTY IMAGE GALLERY */}

          <PropertyGallery property={property} />

          {/* PROPERTY CONTENT AND BOOKING */}

          <div className="property-details-layout">

            <div className="property-details-main">

              {/* PROPERTY OVERVIEW */}

              <section className="property-overview">

                <span className="eyebrow">
                  YOUR STAY
                </span>

                <h2>
                  {property.type} in {property.city}
                </h2>

                <div className="property-facts">

                  <span>
                    <Users size={18} />
                    {property.guests} guests
                  </span>

                  <span>
                    <BedDouble size={18} />
                    {property.bedrooms} bedrooms
                  </span>

                  <span>
                    <BedDouble size={18} />
                    {property.beds} beds
                  </span>

                  <span>
                    <Bath size={18} />
                    {property.bathrooms} bathrooms
                  </span>

                </div>

              </section>

              {/* HOST INFORMATION */}

              <section className="property-host">

                <div className="host-avatar">
                  SH
                </div>

                <div>
                  <h3>
                    STAY HUB Property
                  </h3>

                  <p>
                    Accommodation listing
                  </p>
                </div>

                <ShieldCheck size={24} />

              </section>

              {/* ABOUT PROPERTY */}

              <section className="property-about">

                <h2>
                  About this place
                </h2>

                <p>
                  {property.description}
                </p>

                <p>
                  Located in {property.location},
                  this property offers accommodation
                  for up to {property.guests} guests.
                </p>

                <p>
                  Browse the property details,
                  explore the available amenities,
                  and select your preferred dates
                  to make a reservation.
                </p>

              </section>

              {/* PROPERTY AMENITIES */}

              <section className="property-amenities">

                <h2>
                  What this place offers
                </h2>

                <div className="amenities-grid">

                  {amenities.length > 0 ? (
                    amenities.map((amenity) => {
                      const Icon = amenity.icon;

                      return (
                        <div
                          key={amenity.name}
                          className="amenity-item"
                        >
                          <Icon
                            size={22}
                            strokeWidth={1.6}
                          />

                          <span>
                            {amenity.name}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <p>
                      No amenities listed yet.
                    </p>
                  )}

                </div>

              </section>

              {/* HOUSE RULES */}

              <section className="property-rules">

                <h2>
                  Things to know
                </h2>

                <div className="rules-grid">

                  <div className="rule-card">

                    <Clock3 size={24} />

                    <h3>
                      Check-in
                    </h3>

                    <p>
                      {property.check_in_time
                        ? `After ${String(
                            property.check_in_time
                          ).slice(0, 5)}`
                        : "Contact the host"}
                    </p>

                  </div>

                  <div className="rule-card">

                    <Clock3 size={24} />

                    <h3>
                      Checkout
                    </h3>

                    <p>
                      {property.check_out_time
                        ? `Before ${String(
                            property.check_out_time
                          ).slice(0, 5)}`
                        : "Contact the host"}
                    </p>

                  </div>

                  <div className="rule-card">

                    <Users size={24} />

                    <h3>
                      Guest capacity
                    </h3>

                    <p>
                      Maximum {property.guests} guests
                    </p>

                  </div>

                </div>

                <div className="house-rules-notice">

                  <CircleCheck size={18} />

                  <p>
                    {property.house_rules ||
                      "Please respect the property and its surroundings."}
                  </p>

                </div>

              </section>

              {/* REVIEWS */}

              <section className="property-reviews">

                <h2>
                  <Star size={23} />

                  {reviewSummary.averageRating
                    ? `${reviewSummary.averageRating.toFixed(2)} · Reviews`
                    : "Guest reviews"}
                </h2>

                {reviews.length === 0 ? (
                  <div className="reviews-placeholder">
                    <Heart size={30} />
                    <h3>No verified reviews yet</h3>
                    <p>
                      Reviews will appear here after eligible
                      guests submit them for a completed stay.
                    </p>
                  </div>
                ) : (
                  <div className="review-list">
                    {reviews.map((review) => (
                      <article
                        className="review-card"
                        key={review.id}
                      >
                        <div>
                          <strong>{review.full_name}</strong>
                          <span>★ {review.rating}/5</span>
                        </div>
                        {review.comment && (
                          <p>{review.comment}</p>
                        )}
                      </article>
                    ))}
                  </div>
                )}

                {isAuthenticated && eligibleBookingId && (
                  <form
                    className="review-form"
                    onSubmit={handleReviewSubmit}
                  >
                    <h3>Share your stay</h3>

                    <label>
                      Rating
                      <select
                        value={reviewRating}
                        onChange={(event) =>
                          setReviewRating(
                            Number(event.target.value)
                          )
                        }
                      >
                        {[5, 4, 3, 2, 1].map((number) =>
                          <option
                            key={number}
                            value={number}
                          >
                            {number} stars
                          </option>
                        )}
                      </select>
                    </label>

                    <label>
                      Comment
                      <textarea
                        value={reviewComment}
                        maxLength={2000}
                        onChange={(event) =>
                          setReviewComment(
                            event.target.value
                          )
                        }
                        placeholder="Optional review"
                      />
                    </label>

                    {reviewMessage && (
                      <p
                        className="review-message"
                        role="status"
                      >
                        {reviewMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="primary-button"
                      disabled={reviewSubmitting}
                    >
                      {reviewSubmitting
                        ? "Submitting..."
                        : "Submit review"}
                    </button>
                  </form>
                )}

              </section>

              {/* LOCATION */}

              <section className="property-location-section">
                <h2>Location</h2>
                <div className="location-summary">
                  <MapPin size={22} />
                  <div>
                    <strong>{property.location}</strong>
                    <p>
                      Exact map coordinates and a location map
                      are not available.
                    </p>
                  </div>
                </div>
              </section>

              {/* SIMILAR PROPERTIES */}

              {similarProperties.length > 0 && (
                <section className="similar-properties-section">
                  <h2>Similar properties</h2>
                  <div className="similar-properties-grid">
                    {similarProperties.map((item) => (
                      <PropertyCard
                        key={item.id}
                        property={item}
                      />
                    ))}
                  </div>
                </section>
              )}

            </div>

            {/* BOOKING SIDEBAR */}

            <div className="property-booking-sidebar">

              <BookingCard
                key={property.id}
                property={property}
                initialCheckIn={checkIn}
                initialCheckOut={checkOut}
                initialGuests={guests}
              />

            </div>

          </div>

        </div>

      </main>

      <Footer />

    </div>
  );
}

export default PropertyDetailsPage;