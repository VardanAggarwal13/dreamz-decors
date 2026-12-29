import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import { toNodeHandler } from 'better-auth/node';

import { auth } from './config/auth.js';
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import { razorpayWebhook } from './controllers/paymentController.js';
import reviewRoutes from './routes/reviewRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import accountRoutes from './routes/accountRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { createApiLimiter } from './middleware/rateLimit.js';
import { clearCacheOnWrite } from './middleware/responseCache.js';

const app = express();

// Behind one reverse proxy in production (Render), so req.ip is the visitor's.
app.set('trust proxy', 1);

// CLIENT_URL may be a comma-separated list (e.g. apex + www) so both origins
// pass CORS. Trailing slashes are stripped to match the browser's Origin header.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(cookieParser());

// ⚠️ Better Auth must be mounted BEFORE express.json() — it parses its own body.
// Handles /api/auth/* (sign-in, sign-up, social, session, password reset, …).
app.all('/api/auth/*', toNodeHandler(auth));

// Ahead of the webhook, so a payment also empties the catalogue cache.
app.use(clearCacheOnWrite);

// ⚠️ The Razorpay webhook must also be mounted BEFORE express.json(): its
// signature is an HMAC over the exact raw bytes Razorpay sent, so the body must
// stay an unparsed Buffer. It sits ahead of the rate limiter too — Razorpay's
// retries must never be throttled.
app.post('/api/payments/webhook', express.raw({ type: '*/*' }), razorpayWebhook);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(compression());
app.use(mongoSanitize());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev', { skip: (req) => req.url === '/api/health' }));
}

app.use('/api', createApiLimiter());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'dreamzdecors-api', time: new Date().toISOString() });
});

app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/contact', contactRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
