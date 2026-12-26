import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Review from "../models/Review.js";
import { buildVariants, BASE_PRICE } from "../config/priceList.js";

const categories = [
  {
    title: "Wall Art",
    slug: "wall-art",
    blurb: "Hand-curated canvases for living rooms, bedrooms and studios.",
    image: {
      url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521489/dreamzdecors/editorial/collection-wall-art-v1.webp",
    },
    order: 1,
  },
  {
    title: "Gallery Sets",
    slug: "gallery-sets",
    blurb: "Curated pairings and triptychs for a more finished wall.",
    image: {
      url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521490/dreamzdecors/editorial/collection-gallery-sets-v1.webp",
    },
    order: 2,
  },
  {
    title: "Skate Decks",
    slug: "skateboards",
    blurb: "Limited-run art decks. Mount them. Ride them. Up to you.",
    image: {
      url: "https://res.cloudinary.com/pla77unx/image/upload/v1790043148/dreamzdecors/banners/religious-art-collection-banner-v2.jpg",
    },
    order: 3,
  },
  {
    title: "Bundles",
    slug: "bundles",
    blurb: "Best-value sets for gifting and quick room refreshes.",
    image: {
      url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521488/dreamzdecors/categories/bundles-banner-v1.webp",
    },
    order: 4,
  },
];

const productsByCategory = {
  "wall-art": [
    {
      title: "Midnight Bloom Canvas",
      badge: null,
      tags: ["bedroom", "abstract", "portrait"],
      description:
        "An abstract dark bloom on premium artist canvas — deep, moody tones with gold detailing.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790006432/dreamzdecors/products/ten-gurus-handcrafted-art.jpg",
          alt: "Midnight Bloom Canvas",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790006408/dreamzdecors/products/lord-ganesha-handcrafted-relief-art.jpg",
          alt: "Midnight Bloom Canvas — styled",
        },
      ],
    },
    {
      title: "Golden Serenity Canvas",
      badge: null,
      tags: ["living-room", "abstract", "gold"],
      description:
        "Warm gold tones and fluid abstract forms — designed for living rooms that should feel finished.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790006430/dreamzdecors/products/golden-temple-handcrafted-art.jpg",
          alt: "Golden Serenity Canvas",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521489/dreamzdecors/editorial/collection-wall-art-v1.webp",
          alt: "Golden Serenity Canvas — room view",
        },
      ],
    },
    {
      title: "Horizon Drift Canvas",
      badge: null,
      tags: ["living-room", "nature", "landscape"],
      description:
        "A calming landscape in muted earthy tones — quiet, premium, ready to anchor any wall.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521490/dreamzdecors/editorial/collection-gallery-sets-v1.webp",
          alt: "Horizon Drift Canvas",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790043148/dreamzdecors/banners/religious-art-collection-banner-v2.jpg",
          alt: "Horizon Drift Canvas — room view",
        },
      ],
    },
    {
      title: "Ocean Stillness Canvas",
      badge: null,
      tags: ["bedroom", "nature", "blue"],
      description:
        "Cool blues and soft whites in a serene seascape — calm, understated, and enduringly elegant.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521488/dreamzdecors/categories/bundles-banner-v1.webp",
          alt: "Ocean Stillness Canvas",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790006432/dreamzdecors/products/ten-gurus-handcrafted-art.jpg",
          alt: "Ocean Stillness Canvas — room view",
        },
      ],
    },
    {
      title: "Ember Glow Canvas",
      badge: null,
      tags: ["dining", "abstract", "warm"],
      description:
        "Amber and rust gradients that bring warmth to dining rooms and hallways alike.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790006408/dreamzdecors/products/lord-ganesha-handcrafted-relief-art.jpg",
          alt: "Ember Glow Canvas",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790006430/dreamzdecors/products/golden-temple-handcrafted-art.jpg",
          alt: "Ember Glow Canvas — room view",
        },
      ],
    },
  ],
  "gallery-sets": [
    {
      title: "Studio Harmony Set",
      price: 4999,
      mrp: 5999,
      badge: "NEW",
      tags: ["gallery", "abstract", "bedroom"],
      description:
        "A curated pair of abstract pieces designed to work together effortlessly on any feature wall.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521489/dreamzdecors/editorial/collection-wall-art-v1.webp",
          alt: "Studio Harmony Set",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521490/dreamzdecors/editorial/collection-gallery-sets-v1.webp",
          alt: "Studio Harmony Set — room view",
        },
      ],
    },
    {
      title: "Soft Horizon Gallery Set",
      price: 3899,
      mrp: 4499,
      badge: "BEST",
      tags: ["gallery", "nature", "living-room"],
      description:
        "Three nature-inspired prints in a unified soft palette — ready to hang together from day one.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790043148/dreamzdecors/banners/religious-art-collection-banner-v2.jpg",
          alt: "Soft Horizon Gallery Set",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521488/dreamzdecors/categories/bundles-banner-v1.webp",
          alt: "Soft Horizon Gallery Set — room view",
        },
      ],
    },
    {
      title: "Monochrome Edit Set",
      price: 4499,
      mrp: 5499,
      badge: "NEW",
      tags: ["gallery", "office", "minimal"],
      description:
        "Bold compositions that bring editorial precision to offices and studies.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790006432/dreamzdecors/products/ten-gurus-handcrafted-art.jpg",
          alt: "Monochrome Edit Set",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790006408/dreamzdecors/products/lord-ganesha-handcrafted-relief-art.jpg",
          alt: "Monochrome Edit Set — room view",
        },
      ],
    },
  ],
  skateboards: [
    {
      title: "Pop Burst Skate Deck",
      price: 3499,
      mrp: 3999,
      badge: "LTD",
      tags: ["art-deck", "limited-edition"],
      description:
        "A limited-run art deck with hand-finished colour work. Mount it as wall art or ride it.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790006430/dreamzdecors/products/golden-temple-handcrafted-art.jpg",
          alt: "Pop Burst Skate Deck",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521489/dreamzdecors/editorial/collection-wall-art-v1.webp",
          alt: "Pop Burst Skate Deck — detail",
        },
      ],
    },
    {
      title: "Neon Streak Deck",
      price: 3799,
      mrp: 4299,
      badge: "LTD",
      tags: ["art-deck", "limited-edition", "neon"],
      description:
        "Vibrant neon strokes on a premium maple deck — a collector piece for any wall.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521490/dreamzdecors/editorial/collection-gallery-sets-v1.webp",
          alt: "Neon Streak Deck",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790043148/dreamzdecors/banners/religious-art-collection-banner-v2.jpg",
          alt: "Neon Streak Deck — detail",
        },
      ],
    },
  ],
  bundles: [
    {
      title: "Collector Wall Bundle",
      price: 5499,
      mrp: 6999,
      badge: "BEST",
      tags: ["bundle", "living-room", "gift"],
      description:
        "Our most-loved starter set — three complementary prints for an instant gallery-wall look.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521488/dreamzdecors/categories/bundles-banner-v1.webp",
          alt: "Collector Wall Bundle",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790006432/dreamzdecors/products/ten-gurus-handcrafted-art.jpg",
          alt: "Collector Wall Bundle — room view",
        },
      ],
    },
    {
      title: "Signature Pair Bundle",
      price: 4299,
      mrp: 4999,
      badge: "NEW",
      tags: ["bundle", "bedroom", "office"],
      description:
        "Two statement canvases in a matched edition — curated for bedrooms and home offices.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790006408/dreamzdecors/products/lord-ganesha-handcrafted-relief-art.jpg",
          alt: "Signature Pair Bundle",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790006430/dreamzdecors/products/golden-temple-handcrafted-art.jpg",
          alt: "Signature Pair Bundle — room view",
        },
      ],
    },
    {
      title: "Gold Foil Gift Bundle",
      price: 6999,
      mrp: 8499,
      badge: "BEST",
      tags: ["bundle", "gift", "gold", "living-room"],
      description:
        "Premium gold foil canvases gifted-boxed and ready to impress — our top gifting pick.",
      images: [
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521489/dreamzdecors/editorial/collection-wall-art-v1.webp",
          alt: "Gold Foil Gift Bundle",
        },
        {
          url: "https://res.cloudinary.com/pla77unx/image/upload/v1790521490/dreamzdecors/editorial/collection-gallery-sets-v1.webp",
          alt: "Gold Foil Gift Bundle — room view",
        },
      ],
    },
  ],
};

const slugify = (s) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-");

const reviews = [
  {
    author: "Priya S.",
    role: "Living room refresh",
    quote:
      "The gold foil finish feels far more premium than the price suggests. It completely changed the look of my drawing room.",
    rating: 5,
    order: 1,
  },
  {
    author: "Rahul K.",
    role: "Repeat buyer",
    quote:
      "Packaging was incredibly secure — bubble wrap, foam corners, the works. Arrived looking gallery-ready on the first try.",
    rating: 5,
    order: 2,
  },
  {
    author: "Ananya M.",
    role: "Interior designer, Pune",
    quote:
      "I recommend Dreamz Decor to clients who want a premium wall story without a luxury price tag. The quality is genuinely impressive.",
    rating: 5,
    order: 3,
  },
  {
    author: "Vikram T.",
    role: "Home office upgrade",
    quote:
      "Ordered the abstract canvas for my study. The colours are rich and the frame is solid. Delivery was faster than expected too.",
    rating: 5,
    order: 4,
  },
  {
    author: "Sneha R.",
    role: "Bedroom styling",
    quote:
      "Finally found an art brand that actually ships properly. No damage, no dents — and the piece itself is absolutely beautiful.",
    rating: 5,
    order: 5,
  },
  {
    author: "Arjun N.",
    role: "Hotel owner, Jaipur",
    quote:
      "We ordered 12 pieces for our boutique hotel lobby. Every single one arrived in perfect condition. Our guests always ask about them.",
    rating: 5,
    order: 6,
  },
  {
    author: "Deepika L.",
    role: "Gifted to parents",
    quote:
      "Gifted the gold foil Ganesha piece to my parents for their anniversary. My mother cried. Worth every rupee and more.",
    rating: 5,
    order: 7,
  },
  {
    author: "Rohan V.",
    role: "New apartment styling",
    quote:
      "As someone who just moved into their first home, this was the easiest way to make the walls feel intentional and put-together.",
    rating: 5,
    order: 8,
  },
];

const run = async () => {
  await connectDB();
  console.log("Clearing existing catalog...");
  await Category.deleteMany({});
  await Product.deleteMany({});
  await Review.deleteMany({});

  const catDocs = await Category.insertMany(categories);
  const catBySlug = Object.fromEntries(catDocs.map((c) => [c.slug, c]));

  const products = [];
  for (const [slug, list] of Object.entries(productsByCategory)) {
    for (const p of list) {
      const productSlug = slugify(p.title);
      const variants =
        slug === "wall-art" ? buildVariants(productSlug) : [];
      products.push({
        ...p,
        slug: productSlug,
        category: catBySlug[slug]._id,
        price: slug === "wall-art" ? BASE_PRICE : p.price,
        mrp: slug === "wall-art" ? undefined : p.mrp,
        variants,
        description:
          p.description ||
          "Premium giclée print on artist-grade canvas. Sustainably packaged. Ships in 7–10 days from our studio.",
        rating: 4.7 + Math.random() * 0.2,
        reviewsCount: Math.floor(Math.random() * 200) + 30,
        stock: 50,
        sales: Math.floor(Math.random() * 500),
        isActive: true,
        isFeatured: true,
      });
    }
  }
  await Product.insertMany(products);
  console.log(
    `Seeded ${catDocs.length} categories and ${products.length} products.`,
  );

  // Accounts are owned by Better Auth, so an admin can't be created here:
  // register on the site, then run `npm run make-admin -- <email>`.

  await Review.insertMany(reviews);
  console.log(`Seeded ${reviews.length} reviews.`);

  await mongoose.disconnect();
  console.log("Seed complete.");
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
