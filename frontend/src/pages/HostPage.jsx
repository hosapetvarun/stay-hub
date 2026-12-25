import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
    HousePlus,
    ClipboardCheck,
    Eye,
    Trash2,
    PencilLine
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import {
    getHostDrafts,
    saveHostDraft,
    deleteHostDraft
} from "../utils/hostDrafts";
import { useAuth } from "../context/AuthContext";
import {
    activateHostAccount,
    createHostProperty
} from "../services/hostService";
import "../styles/pages.css";

const emptyDraft = {
    title: "",
    description: "",
    location: "",
    category: "Cabins",
    type: "Cottage",
    guests: 2,
    bedrooms: 1,
    bathrooms: 1,
    amenities: "",
    price: "",
    photos: "",
    houseRules: ""
};

function HostPage() {
    const { isAuthenticated, user } = useAuth();
    const [draft, setDraft] = useState(emptyDraft);
    const [drafts, setDrafts] = useState([]);
    const [preview, setPreview] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        setDrafts(getHostDrafts());
    }, []);

    function updateField(event) {
        const { name, value } = event.target;
        setDraft((current) => ({
            ...current,
            [name]: value
        }));
        setError("");
    }

    function validateDraft() {
        if (
            !draft.title.trim() ||
            !draft.description.trim() ||
            !draft.location.trim() ||
            !draft.price ||
            Number(draft.price) <= 0
        ) {
            return "Add a title, description, location, and valid nightly price.";
        }
        return "";
    }

    async function saveDraft() {
        const validation = validateDraft();
        if (validation) {
            setError(validation);
            return;
        }
        saveHostDraft(draft);
        setDrafts(getHostDrafts());
        setPreview(false);
        setError("");

        if (isAuthenticated) {
            try {
                if (user?.role !== "host") {
                    await activateHostAccount();
                }

                await createHostProperty({
                    title: draft.title,
                    description: draft.description,
                    location: draft.location,
                    city: draft.location,
                    country: "India",
                    category: draft.category,
                    propertyType: draft.type,
                    nightlyPrice: Number(draft.price),
                    guests: Number(draft.guests),
                    bedrooms: Number(draft.bedrooms),
                    beds: Number(draft.bedrooms),
                    bathrooms: Number(draft.bathrooms),
                    amenities: draft.amenities
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    images: draft.photos
                        .split("\n")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    houseRules: draft.houseRules
                });

                setError(
                    "Local draft saved. A server-side draft was also created and remains unpublished."
                );
            } catch (serverError) {
                setError(
                    serverError?.response?.data?.message ||
                    "Local draft saved. Server draft connection failed."
                );
            }
        }
    }

    function editDraft(item) {
        setDraft(item);
        setPreview(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function removeDraft(draftId) {
        deleteHostDraft(draftId);
        setDrafts(getHostDrafts());
        if (draft.id === draftId) {
            setDraft(emptyDraft);
        }
    }

    return (
        <div className="page-shell">
            <Navbar />
            <main className="content-page">
                <div className="content-container host-layout">
                    <header className="content-page-header host-header">
                        <span className="eyebrow">HOST STUDIO</span>
                        <h1>Become a Host</h1>
                        <p>
                            Build and save an unpublished listing draft.
                            Publishing is unavailable until a host API is connected.
                        </p>
                    </header>

                    <section className="host-benefits">
                        <div><HousePlus size={22} /><span>Prepare a listing</span></div>
                        <div><ClipboardCheck size={22} /><span>Complete the checklist</span></div>
                        <div><Eye size={22} /><span>Preview your draft</span></div>
                    </section>

                    <div className="host-workspace">
                        <section className="host-form-card">
                            <h2>{draft.id ? "Edit draft" : "Create a listing draft"}</h2>
                            {error && <p className="page-error" role="alert">{error}</p>}

                            {preview ? (
                                <article className="host-preview">
                                    <span className="draft-badge">UNPUBLISHED DRAFT</span>
                                    <h3>{draft.title}</h3>
                                    <p>{draft.location}</p>
                                    <p>{draft.description}</p>
                                    <strong>₹{draft.price || 0} / night</strong>
                                    <button type="button" className="secondary-button" onClick={() => setPreview(false)}>
                                        Continue editing
                                    </button>
                                </article>
                            ) : (
                                <form
                                    className="host-form"
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        saveDraft();
                                    }}
                                >
                                    <label>Property title<input name="title" value={draft.title} onChange={updateField} maxLength={120} /></label>
                                    <label>Description<textarea name="description" value={draft.description} onChange={updateField} rows={4} /></label>
                                    <label>Location<input name="location" value={draft.location} onChange={updateField} /></label>
                                    <div className="host-form-grid">
                                        <label>Category<select name="category" value={draft.category} onChange={updateField}>
                                            <option>Beachfront</option><option>Cabins</option><option>Mountains</option>
                                            <option>Countryside</option><option>Luxury</option><option>Apartments</option>
                                            <option>Villas</option><option>Treehouses</option><option>Lakefront</option>
                                        </select></label>
                                        <label>Property type<input name="type" value={draft.type} onChange={updateField} /></label>
                                        <label>Guests<input name="guests" type="number" min="1" value={draft.guests} onChange={updateField} /></label>
                                        <label>Bedrooms<input name="bedrooms" type="number" min="0" value={draft.bedrooms} onChange={updateField} /></label>
                                        <label>Bathrooms<input name="bathrooms" type="number" min="0" value={draft.bathrooms} onChange={updateField} /></label>
                                        <label>Price per night (₹)<input name="price" type="number" min="1" value={draft.price} onChange={updateField} /></label>
                                    </div>
                                    <label>Amenities<textarea name="amenities" value={draft.amenities} onChange={updateField} rows={2} placeholder="Wi-Fi, Parking, Swimming Pool" /></label>
                                    <label>Photo URLs<textarea name="photos" value={draft.photos} onChange={updateField} rows={2} placeholder="One URL per line" /></label>
                                    <label>House rules<textarea name="houseRules" value={draft.houseRules} onChange={updateField} rows={3} /></label>

                                    <div className="host-form-actions">
                                        <button
                                            type="button"
                                            className="secondary-button"
                                            onClick={() => {
                                                const validation =
                                                    validateDraft();
                                                if (validation) {
                                                    setError(validation);
                                                    return;
                                                }
                                                setPreview(true);
                                            }}
                                        >
                                            Preview
                                        </button>
                                        <button type="submit" className="primary-button">Save draft</button>
                                    </div>
                                </form>
                            )}
                        </section>

                        <aside className="host-listings">
                            <h2>Saved drafts</h2>
                            {drafts.length === 0 ? (
                                <p className="host-empty">No listing drafts saved on this device.</p>
                            ) : drafts.map((item) => (
                                <article className="host-draft-card" key={item.id}>
                                    <span className="draft-badge">UNPUBLISHED</span>
                                    <h3>{item.title}</h3>
                                    <p>{item.location}</p>
                                    <div className="host-draft-actions">
                                        <button type="button" onClick={() => editDraft(item)}><PencilLine size={16} /> Edit</button>
                                        <button type="button" onClick={() => removeDraft(item.id)}><Trash2 size={16} /> Delete</button>
                                    </div>
                                </article>
                            ))}
                            <Link to="/host/dashboard" className="host-dashboard-link">
                                Open host dashboard
                            </Link>
                        </aside>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default HostPage;
