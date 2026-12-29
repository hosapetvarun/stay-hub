import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import PropertyGrid from "../components/properties/PropertyGrid";
import { fetchProperties } from "../services/propertyService";
import { getWishlistIds } from "../utils/wishlist";
import { useAuth } from "../context/AuthContext";
import { fetchServerWishlist } from "../services/wishlistService";
import "../styles/properties.css";
import "../styles/pages.css";

function WishlistPage() {
    const {
        isAuthenticated,
        initializing
    } = useAuth();
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);

    function loadWishlist() {
        setLoading(true);
        Promise.all([
            fetchProperties(),
            isAuthenticated
                ? fetchServerWishlist()
                : Promise.resolve(getWishlistIds())
        ])
            .then(([allProperties, ids]) => {
                setProperties(
                    allProperties.filter((property) =>
                        ids.includes(String(property.id))
                    )
                );
            })
            .catch((error) => {
                console.warn(
                    "Unable to load wishlist:",
                    error
                );
                setProperties([]);
            })
            .finally(() => setLoading(false));
    }

    useEffect(() => {
        if (initializing) {
            return;
        }

        loadWishlist();
        window.addEventListener(
            "stay-hub:wishlist",
            loadWishlist
        );
        return () =>
            window.removeEventListener(
                "stay-hub:wishlist",
                loadWishlist
            );
    }, [initializing, isAuthenticated]);

    return (
        <div className="page-shell">
            <Navbar />
            <main className="content-page">
                <div className="content-container">
                    <header className="content-page-header">
                        <span className="eyebrow">
                            {isAuthenticated
                                ? "ACCOUNT COLLECTION"
                                : "LOCAL COLLECTION"}
                        </span>
                        <h1>My Wishlist</h1>
                        <p>
                            {isAuthenticated
                                ? "Saved to your account and synchronized across signed-in devices."
                                : "Saved on this device. Sign in to merge these items into your account."}
                        </p>
                    </header>

                    {loading ? (
                        <p role="status" className="page-status">
                            Loading saved stays...
                        </p>
                    ) : (
                        <PropertyGrid
                            properties={properties}
                            onClearFilters={() => {
                                window.location.assign("/");
                            }}
                        />
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default WishlistPage;
