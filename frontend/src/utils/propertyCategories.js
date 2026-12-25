export const CATEGORY_LABELS = [
    "All stays",
    "Beachfront",
    "Cabins",
    "Mountains",
    "Amazing views",
    "Countryside",
    "Luxury",
    "Apartments",
    "Villas",
    "Treehouses",
    "Lakefront"
];

export function propertyMatchesCategory(property, selectedCategory) {
    if (
        !selectedCategory ||
        selectedCategory === "All stays"
    ) {
        return true;
    }

    const category = String(property.category || "").toLowerCase();
    const type = String(
        property.type || property.property_type || ""
    ).toLowerCase();
    const text = [
        category,
        type,
        property.title,
        property.location,
        property.description
    ].filter(Boolean).join(" ").toLowerCase();

    switch (selectedCategory) {
        case "Beachfront":
            return (
                category === "beach" ||
                /\b(beach|coast|coastal|goa|candolim|vagator|alibaug)\b/.test(text)
            );

        case "Cabins":
            return (
                category === "cottage" ||
                type === "cottage" ||
                /\b(cabin|cottage)\b/.test(text)
            );

        case "Mountains":
            return (
                category === "mountains" ||
                /\b(mountain|himalayan|hill|manali|shimla|leh|coorg)\b/.test(text)
            );

        case "Amazing views":
            return /\b(view|views|sunset|valley|panorama|panoramic|skyline)\b/.test(text);

        case "Countryside":
            return (
                category === "homestay" ||
                category === "heritage" ||
                /\b(countryside|coffee|tea estate|plantation|heritage|coorg|munnar)\b/.test(text)
            );

        case "Luxury":
            return (
                category === "resort" ||
                category === "villa" ||
                type === "villa" ||
                /\b(luxury|premium|spa|resort)\b/.test(text)
            );

        case "Apartments":
            return (
                category === "apartment" ||
                category === "city" ||
                type === "apartment"
            );

        case "Villas":
            return (
                category === "villa" ||
                type === "villa"
            );

        case "Treehouses":
            return (
                category === "treehouses" ||
                type === "treehouse" ||
                /\b(treehouse|tree house|canopy)\b/.test(text)
            );

        case "Lakefront":
            return /\b(lake|lakeside|river|riverside|waterfront|udaipur)\b/.test(text);

        default:
            return false;
    }
}
