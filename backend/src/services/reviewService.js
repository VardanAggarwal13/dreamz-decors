import mongoose from 'mongoose';
import ProductReview from '../models/ProductReview.js';
import Product from '../models/Product.js';

// A review counts only if its author has an account: seeded sample reviews do not.
const realReviews = (productId) => [
  { $match: { product: new mongoose.Types.ObjectId(String(productId)) } },
  { $lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'author' } },
  { $match: { 'author.0': { $exists: true } } },
];

export const listReviews = (productId) =>
  ProductReview.aggregate([
    ...realReviews(productId),
    { $sort: { createdAt: -1 } },
    { $limit: 50 },
    { $project: { name: 1, rating: 1, title: 1, comment: 1, createdAt: 1 } },
  ]);

export async function ratingFor(productId) {
  const [agg] = await ProductReview.aggregate([
    ...realReviews(productId),
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return { rating: Math.round((agg?.avg || 0) * 10) / 10, reviewsCount: agg?.count || 0 };
}

export async function recomputeRating(productId) {
  const stats = await ratingFor(productId);
  await Product.findByIdAndUpdate(productId, stats);
  return stats;
}
