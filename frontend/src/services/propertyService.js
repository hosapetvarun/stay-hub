import api from "./api";

const demoTreehouseProperties = [
    {
        id: 1001,
        title: "Treehouse Retreat",
        description:
            "A secluded illustrated treehouse escape surrounded by forest canopy and mountain air.",
        location: "Wayanad",
        city: "Wayanad",
        country: "India",
        category: "Treehouses",
        property_type: "Treehouse",
        nightly_price: 7800,
        max_guests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        featured: 0,
        check_in_time: "14:00:00",
        check_out_time: "11:00:00",
        house_rules:
            "Demonstration listing. Please respect the surrounding forest and local wildlife.",
        demo: true,
        images: [
            {
                image_url:
                    "/property-fallbacks/forest-cabin.jpg",
                is_cover: 1
            }
        ],
        amenities: [
            { name: "Wi-Fi" },
            { name: "Forest surroundings" },
            { name: "Private deck" }
        ]
    },
    {
        id: 1002,
        title: "Forest Canopy Hideaway",
        description:
            "A peaceful illustrated hideaway high among the trees, with forest views and cosy interiors.",
        location: "Coorg",
        city: "Coorg",
        country: "India",
        category: "Treehouses",
        property_type: "Treehouse",
        nightly_price: 9200,
        max_guests: 6,
        bedrooms: 3,
        beds: 3,
        bathrooms: 2,
        featured: 1,
        check_in_time: "15:00:00",
        check_out_time: "11:00:00",
        house_rules:
            "Demonstration listing. Please keep the natural surroundings clean and undisturbed.",
        demo: true,
        images: [
            {
                image_url:
                    "/property-fallbacks/mountain-cabin.jpg",
                is_cover: 1
            }
        ],
        amenities: [
            { name: "Wi-Fi" },
            { name: "Mountain surroundings" },
            { name: "Private deck" },
            { name: "Coffee essentials" }
        ]
    }
];

export function normalizeProperty(property) {
    const coverImage = Array.isArray(property.images)
        ? property.images.find((image) =>
            Boolean(image?.is_cover)
        ) || property.images[0]
        : null;

    return {
        ...property,

        location: `${property.location}, ${property.city}, ${property.country}`,

        type: property.property_type,

        price: Number(property.nightly_price),

        guests: Number(property.max_guests),

        image:
            typeof coverImage?.image_url === "string"
                ? coverImage.image_url.trim()
                : "",

        featured: Boolean(property.featured),

        rating:
            typeof property.rating === "number"
                ? property.rating
                : null,

        reviews:
            Number(property.reviews) || 0,

        amenities: property.amenities || []
    };
}

export async function fetchProperties() {
    const response = await api.get("/properties");

    if (
        response.data?.success !== true ||
        !Array.isArray(response.data.data)
    ) {
        throw new Error("Invalid property API response");
    }

    return [
        ...response.data.data.map(normalizeProperty),
        ...demoTreehouseProperties.map(normalizeProperty)
    ];
}

export async function fetchPropertyById(id) {
    const demoProperty = demoTreehouseProperties.find(
        (property) =>
            String(property.id) === String(id)
    );

    if (demoProperty) {
        return normalizeProperty(demoProperty);
    }

    const response = await api.get(`/properties/${id}`);

    if (
        response.data?.success !== true ||
        !response.data.data
    ) {
        throw new Error("Invalid property API response");
    }

    return normalizeProperty(response.data.data);
}