/** The request the shop and category pages make for their first screen. */
export function listUrl({ category, sort = 'new', page = 1, search } = {}) {
  const sp = new URLSearchParams({ sort, page: String(page), limit: '12' });
  if (category) sp.set('category', category); // the API accepts the slug
  if (search) sp.set('q', search);
  return `/products?${sp}`;
}

/*
 * API response that scripts/prerender.mjs embeds in a page, so React can show it
 * without waiting for the request. The request still runs and replaces it.
 */
export function pageData(url) {
  if (typeof document === 'undefined') return null;
  try {
    const embedded = JSON.parse(document.getElementById('page-data')?.textContent || 'null');
    return embedded?.url === url ? embedded.body : null;
  } catch {
    return null;
  }
}
