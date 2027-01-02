/*
 * The first screen of each pre-built page, shown until the app's JavaScript
 * takes over. It copies the look of the React components (same classes, same
 * image URLs) so the change-over is hardly visible. Used by
 * scripts/prerender.mjs; it lives in src/ so Tailwind generates these classes.
 * When the header, hero, product card or product page change, update this too.
 */
import { DESKTOP_QUERY, heroDesktop, heroMobile, productMain } from './imageSets.js';
import { cldTransform, cldSrcSet } from './cloudinary.js';

export const esc = (value = '') =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const inr = (value) => `₹${Number(value).toLocaleString('en-IN')}`;

function header({ announcement, menu }) {
  const messages = announcement?.enabled ? announcement.messages || [] : [];
  const bar = messages.length
    ? `<div class="overflow-hidden border-b border-hairline/70 bg-bone-muted py-2.5"><div class="flex w-max whitespace-nowrap">${messages
        .map((m) => `<span class="mx-4 text-[0.6875rem] uppercase tracking-[0.28em] text-ink-muted">${esc(m)}</span>`)
        .join('')}</div></div>`
    : '';
  const links = menu.map((item) => `<a class="nav-link" href="${esc(item.href)}">${esc(item.label)}</a>`).join('');
  return `${bar}<header class="border-b border-ink/8 bg-bone"><div class="container-page relative flex h-20 items-center justify-between gap-6 lg:gap-8"><span class="w-5 lg:hidden"></span><a href="/" class="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center lg:static lg:translate-x-0 lg:translate-y-0 lg:-ml-3 lg:flex-none"><img src="/logo.webp" alt="DreamzDecors" class="h-12 w-auto max-w-none object-contain sm:h-16 lg:h-[4.5rem]" /></a><nav class="hidden flex-1 items-center justify-center gap-8 lg:flex xl:gap-10">${links}</nav><span class="w-20 lg:flex-none"></span></div><div class="h-[3.875rem] border-t border-hairline/60 lg:hidden"></div></header>`;
}

export const page = (chrome, content) =>
  `<div class="flex min-h-screen flex-col bg-bone text-ink">${header(chrome)}<main class="flex flex-1 flex-col">${content}</main></div>`;

function card(product, withImage) {
  const image = withImage && product.images?.[0]?.url;
  const options = { width: 480, height: 600, crop: 'fill', gravity: 'auto' };
  const img = image
    ? `<img src="${esc(cldTransform(image, options))}" srcset="${esc(cldSrcSet(image, { ...options, widths: [240, 360, 480, 720] }) || '')}" sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 23vw" alt="${esc(product.title)}" width="480" height="600" class="h-full w-full object-cover" />`
    : '';
  const from = product.variants?.some((v) => v.size) ? '<span class="mr-1 text-[0.75rem] font-medium text-ink-muted">From</span>' : '';
  return `<a href="/product/${esc(product.slug)}" class="flex flex-col overflow-hidden rounded-2xl border border-hairline/70 bg-bone-soft"><span class="block aspect-[4/5] w-full overflow-hidden bg-bone-muted">${img}</span><span class="block p-3.5 sm:p-4"><span class="line-clamp-2 font-display text-[0.875rem] font-semibold leading-snug text-ink sm:text-[0.9375rem]">${esc(product.title)}</span><span class="mt-2 block text-[0.875rem] font-bold text-ink sm:text-[1.0625rem]">${from}${inr(product.price)}</span></span></a>`;
}

// Only the cards on the first screen get a picture: the rest would delay it.
export const grid = (products, imageCount = 0) =>
  `<div class="grid grid-cols-2 items-stretch gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">${products
    .map((p, i) => card(p, i < imageCount))
    .join('')}</div>`;

export function homeScreen(hero, products) {
  const mobile = heroMobile(hero.image);
  const desktop = heroDesktop(hero.image);
  const frame = 'relative aspect-[4/5] w-full overflow-hidden border border-hairline/70 bg-bone-soft';
  // <picture> so that only the image for this screen is downloaded.
  const picture = `<picture><source media="${DESKTOP_QUERY}" srcset="${esc(desktop.srcSet || desktop.src)}" sizes="${desktop.sizes}" /><img src="${esc(mobile.src)}" srcset="${esc(mobile.srcSet || '')}" sizes="${mobile.sizes}" alt="Framed canvas artwork displayed in a living room" fetchpriority="high" class="h-full w-full object-cover object-[center_38%] lg:object-[center_12%]" /></picture>`;
  const button = 'flex min-h-12 items-center justify-center rounded-full px-2 py-2 text-center text-[0.75rem] font-semibold uppercase leading-tight tracking-[0.04em] sm:flex-none sm:px-8 sm:text-sm';
  return `<section class="border-b border-hairline/60 bg-bone"><div class="container-page py-section-sm"><div class="grid grid-cols-1 items-center gap-7 sm:gap-9 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12"><div class="flex flex-col"><div class="flex items-center gap-3"><span class="eyebrow-gold">${esc(hero.eyebrow)}</span><span class="gold-rule"></span></div><h1 class="mt-3.5 font-display text-3xl font-bold leading-[1.02] text-ink sm:text-5xl sm:leading-[0.96] lg:text-[4.25rem]">${esc(hero.titleLead)} <span class="text-gold-shimmer">${esc(hero.titleHighlight)}</span>${(hero.titleRest || [])
    .map((line) => `<br class="hidden sm:inline" /> <span class="text-ink/60">${esc(line)}</span>`)
    .join('')}</h1><p class="mt-3 max-w-lg text-xs leading-relaxed text-ink-soft sm:mt-4 sm:text-sm sm:leading-7">${esc(hero.description)}</p><div class="mt-4 lg:hidden"><div class="${frame} max-h-[26.25rem] rounded-2xl">${picture}</div></div><div class="mt-5 grid auto-cols-fr grid-flow-col gap-2 sm:mt-6 sm:flex sm:gap-3"><a href="/shop" class="${button} bg-gold-deep text-bone">${esc(hero.primaryCta?.label)}</a><a href="/shop?sort=bestselling" class="${button} border border-hairline text-ink">${esc(hero.secondaryCta?.label)}</a></div></div><div class="hidden lg:block"><div class="${frame} max-h-[35rem] rounded-3xl">${picture}</div></div></div></div></section><div class="container-page py-10">${grid(products)}</div>`;
}

// `categories: null` leaves out the category chips.
export const listScreen = ({ heading, blurb, categories, products, intro = [] }) =>
  `<div class="border-b border-hairline/60 py-7 text-center sm:py-9"><div class="container-page"><p class="eyebrow-gold">Handcrafted in India</p><h1 class="mt-2 font-display text-2xl leading-tight text-ink sm:text-3xl lg:text-4xl">${esc(heading)}</h1><p class="mx-auto mt-2.5 max-w-md text-xs leading-relaxed text-ink-soft sm:text-sm">${esc(blurb)}</p></div></div>${categories
    ? `<div class="border-b border-hairline/60 py-2.5"><div class="container-page scrollbar-hide flex gap-2 overflow-x-auto">${[{ slug: 'shop', title: 'All' }, ...categories]
        .map((c) => `<a href="/${esc(c.slug)}" class="shrink-0 whitespace-nowrap rounded-full border border-hairline px-3.5 py-1 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-ink-soft">${esc(c.title)}</a>`)
        .join('')}</div></div>`
    : ''}<div class="container-page py-section-sm"><h2 class="sr-only">Artworks</h2>${grid(products, 4)}<div class="mx-auto mt-10 max-w-2xl space-y-3 text-center text-sm leading-7 text-ink-soft">${intro
    .map((text) => `<p>${esc(text)}</p>`)
    .join('')}<a href="/size-guide" class="inline-block py-1 font-semibold text-gold-deep underline">See the size guide</a></div></div>`;

export function productScreen(product) {
  const image = product.images?.[0]?.url;
  const main = image && productMain(image);
  const category = product.category;
  const crumbs = `<nav class="flex items-center gap-1.5 text-xs text-ink-muted"><a href="/">Home</a><span>›</span><a href="/shop">Collections</a>${category ? `<span>›</span><a href="/${esc(category.slug)}" class="text-ink-soft">${esc(category.title)}</a>` : ''}</nav>`;
  const gallery = `<div class="flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-2xl border border-hairline/80 bg-[#F5F2EB] p-2 shadow-sm sm:p-4">${
    main
      ? `<img src="${esc(main.src)}" srcset="${esc(main.srcSet || '')}" sizes="${main.sizes}" alt="${esc(product.title)}" fetchpriority="high" class="h-full w-full object-contain" />`
      : ''
  }</div>`;
  return `<div class="container-page py-section-sm">${crumbs}<div class="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12"><div class="lg:col-span-6">${gallery}</div><div class="space-y-5 lg:col-span-6 lg:pl-2"><div><span class="text-[0.75rem] font-bold uppercase tracking-[0.24em] text-gold-deep">${esc(category?.title || '')}</span><h1 class="mt-1 font-display text-2xl font-bold leading-tight text-ink sm:text-3xl lg:text-4xl">${esc(product.title)}</h1></div><div class="rounded-2xl border border-hairline/80 bg-bone-soft p-4 sm:p-5"><span class="font-display text-3xl font-bold text-ink sm:text-4xl">${inr(product.price)}</span><p class="mt-1.5 text-xs text-ink-muted">Inclusive of all taxes · Free Express Delivery across India</p></div><p class="text-sm leading-relaxed text-ink-soft">${esc(product.description || '')}</p></div></div></div>`;
}

export const textScreen = ({ heading, intro, body = '', width = 'max-w-3xl' }) =>
  `<div class="container-page ${width} py-section-sm"><h1 class="font-display text-3xl text-ink sm:text-4xl">${esc(heading)}</h1><p class="mt-3 text-sm leading-7 text-ink-soft">${esc(intro)}</p><div class="space-y-3 text-sm leading-7 text-ink-soft">${body}</div></div>`;
