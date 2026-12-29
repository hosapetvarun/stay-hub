import {
    Sparkles,
    Tent,
    Umbrella,
    Home,
    Building2,
    Mountain,
    Trees,
    Gem,
    Eye,
    TreePine,
    Waves,
    Heart
} from "lucide-react";

const categories = [
    { name: "All stays", icon: Sparkles },
    { name: "Cabins", icon: Tent },
    { name: "Beachfront", icon: Umbrella },
    { name: "Villas", icon: Home },
    { name: "Apartments", icon: Building2 },
    { name: "Mountains", icon: Mountain },
    { name: "Countryside", icon: Trees },
    { name: "Luxury", icon: Gem },
    { name: "Amazing views", icon: Eye },
    { name: "Treehouses", icon: TreePine },
    { name: "Lakefront", icon: Waves },
    { name: "Saved", icon: Heart }
];

function CategoryBar({ selectedCategory, onCategoryChange }) {
    return (
        <div
            className="categories"
            id="categories"
            role="group"
            aria-label="Property categories"
        >
            {categories.map((category) => {
                const Icon = category.icon;
                const active = selectedCategory === category.name;

                return (
                    <button
                        type="button"
                        key={category.name}
                        className={`category ${active ? "active" : ""}`}
                        aria-pressed={active}
                        onClick={() => onCategoryChange(category.name)}
                    >
                        <Icon size={16} strokeWidth={2} aria-hidden="true" />
                        {category.name}
                    </button>
                );
            })}
        </div>
    );
}

export default CategoryBar;
