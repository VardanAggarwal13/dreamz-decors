/**
 * Runs after `vite build`. Writes one static HTML file per public page (title,
 * description, canonical, structured data and readable content) plus
 * sitemap.xml, so crawlers don't depend on running the app. React replaces the
 * content of #root when it loads. No browser needed, so it works on Vercel.
 *
 * Unknown routes are served dist/app.html (see vercel.json): the untouched shell.
 *
 * Env: SEO_API_URL or VITE_API_URL (default: the production API), VITE_SITE_URL.
 * New products and price changes appear here on the next deploy.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  absoluteUrl,
  organizationSchema,
  websiteSchema,
  breadcrumbSchema,
  collectionSchema,
  productSchema,
  faqSchema,
} from '../src/lib/seo.js';
import { HOME_META, SHOP_META, PAGE_META, GOLD_FOIL, hasGoldFoil, categoryMeta, productMeta } from '../src/lib/seoContent.js';
import { SIZE_GUIDE } from '../src/lib/guides.js';
import { esc, page as screen, homeScreen, listScreen, productScreen, textScreen } from '../src/lib/shell.js';
import { listUrl } from '../src/lib/pageData.js';
import { contentPages, homeContent, navMenu as defaultMenu } from '../src/lib/siteContent.js';
import { DESKTOP_QUERY, HERO_FALLBACK_IMAGE, heroMobile, heroDesktop, productMain } from '../src/lib/imageSets.js';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const API = (process.env.SEO_API_URL || process.env.VITE_API_URL || 'https://api.dreamdecords.com/api').replace(/\/$/, '');

async function getJson(endpoint) {
  // The API may be waking from sleep, so allow it time.
  const res = await fetch(`${API}${endpoint}`, { signal: AbortSignal.timeout(90_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${endpoint}`);
  return res.json();
}

async function allProducts() {
  const items = [];
  for (let page = 1; ; page += 1) {
    const json = await getJson(`/products?limit=50&page=${page}`);
    items.push(...json.data);
    if (page >= (json.pages || 1)) return items;
  }
}

const preload = ({ srcSet, sizes }, media) =>
  srcSet
    ? `<link rel="preload" as="image" fetchpriority="high" imagesrcset="${esc(srcSet)}" imagesizes="${esc(sizes)}"${media ? ` media="${media}"` : ''} />`
    : '';

function render(template, { route, title, description, image, type = 'website', schema = [], heading, content, preloads = [], data }) {
  const url = absoluteUrl(route);
  const ogImage = absoluteUrl(image || DEFAULT_OG_IMAGE);
  const meta = (attr, name, content) =>
    (html) => html.replace(new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`), (_, a, b) => a + esc(content) + b);

  const head = [
    ...preloads.filter(Boolean),
    `<link rel="canonical" href="${esc(url)}" />`,
    ...schema.filter(Boolean).map(
      (block) =>
        `<script type="application/ld+json" data-seo="true">${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`
    ),
    ...(data ? [`<script type="application/json" id="page-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n    ');

  return [
    meta('name', 'description', description),
    meta('property', 'og:type', type),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', url),
    meta('property', 'og:image', ogImage),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', ogImage),
    (html) => html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`),
    (html) => html.replace('</head>', () => `  ${head}\n  </head>`),
    (html) => html.replace('<div id="root"></div>', () => `<div id="root">${content}</div>`),
  ].reduce((html, apply) => apply(html), template);
}

async function main() {
  let template = await readFile(path.join(DIST, 'index.html'), 'utf8');
  const sheet = template.match(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/);
  if (sheet) {
    const css = await readFile(path.join(DIST, sheet[1]), 'utf8');
    template = template.replace(sheet[0], () => `<style>${css}</style>`);
  }
  await writeFile(path.join(DIST, 'app.html'), template);

  let products = [];
  let categories = [];
  try {
    [products, categories] = await Promise.all([allProducts(), getJson('/categories').then((j) => j.data)]);
    categories = categories.filter((c) => c.isActive !== false);
  } catch (err) {
    console.warn(`[seo] API unavailable (${err.message}): building the fixed pages only. Redeploy to add products.`);
  }

  const content = (key) => getJson(`/content/${key}`).catch(() => null);
  const override = async (key) => (await content(key))?.data;
  const listData = async (category) => {
    const url = listUrl({ category });
    const body = await getJson(url).catch(() => null);
    return body && { url, body };
  };

  const homeContentResponse = await content('home');
  const homeOverride = homeContentResponse?.data;
  const hero = { ...homeContent.hero, ...(homeOverride?.hero || {}) };
  hero.image = hero.image || HERO_FALLBACK_IMAGE;

  // Header as the app draws it: announcement and menu come from the admin panel.
  const settings = (await getJson('/settings').catch(() => null))?.data;
  const chrome = {
    announcement: settings?.announcement,
    menu: (await override('navigation'))?.menu?.length ? (await override('navigation')).menu : defaultMenu,
  };
  const newest = products.slice(0, 12);
  const bestsellers = (await getJson('/products?sort=bestselling&limit=8').catch(() => null))?.data || newest.slice(0, 8);

  const pages = [
    {
      route: '/',
      data: homeContentResponse && { url: '/content/home', body: homeContentResponse },
      preloads: [
        preload(heroMobile(hero.image), `not all and ${DESKTOP_QUERY}`),
        preload(heroDesktop(hero.image), DESKTOP_QUERY),
      ],
      ...HOME_META,
      schema: [organizationSchema(), websiteSchema()],
      content: homeScreen(hero, bestsellers),
    },
    {
      route: '/shop',
      data: await listData(),
      ...SHOP_META,
      schema: [collectionSchema({ name: SHOP_META.title, path: '/shop', products })],
      // The first page only; every product is listed in the sitemap.
      content: listScreen({ heading: SHOP_META.heading, blurb: SHOP_META.description, categories, products: newest }),
    },
  ];

  for (const category of categories) {
    const items = products.filter((p) => p.category?.slug === category.slug);
    if (!items.length) continue;
    const meta = categoryMeta(category);
    const route = `/${category.slug}`;
    pages.push({
      route,
      ...meta,
      data: await listData(category.slug),
      image: category.image?.url,
      schema: [
        breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: category.title, path: route }]),
        collectionSchema({ name: meta.title, path: route, products: items }),
      ],
      content: listScreen({
        heading: meta.heading,
        blurb: category.blurb || meta.description,
        categories,
        products: items.slice(0, 12),
        intro: meta.intro,
      }),
    });
  }

  const foil = products.filter(hasGoldFoil);
  if (foil.length) {
    const route = '/gold-foil-wall-art';
    pages.push({
      route,
      ...GOLD_FOIL,
      data: { url: '/products?limit=100', body: { success: true, data: foil } },
      image: foil[0].images?.[0]?.url,
      schema: [
        breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Gold Foil Wall Art', path: route }]),
        collectionSchema({ name: GOLD_FOIL.title, path: route, products: foil }),
      ],
      content: listScreen({
        heading: GOLD_FOIL.heading,
        blurb: GOLD_FOIL.blurb,
        categories: null,
        products: foil.slice(0, 12),
        intro: GOLD_FOIL.sections.map((s) => s.text),
      }),
    });
  }

  pages.push({
    route: '/size-guide',
    ...SIZE_GUIDE,
    schema: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Size Guide', path: '/size-guide' }])],
    content: textScreen({
      width: 'max-w-6xl',
      heading: SIZE_GUIDE.heading,
      intro: SIZE_GUIDE.intro,
      body: `<table class="w-full text-left"><tr><th>Inches</th><th>Centimetres</th><th>Frame options</th></tr>${SIZE_GUIDE.sizes
        .map((r) => `<tr><td>${r.size}</td><td>${r.cm}</td><td>${esc(r.frames)}</td></tr>`)
        .join('')}</table>${SIZE_GUIDE.tips.map((t) => `<h2 class="font-display text-xl text-ink">${esc(t.title)}</h2><p>${esc(t.text)}</p>`).join('')}`,
    }),
  });

  for (const [key, meta] of Object.entries(PAGE_META)) {
    const page = (await override(key)) || contentPages[key];
    const faqs = key === 'faq' ? (page.sections || []).flatMap((s) => s.faqs || []) : [];
    const heading = page.title || meta.title.split(' | ')[0];
    pages.push({
      route: `/${key}`,
      ...meta,
      schema: faqs.length ? [faqSchema(faqs)] : [],
      content: textScreen({
        heading,
        intro: page.intro || meta.description,
        body: faqs.map((f) => `<h2 class="font-semibold text-ink">${esc(f.question)}</h2><p>${esc(f.answer)}</p>`).join(''),
      }),
    });
  }

  for (const p of products) {
    const route = `/product/${p.slug}`;
    const category = p.category?.slug;
    const image = p.images?.[0]?.url;
    // Same response the product page asks for (it has more fields than the list).
    const detail = await getJson(`/products/${p.slug}`).catch(() => null);
    pages.push({
      route,
      data: detail && { url: `/products/${p.slug}`, body: detail },
      ...productMeta(p),
      type: 'product',
      image,
      preloads: image ? [preload(productMain(image))] : [],
      schema: [
        productSchema({ ...p, category, categoryTitle: p.category?.title }),
        breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Shop', path: '/shop' },
          ...(category ? [{ name: p.category.title, path: `/${category}` }] : []),
          { name: p.title, path: route },
        ]),
      ],
      content: productScreen(p),
    });
  }

  for (const page of pages) {
    const file = path.join(DIST, page.route, 'index.html');
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, render(template, { ...page, content: screen(chrome, page.content) }));
  }

  const today = new Date().toISOString().slice(0, 10);
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...pages.map((page) => {
      const product = products.find((p) => `/product/${p.slug}` === page.route);
      const images = (product?.images || [])
        .map((i) => `<image:image><image:loc>${esc(i.url)}</image:loc></image:image>`)
        .join('');
      const modified = product?.updatedAt?.slice(0, 10) || today;
      return `  <url><loc>${esc(SITE_URL + page.route)}</loc><lastmod>${modified}</lastmod>${images}</url>`;
    }),
    '</urlset>',
    '',
  ].join('\n');
  await writeFile(path.join(DIST, 'sitemap.xml'), sitemap);

  // A plain summary of the shop for AI assistants.
  const link = (title, route, note) => `- [${title}](${absoluteUrl(route)})${note ? `: ${note}` : ''}`;
  const llms = [
    `# ${SITE_NAME}`,
    '',
    `> ${HOME_META.description}`,
    '',
    '## Shop',
    link('All wall art', '/shop', SHOP_META.description),
    ...(foil.length ? [link(GOLD_FOIL.heading, '/gold-foil-wall-art', GOLD_FOIL.description)] : []),
    ...categories.map((c) => link(c.title, `/${c.slug}`, c.blurb)),
    '',
    '## Artworks',
    ...products.map((p) => link(p.title, `/product/${p.slug}`)),
    '',
    '## Help',
    link('Size guide', '/size-guide'),
    ...Object.entries(PAGE_META).map(([key, meta]) => link(meta.title.split(' | ')[0], `/${key}`)),
    '',
  ].join('\n');
  await writeFile(path.join(DIST, 'llms.txt'), llms);

  // Product feed for Google Merchant Center. The price is the smallest unframed
  // size, which is what the product page shows first.
  const feed = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    '<channel>',
    `<title>${esc(SITE_NAME)}</title><link>${esc(SITE_URL)}</link><description>${esc(HOME_META.description)}</description>`,
    ...products
      .filter((p) => p.images?.[0]?.url)
      .map((p) =>
        [
          '<item>',
          `<g:id>${esc(p._id)}</g:id>`,
          `<g:title>${esc(p.title)}</g:title>`,
          `<g:description>${esc(p.description || p.title)}</g:description>`,
          `<g:link>${esc(`${SITE_URL}/product/${p.slug}`)}</g:link>`,
          `<g:image_link>${esc(p.images[0].url)}</g:image_link>`,
          `<g:availability>${p.stock > 0 ? 'in_stock' : 'out_of_stock'}</g:availability>`,
          `<g:price>${Number(p.price).toFixed(2)} INR</g:price>`,
          '<g:condition>new</g:condition>',
          `<g:brand>${esc(SITE_NAME)}</g:brand>`,
          '<g:identifier_exists>no</g:identifier_exists>',
          p.category?.title ? `<g:product_type>${esc(p.category.title)}</g:product_type>` : '',
          '<g:shipping><g:country>IN</g:country><g:price>0.00 INR</g:price></g:shipping>',
          '</item>',
        ].join('')
      ),
    '</channel>',
    '</rss>',
    '',
  ].join('\n');
  await writeFile(path.join(DIST, 'product-feed.xml'), feed);

  console.log(`[seo] ${SITE_NAME}: ${pages.length} pages and sitemap.xml written (${products.length} products).`);
}

// A failed SEO step must not block a deploy, but it must be visible in the log.
main().catch((err) => console.error(`[seo] FAILED: ${err.stack}`));
