/*
 * Set every product's rating and review count from real reviews only.
 * Reviews themselves are not deleted.
 *
 *   node src/scripts/recalculateRatings.js            # dry run: shows what would change
 *   node src/scripts/recalculateRatings.js --apply    # backs up, then writes
 */
import 'dotenv/config';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Product from '../models/Product.js';
import { ratingFor } from '../services/reviewService.js';

const apply = process.argv.includes('--apply');
const backupDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../backups');

await connectDB();
const all = await Product.find().select('title rating reviewsCount').lean();

const operations = [];
for (const p of all) {
  const stats = await ratingFor(p._id);
  if (stats.rating === p.rating && stats.reviewsCount === p.reviewsCount) continue;
  console.log(`${p.title}: ${p.rating} (${p.reviewsCount}) -> ${stats.rating} (${stats.reviewsCount})`);
  operations.push({ updateOne: { filter: { _id: p._id }, update: { $set: stats } } });
}

console.log(`\n${operations.length} of ${all.length} products need changes.`);

if (apply && operations.length) {
  await mkdir(backupDir, { recursive: true });
  const file = path.join(backupDir, `ratings-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  await writeFile(file, JSON.stringify(all, null, 2));
  console.log(`Backup of ratings: ${file}`);
  const result = await Product.bulkWrite(operations);
  console.log(`Updated ${result.modifiedCount} products.`);
} else if (!apply) {
  console.log('Dry run only. Re-run with --apply to write.');
}
await mongoose.disconnect();
