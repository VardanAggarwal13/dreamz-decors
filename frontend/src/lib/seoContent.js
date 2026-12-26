/*
 * Search titles, descriptions and headings. Read by the pages AND by
 * scripts/prerender.mjs, so keep this file free of imports.
 */
export const HOME_META = {
  title: 'Wall Art & Canvas Paintings Online in India | DreamzDecors',
  heading: 'Wall Art & Canvas Paintings Online',
  description:
    'Shop religious wall art, canvas paintings and 3-piece gallery sets for Indian homes. Choose your size and frame. Insured pan-India delivery.',
};

export const SHOP_META = {
  title: 'Shop Canvas Paintings & Wall Art | DreamzDecors',
  heading: 'Our Collections',
  description:
    'Browse all canvas paintings, religious wall art and gallery sets from DreamzDecors. Framed and unframed sizes, delivered across India.',
};

export const CATEGORY_META = {
  religious: {
    title: 'Religious Wall Art & Sikh Paintings Online | DreamzDecors',
    heading: 'Religious Wall Art & Canvas Paintings',
    description:
      'Golden Temple, Sikh Guru and Hindu devotional canvas paintings. Choose from 18×24" to 108×60", framed or unframed. Delivered across India.',
  },
  'wall-art': {
    title: 'Canvas Wall Paintings for Living Room | DreamzDecors',
    heading: 'Canvas Wall Art & Paintings',
    description:
      'Landscape, nature and abstract canvas paintings for living rooms and bedrooms. Framed or unframed sizes up to 108×60". Delivered across India.',
  },
  'gallery-sets': {
    title: '3 Piece Wall Art Sets Online | DreamzDecors',
    heading: '3 Piece Wall Art Sets',
    description:
      'Framed sets of three canvas artworks, matched for a finished wall above a sofa or bed. Delivered across India.',
  },
};

export const PAGE_META = {
  about: {
    title: 'About Us: Wall Art Made in Amritsar | DreamzDecors',
    description:
      'How DreamzDecors makes its canvas wall art in Amritsar, Punjab: printing, texturing and framing for Indian homes.',
  },
  shipping: {
    title: 'Shipping & Delivery | DreamzDecors',
    description: 'Dispatch times, delivery timelines, tracking and packaging for DreamzDecors orders across India.',
  },
  faq: {
    title: 'FAQ: Sizes, Frames & Delivery | DreamzDecors',
    description: 'Answers about canvas artwork, frame options, orders, delivery and damage replacement.',
  },
  contact: {
    title: 'Contact Us | DreamzDecors',
    description: 'Reach DreamzDecors by phone, WhatsApp or email for artwork, sizing and order questions.',
  },
  terms: {
    title: 'Terms & Conditions | DreamzDecors',
    description: 'Terms of sale, payment, shipping and damage replacement for DreamzDecors.',
  },
};

export function categoryMeta(category) {
  if (!category) return SHOP_META;
  return (
    CATEGORY_META[category.slug] || {
      title: `${category.title} | DreamzDecors`,
      heading: category.title,
      description: category.blurb || SHOP_META.description,
    }
  );
}

/** `product` is an API product or a normalized one. */
export function productMeta(product) {
  const prices = (product.variants || []).filter((v) => v.size && v.price).map((v) => v.price);
  const price = prices.length ? Math.min(...prices) : product.price;
  const offer = `${prices.length ? 'Choose size and frame, from' : 'Price'} ₹${Number(price).toLocaleString('en-IN')}.`;

  const text = String(product.description || product.title).replace(/\s+/g, ' ').trim();
  const room = 155 - offer.length - 1;
  const lead = text.length > room ? `${text.slice(0, room - 1).replace(/\s+\S*$/, '')}…` : text;
  const sentence = /[.!?…]$/.test(lead) ? lead : `${lead}.`;

  return { title: `${product.title} | DreamzDecors`, description: `${sentence} ${offer}` };
}
