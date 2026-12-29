/*
 * Public catalogue responses kept in memory, so a visitor does not wait on the
 * database. Emptied by any request that changes data; scripts that write to the
 * database directly show up after TTL_MS at the latest. One API instance only.
 */
const TTL_MS = 5 * 60 * 1000;
const MAX_ENTRIES = 300; // search terms make the number of URLs unbounded

const store = new Map();
let generation = 0;

const clear = () => {
  generation += 1;
  store.clear();
};

/** Put on public GET routes only: the response is shared by every visitor. */
export function cached(req, res, next) {
  const key = req.originalUrl;
  const hit = store.get(key);
  if (hit && hit.expires > Date.now()) {
    if (hit.cacheControl) res.set('Cache-Control', hit.cacheControl);
    return res.type('json').send(hit.body);
  }

  const startedAt = generation;
  const json = res.json.bind(res);
  res.json = (payload) => {
    // Not stored if something changed while this response was being built.
    if (res.statusCode === 200 && startedAt === generation) {
      if (store.size >= MAX_ENTRIES) store.delete(store.keys().next().value);
      store.set(key, {
        body: JSON.stringify(payload),
        cacheControl: res.get('Cache-Control'),
        expires: Date.now() + TTL_MS,
      });
    }
    return json(payload);
  };
  next();
}

// A visitor's own cart, wishlist and notifications are not part of the catalogue.
const PERSONAL = /^\/api\/(cart|wishlist|notifications)/;

export function clearCacheOnWrite(req, res, next) {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !PERSONAL.test(req.originalUrl)) {
    clear();
    res.on('finish', clear);
  }
  next();
}
