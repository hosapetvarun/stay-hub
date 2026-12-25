import { Link } from "react-router";
import { Compass, ArrowLeft } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import "../styles/pages.css";

function ExperiencesPage() {
    return (
        <div className="page-shell">
            <Navbar />
            <main className="content-page">
                <div className="content-container preview-page">
                    <div className="preview-icon"><Compass size={32} /></div>
                    <span className="eyebrow">EXPERIENCES</span>
                    <h1>Experiences are coming soon</h1>
                    <p>
                        STAY HUB does not yet have a connected experiences
                        catalogue or booking API.
                    </p>
                    <Link to="/" className="primary-button">
                        <ArrowLeft size={18} /> Explore stays
                    </Link>
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default ExperiencesPage;
