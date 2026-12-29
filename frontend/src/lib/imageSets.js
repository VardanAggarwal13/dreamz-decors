/*
 * Sources for the images that decide page speed. Read by the components AND by
 * scripts/prerender.mjs, which preloads them: the URLs must be identical, so
 * change them here only. Keep this file importable by plain Node.
 */
import { cldTransform, cldSrcSet } from './cloudinary.js';

export const HERO_FALLBACK_IMAGE =
  'https://res.cloudinary.com/pla77unx/image/upload/v1790006432/dreamzdecors/products/ten-gurus-handcrafted-art.jpg';

export const DESKTOP_QUERY = '(min-width: 1024px)';

export const heroMobile = (image) => ({
  src: cldTransform(image, { width: 800, height: 1000, gravity: 'auto' }),
  srcSet: cldSrcSet(image, { widths: [360, 480, 720, 800], aspectRatio: 4 / 5, gravity: 'auto' }),
  sizes: '(max-width: 640px) calc(100vw - 2rem), 80vw',
  width: 800,
  height: 1000,
});

export const heroDesktop = (image) => ({
  src: cldTransform(image, { width: 1000, height: 1250, gravity: 'north' }),
  srcSet: cldSrcSet(image, { widths: [640, 960, 1200], aspectRatio: 4 / 5, gravity: 'north' }),
  sizes: '50vw',
  width: 1000,
  height: 1250,
});

export const productMain = (image) => ({
  src: cldTransform(image, { width: 1200, height: 1500, crop: 'limit' }),
  srcSet: cldSrcSet(image, { widths: [600, 900, 1200, 1800], width: 1200, height: 1500, crop: 'limit' }),
  sizes: '(max-width: 1024px) 100vw, 50vw',
});
