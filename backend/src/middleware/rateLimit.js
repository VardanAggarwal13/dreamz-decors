import rateLimit from 'express-rate-limit';

/**
 * Per-visitor API limit. In production every request arrives through
 * Cloudflare and Render, so the socket address is the proxy's: keying on it
 * would make all visitors share one limit.
 */
export const createApiLimiter = ({ max = 600 } = {}) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.headers['cf-connecting-ip'] || req.ip,
  });
