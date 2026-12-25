import { Link, useParams } from "react-router";

import {
    ArrowLeft,
    ArrowRight,
    Sparkles,
    Heart,
    UserRound,
    HousePlus,
    Compass
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import "../styles/pages.css";

const features = {
    experiences: {
        title: "Experiences",
        description:
            "Discover memorable activities and experiences.",
        detail:
            "Experience discovery is planned for a future STAY HUB release.",
        icon: Compass
    },

    wishlist: {
        title: "Your Wishlist",
        description:
            "Keep your favourite places close.",
        detail:
            "Authenticated wishlists will be introduced after user accounts and property listings are connected.",
        icon: Heart
    },

    login: {
        title: "Welcome Back",
        description:
            "Your next journey starts with your account.",
        detail:
            "Secure login is scheduled for the authentication phase.",
        icon: UserRound
    },

    signup: {
        title: "Join STAY HUB",
        description:
            "Create an account to explore more.",
        detail:
            "Account registration will be enabled when the authentication system is implemented.",
        icon: Sparkles
    },

    host: {
        title: "Become a Host",
        description:
            "Share your space with travellers.",
        detail:
            "Property registration and host management will be introduced during the host dashboard phase.",
        icon: HousePlus
    }
};

function FeaturePage() {
    const { feature } = useParams();

    const currentFeature = features[feature];

    if (!currentFeature) {
        return (
            <div className="page-shell">
                <Navbar />

                <main className="feature-page">
                    <div className="feature-page-card">
                        <h1>Page not found</h1>

                        <p>
                            This destination does not exist.
                        </p>

                        <Link to="/" className="primary-button">
                            Back to homepage
                        </Link>
                    </div>
                </main>

                <Footer />
            </div>
        );
    }

    const Icon = currentFeature.icon;

    return (
        <div className="page-shell">
            <Navbar />

            <main className="feature-page">
                <div className="feature-page-card">
                    <div className="feature-page-icon">
                        <Icon size={34} strokeWidth={1.7} />
                    </div>

                    <span className="eyebrow">
                        COMING IN A FUTURE PHASE
                    </span>

                    <h1>
                        {currentFeature.title}
                    </h1>

                    <h2>
                        {currentFeature.description}
                    </h2>

                    <p>
                        {currentFeature.detail}
                    </p>

                    <div className="feature-page-actions">
                        <Link
                            to="/"
                            className="primary-button"
                        >
                            <ArrowLeft size={18} />
                            Back to stays
                        </Link>

                        <Link
                            to="/status"
                            className="secondary-button"
                        >
                            System status
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

export default FeaturePage;
