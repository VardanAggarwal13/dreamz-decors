/*
 * Apply config/priceList.js to every single artwork in the database.
 *
 *   node src/scripts/applyPriceList.js            # dry run: shows what would change
 *   node src/scripts/applyPriceList.js --apply    # backs up, then writes
 *
 * Gallery sets and bundles are skipped: the list has no price for a set.
 */
import 'dotenv/config';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { buildVariants, BASE_PRICE } from '../config/priceList.js';

const SKIP_CATEGORIES = ['gallery-sets', 'bundles', 'skateboards'];
const apply = process.argv.includes('--apply');
const backupDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../backups');

await connectDB();
const skipIds = (await Category.find({ slug: { $in: SKIP_CATEGORIES } }).lean()).map((c) => String(c._id));
const all = await Product.find().lean();
const targets = all.filter((p) => !skipIds.includes(String(p.category)));

const operations = [];
for (const p of targets) {
  const variants = buildVariants(p.slug, p.variants);
  const before = new Map((p.variants || []).map((v) => [`${v.size}|${v.frame}`, v.price]));
  const after = new Set(variants.map((v) => `${v.size}|${v.frame}`));
  const repriced = variants.filter((v) => before.has(`${v.size}|${v.frame}`) && before.get(`${v.size}|${v.frame}`) !== v.price).length;
  const added = variants.filter((v) => !before.has(`${v.size}|${v.frame}`)).length;
  const removed = [...before.keys()].filter((k) => !after.has(k)).length;
  const headline = p.price !== BASE_PRICE || p.mrp != null;
  if (!repriced && !added && !removed && !headline) continue;

  console.log(`${p.title}: ${repriced} repriced, ${added} added, ${removed} removed` +
    (headline ? `, price ${p.price} -> ${BASE_PRICE}${p.mrp != null ? `, MRP ${p.mrp} cleared` : ''}` : ''));
  operations.push({
    updateOne: { filter: { _id: p._id }, update: { $set: { variants, price: BASE_PRICE }, $unset: { mrp: '' } } },
  });
}

console.log(`\n${operations.length} of ${targets.length} artworks need changes; ${all.length - targets.length} sets left untouched.`);

if (apply && operations.length) {
  await mkdir(backupDir, { recursive: true });
  const file = path.join(backupDir, `products-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  await writeFile(file, JSON.stringify(all, null, 2));
  console.log(`Backup of all products: ${file}`);
  const result = await Product.bulkWrite(operations);
  console.log(`Updated ${result.modifiedCount} products.`);
} else if (!apply) {
  console.log('Dry run only. Re-run with --apply to write.');
}
await mongoose.disconnect();
