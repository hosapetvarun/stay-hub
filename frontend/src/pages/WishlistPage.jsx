import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import PropertyGrid from "../components/properties/PropertyGrid";
import { fetchProperties } from "../services/propertyService";
import { getWishlistIds } from "../utils/wishlist";
import "../styles/pages.css";

function WishlistPage() {
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);

    function loadWishlist() {
        setLoading(true);
        fetchProperties()
            .then((allProperties) => {
                const ids = getWishlistIds();
                setProperties(
                    allProperties.filter((property) =>
                        ids.includes(String(property.id))
                    )
                );
            })
            .finally(() => setLoading(false));
    }

    useEffect(() => {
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
    }, []);

    return (
        <div className="page-shell">
            <Navbar />
            <main className="content-page">
                <div className="content-container">
                    <header className="content-page-header">
                        <span className="eyebrow">LOCAL COLLECTION</span>
                        <h1>My Wishlist</h1>
                        <p>
                            Saved on this device. Sign-in does not sync
                            wishlist items across devices yet.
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
