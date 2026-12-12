window.FOOD_CATALOG = {
  categories: [
    { id: "all", label: "All Dishes", icon: "🍽️" },
    { id: "pizza", label: "Artisan Pizzas", icon: "🍕" },
    { id: "bowls", label: "Harvest Bowls", icon: "🥗" },
    { id: "burgers", label: "Gourmet Burgers", icon: "🍔" },
    { id: "pasta", label: "Handmade Pasta", icon: "🍝" },
    { id: "curry", label: "Chef Curries", icon: "🍛" },
    { id: "desserts", label: "Desserts", icon: "🍫" },
    { id: "drinks", label: "Craft Drinks", icon: "🍵" }
  ],

  dietaryFilters: [
    { id: "vegetarian", label: "Vegetarian" },
    { id: "high-protein", label: "High Protein" },
    { id: "gluten-free", label: "Gluten-Free" },
    { id: "spicy", label: "Spicy" }
  ],

  promoCodes: {
    FRESH15: { type: "percent", value: 15, label: "15% off (FRESH15)" },
    FREEDEL: { type: "free_delivery", value: 0, label: "Free Delivery (FREEDEL)" }
  },

  bundles: [
    {
      id: "bundle-duo",
      title: "Chef's Dinner Duo",
      description: "Burrata Pizza + Truffle Tagliatelle + 2 Craft Drinks",
      price: 36.0,
      compareAt: 44.0,
      image: "assets/images/hero-feast.jpg",
      badge: "Save $8",
      itemsText: "Wood-Fired Burrata Pizza, Black Truffle Tagliatelle & Matcha/Yuzu Duo"
    },
    {
      id: "bundle-bowl-box",
      title: "Clean Power Lunch",
      description: "Miso Salmon Bowl + Mediterranean Mezze + Yuzu Spritz",
      price: 29.5,
      compareAt: 35.5,
      image: "assets/images/salmon-bowl.jpg",
      badge: "Save $6",
      itemsText: "Miso-Glazed Salmon Bowl, Halloumi Mezze Bowl & Sparkling Yuzu"
    },
    {
      id: "bundle-comfort",
      title: "Weekend Comfort Feast",
      description: "Double Wagyu Burger + Butter Chicken & Naan + Dark Chocolate Tart",
      price: 42.0,
      compareAt: 50.0,
      image: "assets/images/wagyu-burger.jpg",
      badge: "Save $8",
      itemsText: "Double Wagyu Smash, Herb Butter Chicken & Salted Chocolate Tart"
    }
  ],

  dishes: [
    {
      id: "burrata-margherita",
      name: "Wood-Fired Burrata Margherita",
      category: "pizza",
      price: 18.5,
      rating: 4.9,
      reviews: 412,
      prepMinutes: 18,
      calories: 760,
      image: "assets/images/pizza-burrata.jpg",
      badge: "Bestseller",
      highlight: true,
      dietary: ["vegetarian"],
      description: "72-hour fermented sourdough crust blistered in an 850°F stone oven with San Marzano tomatoes, creamy pugliese burrata, and sweet basil.",
      options: {
        label: "Crust Style",
        choices: [
          { name: "Classic Sourdough", delta: 0 },
          { name: "Thin & Crispy", delta: 0 },
          { name: "Gluten-Free Cauliflower", delta: 2.5 }
        ]
      },
      addons: [
        { id: "hot-honey", name: "Calabrian Chili Hot Honey Drizzle", price: 1.75 },
        { id: "prosciutto", name: "24-Month Prosciutto di Parma", price: 4.0 },
        { id: "extra-burrata", name: "Extra Whole Burrata Ball", price: 4.5 }
      ]
    },
    {
      id: "miso-salmon-bowl",
      name: "Seared Miso Salmon Harvest Bowl",
      category: "bowls",
      price: 19.75,
      rating: 4.9,
      reviews: 328,
      prepMinutes: 14,
      calories: 620,
      image: "assets/images/salmon-bowl.jpg",
      badge: "Chef Special",
      highlight: true,
      dietary: ["high-protein", "gluten-free"],
      description: "Wild Atlantic salmon glazed with white miso over warm sushi rice, ripe avocado, steamed edamame, pickled radish, and toasted nori.",
      options: {
        label: "Base Grain",
        choices: [
          { name: "Seasoned Sushi Rice", delta: 0 },
          { name: "Organic Quinoa & Greens", delta: 1.0 },
          { name: "Cauliflower Rice", delta: 1.5 }
        ]
      },
      addons: [
        { id: "extra-salmon", name: "Extra Seared Salmon Fillet", price: 6.5 },
        { id: "spicy-mayo", name: "Yuzu Kosho Spicy Aioli", price: 1.0 },
        { id: "soft-egg", name: "6-Minute Soy Marinated Egg", price: 2.25 }
      ]
    },
    {
      id: "wagyu-smash-burger",
      name: "Double Wagyu Smash & Truffle Fries",
      category: "burgers",
      price: 21.0,
      rating: 4.8,
      reviews: 519,
      prepMinutes: 16,
      calories: 940,
      image: "assets/images/wagyu-burger.jpg",
      badge: "Fan Favorite",
      highlight: false,
      dietary: ["high-protein"],
      description: "Two lacy-edged American wagyu patties, aged Vermont cheddar, sherry caramelized onions, and house umami sauce on toasted brioche with rosemary fries.",
      options: {
        label: "Doneness & Bun",
        choices: [
          { name: "Toasted Brioche Bun", delta: 0 },
          { name: "Iceberg Lettuce Wrap (GF)", delta: 0 },
          { name: "Triple Patty Upgrade", delta: 5.0 }
        ]
      },
      addons: [
        { id: "smoked-bacon", name: "Thick-Cut Applewood Bacon", price: 3.0 },
        { id: "fried-egg", name: "Pasture-Raised Fried Egg", price: 2.0 },
        { id: "truffle-dip", name: "Black Garlic Truffle Dip", price: 1.5 }
      ]
    },
    {
      id: "black-truffle-pasta",
      name: "Black Truffle Wild Mushroom Tagliatelle",
      category: "pasta",
      price: 22.5,
      rating: 4.9,
      reviews: 274,
      prepMinutes: 17,
      calories: 710,
      image: "assets/images/truffle-pasta.svg",
      badge: "Artisan Pasta",
      highlight: true,
      dietary: ["vegetarian"],
      description: "Fresh egg-yolk tagliatelle tossed in roasted chanterelle butter, black winter truffle cream, 24-month Parmigiano Reggiano, and lemon thyme.",
      options: {
        label: "Portion Size",
        choices: [
          { name: "Regular Entrée", delta: 0 },
          { name: "Generous Feast (+40%)", delta: 5.5 }
        ]
      },
      addons: [
        { id: "grilled-chicken", name: "Herb-Roasted Chicken Breast", price: 4.75 },
        { id: "shaved-truffle", name: "Extra Shaved Black Truffle", price: 6.0 },
        { id: "garlic-sourdough", name: "2 Slices Charred Garlic Sourdough", price: 3.25 }
      ]
    },
    {
      id: "herb-butter-chicken",
      name: "Charred Herb Butter Chicken & Garlic Naan",
      category: "curry",
      price: 18.95,
      rating: 4.8,
      reviews: 360,
      prepMinutes: 20,
      calories: 820,
      image: "assets/images/butter-chicken.jpg",
      badge: "Slow Simmered",
      highlight: false,
      dietary: ["high-protein", "spicy"],
      description: "Tandoor-charred free-range chicken simmered in velvety heirloom tomato fenugreek gravy, served with blistered garlic naan and saffron basmati.",
      options: {
        label: "Spice Level",
        choices: [
          { name: "Mild & Creamy", delta: 0 },
          { name: "Medium Warmth", delta: 0 },
          { name: "Chef's Fiery Chili", delta: 0 }
        ]
      },
      addons: [
        { id: "extra-naan", name: "Extra Blistered Garlic Naan", price: 3.5 },
        { id: "mango-chutney", name: "House Spiced Mango Chutney", price: 1.5 },
        { id: "cucumber-raita", name: "Cooling Mint Cucumber Raita", price: 2.0 }
      ]
    },
    {
      id: "mediterranean-mezze",
      name: "Grilled Halloumi & Mezze Quinoa Bowl",
      category: "bowls",
      price: 16.25,
      rating: 4.7,
      reviews: 198,
      prepMinutes: 12,
      calories: 540,
      image: "assets/images/mezze-salad.svg",
      badge: "Light & Crisp",
      highlight: false,
      dietary: ["vegetarian", "gluten-free"],
      description: "Seared Cypriot halloumi, spiced crispy chickpeas, tri-color quinoa, pomegranate jewels, Kalamata olives, and roasted lemon tahini dressing.",
      options: {
        label: "Protein Style",
        choices: [
          { name: "Grilled Halloumi", delta: 0 },
          { name: "Crispy Herb Falafel (Vegan)", delta: 0 },
          { name: "Halloumi + Falafel Combo", delta: 3.5 }
        ]
      },
      addons: [
        { id: "avocado-half", name: "Sliced Hass Avocado", price: 2.5 },
        { id: "warm-pita", name: "Warm Za'atar Pita Wedges", price: 2.25 }
      ]
    },
    {
      id: "salted-chocolate-tart",
      name: "Salted Dark Chocolate Ganache Tart",
      category: "desserts",
      price: 9.75,
      rating: 4.9,
      reviews: 289,
      prepMinutes: 8,
      calories: 430,
      image: "assets/images/chocolate-tart.svg",
      badge: "Pastry Chef",
      highlight: false,
      dietary: ["vegetarian"],
      description: "70% single-origin Valrhona dark chocolate ganache set in a crisp cocoa sablé crust, finished with Maldon sea salt flakes and fresh raspberries.",
      options: {
        label: "Serving",
        choices: [
          { name: "Single Slice", delta: 0 },
          { name: "Double Date Box (2 Slices)", delta: 8.25 }
        ]
      },
      addons: [
        { id: "vanilla-cream", name: "Madagascar Vanilla Bean Chantilly", price: 1.5 },
        { id: "espresso-shot", name: "Side Espresso Pour-Over", price: 2.5 }
      ]
    },
    {
      id: "ceremonial-matcha-yuzu",
      name: "Ceremonial Iced Matcha & Yuzu Spritz",
      category: "drinks",
      price: 6.75,
      rating: 4.8,
      reviews: 215,
      prepMinutes: 5,
      calories: 140,
      image: "assets/images/craft-drinks.jpg",
      badge: "House Craft",
      highlight: false,
      dietary: ["vegetarian", "gluten-free"],
      description: "Choose first-harvest Uji ceremonial matcha whisked over creamy oat milk, or a sparkling Japanese yuzu citrus spritz with crushed rosemary.",
      options: {
        label: "Beverage Choice",
        choices: [
          { name: "Iced Uji Matcha Oat Latte", delta: 0 },
          { name: "Sparkling Yuzu Rosemary Spritz", delta: 0 },
          { name: "Both Drinks (Duo Pack)", delta: 5.5 }
        ]
      },
      addons: [
        { id: "honey-boba", name: "Brown Sugar Tapioca Pearls", price: 1.5 },
        { id: "collagen", name: "Organic Vanilla Syrup", price: 0.75 }
      ]
    }
  ]
};
