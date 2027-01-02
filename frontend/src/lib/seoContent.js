/*
 * Search titles, descriptions and headings. Read by the pages AND by
 * scripts/prerender.mjs, so keep this file free of imports.
 */
export const HOME_META = {
  title: 'Gold Foil Wall Art & Canvas Paintings Online | DreamzDecors',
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
    title: 'Gold Foil Religious Wall Art & Sikh Paintings | DreamzDecors',
    heading: 'Religious Wall Art & Canvas Paintings',
    intro: [
      'Bring devotional art into your prayer room, living room or entrance. The collection includes Sikh paintings of the Golden Temple (Sri Harmandir Sahib), Guru Nanak Dev Ji, Guru Ram Das Ji, Guru Tegh Bahadur Ji, Guru Gobind Singh Ji and Baba Deep Singh Ji, along with Hindu devotional art of Ganesha, Lakshmi, Durga, Hanuman, Rama, Vishnu and Radha Krishna.',
      'Sizes start at 18×24 inches and go up to 108×60 inches. Choose a Black, Antique or Stretched frame on sizes up to 48×60 and 60×36, or order without a frame.',
    ],
    description:
      'Golden Temple, Sikh Guru and Hindu devotional paintings with gold foil work. Sizes 18×24" to 108×60", framed or unframed.',
  },
  'wall-art': {
    title: 'Canvas Wall Paintings for Living Room | DreamzDecors',
    heading: 'Canvas Wall Art & Paintings',
    intro: [
      'Landscape and abstract canvas paintings for living rooms, bedrooms and offices: mountain lakes, forests, coastlines, desert skies and gold-toned abstracts.',
      'Pick a size to suit your wall, from 18×24 to 108×60 inches, with or without a frame.',
    ],
    description:
      'Landscape, nature and abstract canvas paintings for living rooms and bedrooms. Framed or unframed sizes up to 108×60". Delivered across India.',
  },
  'gallery-sets': {
    title: '3 Piece Wall Art Sets Online | DreamzDecors',
    heading: '3 Piece Wall Art Sets',
    intro: [
      'Each set is three canvases that continue one scene across the wall. They work well above a sofa, a bed or a console table, where a single painting would look small.',
    ],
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

/* The /gold-foil-wall-art page. */
export const GOLD_FOIL = {
  title: 'Gold Foil Wall Art & Paintings Online | DreamzDecors',
  heading: 'Gold Foil Wall Art & Paintings',
  description:
    'Sikh and Hindu devotional paintings finished with gold foil work. Choose your size and frame. Delivered across India.',
  blurb: 'Devotional artworks finished with gold foil work, in sizes from 18×24 to 108×60 inches.',
  sections: [
    {
      title: 'What gold foil adds',
      text: 'Gold foil work gives parts of the artwork a metallic gold finish. It catches the light as you move past, which flat printed colour does not.',
    },
    {
      title: 'Where to hang it',
      text: 'A prayer room, living room or entrance suits these pieces. Light falling from a lamp or window at an angle shows the foil well. Keep it away from harsh direct sun, damp walls and kitchen steam.',
    },
    {
      title: 'How to care for it',
      text: 'Dust gently with a soft, dry cloth. Do not use water, sprays or cleaners, and do not rub the foil.',
    },
    {
      title: 'Sizes and frames',
      text: 'Order without a frame, or with a Black, Antique or Stretched frame on sizes up to 48×60 and 60×36 inches.',
    },
  ],
};

export const hasGoldFoil = (product) => /gold[- ]foil/i.test(product?.description || '');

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

  let name = product.title;
  if (hasGoldFoil(product)) name += /canvas/i.test(name) ? ' with Gold Foil' : ' – Gold Foil Painting';

  return { title: `${name} | DreamzDecors`, description: `${sentence} ${offer}` };
}
