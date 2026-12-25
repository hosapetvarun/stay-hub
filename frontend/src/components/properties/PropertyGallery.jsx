import { useState } from "react";

import {
    Images,
    X,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import {
    getPropertyGalleryImages,
    handlePropertyImageError
} from "../../utils/propertyImages";

function PropertyGallery({ property }) {
    const [activeImage, setActiveImage] = useState(null);

    const images = getPropertyGalleryImages(property);

    function openGallery(index) {
        setActiveImage(index);
    }

    function closeGallery() {
        setActiveImage(null);
    }

    function changeImage(direction) {
        setActiveImage((current) => {
            return (
                current + direction + images.length
            ) % images.length;
        });
    }

    return (
        <>
            <div className="property-gallery">

                {images.map((image, index) => (

                    <button
                        type="button"
                        key={`${image}-${index}`}
                        className={`gallery-item gallery-item-${index}`}
                        onClick={() => openGallery(index)}
                        aria-label={`View illustrative image ${index + 1}`}
                    >

                        <img
                            src={image}
                            alt={`Illustrative gallery image ${index + 1} for ${property.title}`}
                            loading={index === 0 ? "eager" : "lazy"}
                            referrerPolicy="no-referrer"
                            onError={(event) => {
                                handlePropertyImageError(event, property);
                            }}
                        />

                    </button>

                ))}

                <button
                    type="button"
                    className="show-photos-button"
                    onClick={() => openGallery(0)}
                >
                    <Images size={17} />
                    Show all photos
                </button>

            </div>

            <p className="gallery-disclaimer">
                Illustrative gallery. Images may not depict the same property.
            </p>

            {activeImage !== null && (

                <div
                    className="gallery-lightbox"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Property image gallery"
                    onKeyDown={(event) => {
                        if (event.key === "Escape") {
                            closeGallery();
                        }

                        if (event.key === "ArrowLeft") {
                            changeImage(-1);
                        }

                        if (event.key === "ArrowRight") {
                            changeImage(1);
                        }
                    }}
                >

                    <button
                        type="button"
                        className="lightbox-close"
                        onClick={closeGallery}
                        aria-label="Close gallery"
                        autoFocus
                    >
                        <X size={25} />
                    </button>

                    <button
                        type="button"
                        className="lightbox-arrow"
                        onClick={() => changeImage(-1)}
                        aria-label="Previous image"
                    >
                        <ChevronLeft size={28} />
                    </button>

                    <div className="lightbox-content">

                        <img
                            src={images[activeImage]}
                            alt={`${property.title} illustrative image ${activeImage + 1}`}
                            referrerPolicy="no-referrer"
                            onError={(event) => {
                                handlePropertyImageError(event, property);
                            }}
                        />

                        <p>
                            {activeImage + 1} / {images.length}
                        </p>

                    </div>

                    <button
                        type="button"
                        className="lightbox-arrow"
                        onClick={() => changeImage(1)}
                        aria-label="Next image"
                    >
                        <ChevronRight size={28} />
                    </button>

                </div>

            )}

        </>
    );
}

export default PropertyGallery;