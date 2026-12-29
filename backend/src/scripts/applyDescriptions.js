/*
 * Adds config/descriptions.js to the product descriptions.
 *   node src/scripts/applyDescriptions.js            preview
 *   node src/scripts/applyDescriptions.js --apply    write (backup first)
 */
import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Product from '../models/Product.js';
import '../models/Category.js';
import { EXTRA, NO_GOLD_FOIL } from '../config/descriptions.js';

const apply = process.argv.includes('--apply');
const area = (s) => s.split('x').reduce((a, b) => a * Number(b), 1);
const inches = (s) => `${s.replace('x', '×')} inches`;

function sizeLine(variants = []) {
  const framed = variants.filter((v) => v.size && v.frame && v.frame !== 'Without Frame');
  const all = [...new Set(variants.map((v) => v.size).filter(Boolean))].sort((a, b) => area(a) - area(b));
  if (!framed.length || all.length < 2) return '';
  const names = [...new Set(framed.map((v) => v.frame))];
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names.at(-1)}` : names[0];
  const biggest = [...new Set(framed.map((v) => v.size))].sort((a, b) => area(a) - area(b)).at(-1);
  return `Choose from ${inches(all[0])} to ${inches(all.at(-1))}, unframed or with ${list} (framed sizes up to ${inches(biggest)}).`;
}

await connectDB();
const products = await Product.find({ isActive: true }).populate('category', 'slug');
const changes = [];
for (const p of products) {
  const extra = EXTRA[p.slug];
  if (!extra) {
    console.log(`no text for: ${p.slug}`);
    continue;
  }
  if (p.description.includes(extra)) continue; // already applied
  const foil =
    p.category?.slug === 'religious' && !NO_GOLD_FOIL.includes(p.slug) && !/gold foil/i.test(p.description)
      ? 'Finished with gold foil work.'
      : '';
  const next = [p.description.trim(), extra, foil, sizeLine(p.variants)].filter(Boolean).join(' ');
  changes.push({ id: p._id, slug: p.slug, before: p.description, after: next, foil: !!foil });
}

for (const c of changes) console.log(`\n${c.slug}\n  ${c.after}`);
console.log(`\n${changes.length} descriptions to update; gold foil line added to ${changes.filter((c) => c.foil).length}.`);

if (apply && changes.length) {
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../backups');
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, `descriptions-${Date.now()}.json`);
  await fs.writeFile(file, JSON.stringify(changes.map(({ id, slug, before }) => ({ id, slug, description: before })), null, 2));
  for (const c of changes) await Product.updateOne({ _id: c.id }, { description: c.after });
  console.log(`Updated. Previous text saved to ${file}`);
} else if (!apply) {
  console.log('Preview only. Nothing was written.');
}
await mongoose.disconnect();
