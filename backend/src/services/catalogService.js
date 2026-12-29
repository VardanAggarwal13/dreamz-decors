/*
 * The one place that decides what a cart/order line costs and how much of it is
 * in stock. The client only says WHICH product and options; never the price.
 */
import Product from '../models/Product.js';

// The storefront sends sizes as `20×30"` while products store `20x30`.
const sizeKey = (size) =>
  String(size ?? '')
    .toLowerCase()
    .replace(/[×*]/g, 'x')
    .replace(/["”]|inch(es)?|\s/g, '');
// Carts saved before the frame was renamed still carry the old name.
const RENAMED_FRAMES = { 'black / white frame': 'black frame' };
const frameKey = (frame) => {
  const key = String(frame ?? '').trim().toLowerCase();
  return RENAMED_FRAMES[key] || key;
};

// A product sold in sizes cannot be made or shipped until one is chosen.
export const needsSize = (product, options) => Boolean(product.variants?.some((v) => v.size) && !options?.size);

/**
 * Resolve a product + options ({ size, frame }) to its price and stock.
 * Mirrors the variant selection on the product page.
 *
 * @returns {{ price: number, stock: number, variantId?: any } | null}
 *   null when the chosen size/frame is not sold, so it is never billed at
 *   some other price.
 */
export function resolveLine(product, options) {
  const variants = product.variants || [];
  const size = sizeKey(options?.size);
  const frame = frameKey(options?.frame);

  // A variant with no stock of its own draws on the product's, as the product
  // page shows it.
  const from = (v) =>
    v.stock != null
      ? { price: v.price, stock: v.stock, variantId: v._id }
      : { price: v.price, stock: product.stock ?? 0 };

  if (!size && !frame) {
    const plain = variants.find((v) => !sizeKey(v.size) && !frameKey(v.frame));
    return plain ? from(plain) : { price: product.price, stock: product.stock ?? 0 };
  }

  const sameSize = size ? variants.filter((v) => sizeKey(v.size) === size) : variants;
  const exact = sameSize.find((v) => frameKey(v.frame) === frame);
  if (exact) return from(exact);

  // `frameOptions` are frame choices with no price of their own: they sell at
  // the price of the chosen size, but only for a size with no priced frames. A
  // size with a price list is sold in exactly the frames it lists.
  const framed = sameSize.some((v) => frameKey(v.frame));
  if (frame && !framed && (product.frameOptions || []).some((f) => frameKey(f) === frame)) {
    if (sameSize[0]) return from(sameSize[0]);
    if (!variants.length) return { price: product.price, stock: product.stock ?? 0 };
  }
  return null;
}

// Several cart lines can draw on the same stock (e.g. two frames of one size).
async function stockDemand(items) {
  const ids = items.map((i) => i.product?._id || i.product);
  const products = await Product.find({ _id: { $in: ids } }).lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const demand = new Map();

  for (const item of items) {
    const product = byId.get(String(item.product?._id || item.product));
    const line = product && resolveLine(product, item.options);
    if (!line) continue;
    const key = `${product._id}:${line.variantId || ''}`;
    const entry = demand.get(key) || {
      product: product._id,
      variantId: line.variantId,
      title: product.title,
      stock: line.stock,
      qty: 0,
    };
    entry.qty += item.qty;
    demand.set(key, entry);
  }
  return [...demand.values()];
}

const shortageMessage = ({ title, stock }) =>
  stock > 0 ? `Only ${stock} left in stock for "${title}"` : `"${title}" is out of stock`;

/** @returns {Promise<string|null>} why these items cannot be sold, if they cannot. */
export async function findShortage(items) {
  const short = (await stockDemand(items)).find((d) => d.qty > d.stock);
  return short ? shortageMessage(short) : null;
}

const adjust = ({ product, variantId, qty }, sign, onlyIfAvailable = false) => {
  const enough = onlyIfAvailable ? { stock: { $gte: qty } } : {};
  return variantId
    ? Product.updateOne(
        { _id: product, variants: { $elemMatch: { _id: variantId, ...enough } } },
        { $inc: { 'variants.$.stock': sign * qty } }
      )
    : Product.updateOne({ _id: product, ...enough }, { $inc: { stock: sign * qty } });
};

/**
 * Atomically take stock for these items.
 * @returns {{ taken: object[], shortages: string[] }} keep `taken` on the order
 *   so it can be given back exactly once.
 */
export async function takeStock(items) {
  const taken = [];
  const shortages = [];
  for (const line of await stockDemand(items)) {
    const res = await adjust(line, -1, true);
    if (res.modifiedCount) {
      taken.push({ product: line.product, variantId: line.variantId, qty: line.qty });
    } else {
      shortages.push(shortageMessage(line));
    }
  }
  return { taken, shortages };
}

export async function returnStock(taken = []) {
  for (const line of taken) await adjust(line, 1);
}
