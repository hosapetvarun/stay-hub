import { Link } from "react-router";
import { MessageCircle, ArrowLeft } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import "../styles/pages.css";

function MessagesPage() {
    return (
        <div className="page-shell">
            <Navbar />
            <main className="content-page">
                <div className="content-container preview-page">
                    <div className="preview-icon"><MessageCircle size={32} /></div>
                    <span className="eyebrow">MESSAGING PREVIEW</span>
                    <h1>No conversations yet</h1>
                    <p>
                        Messaging is awaiting backend integration.
                        No messages are sent or stored on this preview.
                    </p>
                    <Link to="/" className="primary-button">
                        <ArrowLeft size={18} /> Back to stays
                    </Link>
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default MessagesPage;
