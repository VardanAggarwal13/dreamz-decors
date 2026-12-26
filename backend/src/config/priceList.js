/*
 * The client's price list for single artworks (INR, sizes in inches).
 * Black and Stretched are the Antique price less 10%. `null` means that
 * size is not sold with that frame. Read by the seed and by
 * scripts/applyPriceList.js; gallery sets and bundles are priced separately.
 */
export const FRAMES = [
  { key: 'withoutFrame', label: 'Without Frame', sku: 'WF' },
  { key: 'blackFrame', label: 'Black Frame', sku: 'BF' },
  { key: 'antiqueFrame', label: 'Antique Frame', sku: 'AF' },
  { key: 'stretchedFrame', label: 'Stretched Frame', sku: 'SF' },
];

// [size, without, black, antique, stretched]
export const PRICE_LIST = [
  ['18x24', 1600, 2700, 3000, 2700],
  ['20x30', 2600, 4050, 4500, 4050],
  ['24x36', 3000, 5220, 5800, 5220],
  ['30x40', 3600, 7020, 7800, 7020],
  ['30x48', 4200, 8010, 8900, 8010],
  ['36x48', 4900, 9360, 10400, 9360],
  ['48x60', 7800, 15750, 17500, 15750],
  ['60x36', 6600, 11790, 13100, 11790],
  ['72x36', 7200, null, null, null],
  ['72x48', 9600, null, null, null],
  ['84x48', 12000, null, null, null],
  ['96x48', 14000, null, null, null],
  ['96x60', 16800, null, null, null],
  ['108x60', 19100, null, null, null],
].map(([size, withoutFrame, blackFrame, antiqueFrame, stretchedFrame]) => ({
  size,
  withoutFrame,
  blackFrame,
  antiqueFrame,
  stretchedFrame,
}));

export const BASE_PRICE = Math.min(...PRICE_LIST.map((row) => row.withoutFrame));

/**
 * All size/frame variants for one product. A variant that already exists keeps
 * its _id, stock, sku and image; only its price is replaced.
 */
export function buildVariants(productSlug, existing = [], defaultStock = 50) {
  const key = (size, frame) => `${size}|${frame}`;
  const current = new Map(existing.map((v) => [key(v.size, v.frame), v]));

  return PRICE_LIST.flatMap((row) =>
    FRAMES.filter((frame) => row[frame.key] != null).map((frame) => {
      const old = current.get(key(row.size, frame.label));
      const { mrp, ...kept } = old || {};
      return {
        sku: `${productSlug}-${row.size}-${frame.sku}`.toUpperCase(),
        stock: defaultStock,
        ...kept,
        size: row.size,
        frame: frame.label,
        price: row[frame.key],
      };
    })
  );
}
