import {
    Waves,
    Trees,
    Mountain,
    Eye,
    Leaf,
    Gem,
    Building2,
    House,
    TreePine,
    Sailboat,
    LayoutGrid,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import { useRef } from "react";

const categories = [
    {
        name: "All stays",
        icon: LayoutGrid
    },
    {
        name: "Beachfront",
        icon: Waves
    },
    {
        name: "Cabins",
        icon: Trees
    },
    {
        name: "Mountains",
        icon: Mountain
    },
    {
        name: "Amazing views",
        icon: Eye
    },
    {
        name: "Countryside",
        icon: Leaf
    },
    {
        name: "Luxury",
        icon: Gem
    },
    {
        name: "Apartments",
        icon: Building2
    },
    {
        name: "Villas",
        icon: House
    },
    {
        name: "Treehouses",
        icon: TreePine
    },
    {
        name: "Lakefront",
        icon: Sailboat
    }
];

function CategoryBar({
    selectedCategory,
    onCategoryChange
}) {
    const scrollRef = useRef(null);

    function scrollCategories(direction) {
        scrollRef.current?.scrollBy({
            left: direction * 300,
            behavior: "smooth"
        });
    }

    return (
        <div className="categories-wrapper">

            <button
                type="button"
                className="category-arrow"
                aria-label="Scroll categories left"
                onClick={() => scrollCategories(-1)}
            >
                <ChevronLeft size={19} />
            </button>

            <div
                ref={scrollRef}
                className="categories-scroll"
                aria-label="Property categories"
            >
                {categories.map((category) => {
                    const Icon = category.icon;

                    const active =
                        selectedCategory === category.name;

                    return (
                        <button
                            type="button"
                            key={category.name}
                            className={`category-item ${active ? "selected" : ""
                                }`}
                            aria-pressed={active}
                            onClick={() =>
                                onCategoryChange(category.name)
                            }
                        >
                            <Icon size={24} strokeWidth={1.6} />

                            <span>
                                {category.name}
                            </span>

                        </button>
                    );
                })}
            </div>

            <button
                type="button"
                className="category-arrow"
                aria-label="Scroll categories right"
                onClick={() => scrollCategories(1)}
            >
                <ChevronRight size={19} />
            </button>

        </div>
    );
}

export default CategoryBar;