import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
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
    createHostProperty,
    updateHostProperty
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
    houseRules: "",
    serverPropertyId: null
};

function propertyToDraft(property) {
    const images = Array.isArray(property.images)
        ? property.images.map((image) =>
            typeof image === "string" ? image : image.image_url
        )
        : [];

    return {
        ...emptyDraft,
        id: `server-${property.id}`,
        serverPropertyId: property.id,
        title: property.title || "",
        description: property.description || "",
        location: property.location || "",
        category: property.category || "Cabins",
        type: property.property_type || property.propertyType || "Cottage",
        guests: property.max_guests || property.guests || 2,
        bedrooms: property.bedrooms ?? 1,
        bathrooms: property.bathrooms ?? 1,
        amenities: Array.isArray(property.amenities)
            ? property.amenities.join(", ")
            : "",
        price: property.nightly_price ?? property.nightlyPrice ?? "",
        photos: images.join("\n"),
        houseRules: property.house_rules || property.houseRules || ""
    };
}

function HostPage() {
    const { isAuthenticated, user } = useAuth();
    const location = useLocation();

    const [draft, setDraft] = useState(emptyDraft);
    const [drafts, setDrafts] = useState([]);
    const [preview, setPreview] = useState(false);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setDrafts(getHostDrafts());

        if (location.state?.property) {
            setDraft(propertyToDraft(location.state.property));
        }
    }, [location.state]);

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
            draft.title.trim().length < 3 ||
            !draft.description.trim() ||
            draft.description.trim().length < 10 ||
            !draft.location.trim() ||
            !draft.price ||
            !Number.isFinite(Number(draft.price)) ||
            Number(draft.price) <= 0
        ) {
            return "Enter a valid title, description, location and nightly price.";
        }

        const images = draft.photos
            .split("\n")
            .map((item) => item.trim())
            .filter(Boolean);

        if (images.length > 10) {
            return "You can add a maximum of 10 photo URLs.";
        }

        if (images.some((url) => !/^https?:\/\/\S+$/i.test(url))) {
            return "Every photo must be a valid HTTP or HTTPS URL.";
        }

        return "";
    }

    function buildPayload() {
        return {
            title: draft.title.trim(),
            description: draft.description.trim(),
            location: draft.location.trim(),
            city: draft.location.trim(),
            country: "India",
            category: draft.category,
            propertyType: draft.type.trim(),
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
            houseRules: draft.houseRules.trim()
        };
    }

    async function saveDraft(event) {
        event.preventDefault();

        const validation = validateDraft();

        if (validation) {
            setError(validation);
            return;
        }

        setSaving(true);
        setError("");

        try {
            let nextDraft = { ...draft };

            if (isAuthenticated) {
                if (user?.role !== "host" && !draft.serverPropertyId) {
                    await activateHostAccount();
                }

                const payload = buildPayload();

                const property = draft.serverPropertyId
                    ? await updateHostProperty(
                        draft.serverPropertyId,
                        payload
                    )
                    : await createHostProperty(payload);

                nextDraft = {
                    ...nextDraft,
                    serverPropertyId: property.id
                };
            }

            const saved = saveHostDraft(nextDraft);

            setDraft(saved);
            setDrafts(getHostDrafts());
            setPreview(false);

            setError(
                isAuthenticated
                    ? "Listing saved to your account. It remains unpublished until you publish it."
                    : "Draft saved on this device. Sign in to save it to your host account."
            );
        } catch (serverError) {
            setError(
                serverError?.response?.data?.message ||
                serverError?.message ||
                "Unable to save the listing to the server. Please try again."
            );
        } finally {
            setSaving(false);
        }
    }

    function editDraft(item) {
        setDraft(item);
        setPreview(false);
        setError("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function removeDraft(draftId) {
        deleteHostDraft(draftId);
        setDrafts(getHostDrafts());

        if (draft.id === draftId) {
            setDraft(emptyDraft);
        }
    }

    function resetForm() {
        setDraft(emptyDraft);
        setPreview(false);
        setError("");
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
                            Create your listing, save changes and publish
                            when it is ready for guests.
                        </p>
                    </header>

                    <section className="host-benefits">
                        <div><HousePlus size={22} /><span>Prepare a listing</span></div>
                        <div><ClipboardCheck size={22} /><span>Complete the checklist</span></div>
                        <div><Eye size={22} /><span>Preview your listing</span></div>
                    </section>

                    <div className="host-workspace">
                        <section className="host-form-card">
                            <h2>
                                {draft.serverPropertyId || draft.id
                                    ? "Edit listing"
                                    : "Create a listing"}
                            </h2>

                            {error && (
                                <p className="page-error" role="status">
                                    {error}
                                </p>
                            )}

                            {preview ? (
                                <article className="host-preview">
                                    <span className="draft-badge">LISTING PREVIEW</span>
                                    <h3>{draft.title}</h3>
                                    <p>{draft.location}</p>
                                    <p>{draft.description}</p>
                                    <strong>₹{draft.price || 0} / night</strong>
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={() => setPreview(false)}
                                    >
                                        Continue editing
                                    </button>
                                </article>
                            ) : (
                                <form className="host-form" onSubmit={saveDraft}>
                                    <label>
                                        Property title
                                        <input
                                            name="title"
                                            value={draft.title}
                                            onChange={updateField}
                                            maxLength={120}
                                            required
                                        />
                                    </label>

                                    <label>
                                        Description
                                        <textarea
                                            name="description"
                                            value={draft.description}
                                            onChange={updateField}
                                            rows={4}
                                            required
                                        />
                                    </label>

                                    <label>
                                        Location
                                        <input
                                            name="location"
                                            value={draft.location}
                                            onChange={updateField}
                                            required
                                        />
                                    </label>

                                    <div className="host-form-grid">
                                        <label>
                                            Category
                                            <select
                                                name="category"
                                                value={draft.category}
                                                onChange={updateField}
                                            >
                                                <option>Beachfront</option>
                                                <option>Cabins</option>
                                                <option>Mountains</option>
                                                <option>Countryside</option>
                                                <option>Luxury</option>
                                                <option>Apartments</option>
                                                <option>Villas</option>
                                                <option>Treehouses</option>
                                                <option>Lakefront</option>
                                            </select>
                                        </label>

                                        <label>
                                            Property type
                                            <input
                                                name="type"
                                                value={draft.type}
                                                onChange={updateField}
                                                required
                                            />
                                        </label>

                                        <label>
                                            Guests
                                            <input
                                                name="guests"
                                                type="number"
                                                min="1"
                                                value={draft.guests}
                                                onChange={updateField}
                                            />
                                        </label>

                                        <label>
                                            Bedrooms
                                            <input
                                                name="bedrooms"
                                                type="number"
                                                min="0"
                                                value={draft.bedrooms}
                                                onChange={updateField}
                                            />
                                        </label>

                                        <label>
                                            Bathrooms
                                            <input
                                                name="bathrooms"
                                                type="number"
                                                min="0"
                                                value={draft.bathrooms}
                                                onChange={updateField}
                                            />
                                        </label>

                                        <label>
                                            Price per night (₹)
                                            <input
                                                name="price"
                                                type="number"
                                                min="1"
                                                value={draft.price}
                                                onChange={updateField}
                                                required
                                            />
                                        </label>
                                    </div>

                                    <label>
                                        Amenities
                                        <textarea
                                            name="amenities"
                                            value={draft.amenities}
                                            onChange={updateField}
                                            rows={2}
                                            placeholder="Wi-Fi, Parking, Swimming Pool"
                                        />
                                    </label>

                                    <label>
                                        Photo URLs
                                        <textarea
                                            name="photos"
                                            value={draft.photos}
                                            onChange={updateField}
                                            rows={3}
                                            placeholder="One HTTP/HTTPS URL per line"
                                        />
                                    </label>

                                    <label>
                                        House rules
                                        <textarea
                                            name="houseRules"
                                            value={draft.houseRules}
                                            onChange={updateField}
                                            rows={3}
                                        />
                                    </label>

                                    <div className="host-form-actions">
                                        <button
                                            type="button"
                                            className="secondary-button"
                                            onClick={() => {
                                                const validation = validateDraft();

                                                if (validation) {
                                                    setError(validation);
                                                    return;
                                                }

                                                setPreview(true);
                                            }}
                                        >
                                            Preview
                                        </button>

                                        <button
                                            type="submit"
                                            className="primary-button"
                                            disabled={saving}
                                        >
                                            {saving
                                                ? "Saving..."
                                                : "Save listing"}
                                        </button>

                                        <button
                                            type="button"
                                            className="secondary-button"
                                            onClick={resetForm}
                                        >
                                            New listing
                                        </button>
                                    </div>
                                </form>
                            )}
                        </section>

                        <aside className="host-listings">
                            <h2>Saved drafts</h2>

                            {drafts.length === 0 ? (
                                <p className="host-empty">
                                    No listing drafts saved on this device.
                                </p>
                            ) : drafts.map((item) => (
                                <article className="host-draft-card" key={item.id}>
                                    <span className="draft-badge">
                                        {item.serverPropertyId
                                            ? "SERVER LINKED"
                                            : "LOCAL DRAFT"}
                                    </span>

                                    <h3>{item.title}</h3>
                                    <p>{item.location}</p>

                                    <div className="host-draft-actions">
                                        <button
                                            type="button"
                                            onClick={() => editDraft(item)}
                                        >
                                            <PencilLine size={16} /> Edit
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => removeDraft(item.id)}
                                        >
                                            <Trash2 size={16} /> Delete
                                        </button>
                                    </div>
                                </article>
                            ))}

                            <Link
                                to="/host/dashboard"
                                className="host-dashboard-link"
                            >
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