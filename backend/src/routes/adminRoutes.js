import { Router } from 'express';
import {
  overview,
  listCustomers,
  updateUserRole,
  listAllProducts,
  getPriceList,
  listAllCategories,
  listSubscribers,
  removeSubscriber,
  sendCampaign,
  previewCampaign,
  listPayments,
  listWebhookEvents,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/overview', overview);
router.get('/products', listAllProducts);
router.get('/price-list', getPriceList);
router.get('/categories', listAllCategories);
router.get('/customers', listCustomers);
router.patch('/customers/:id/role', updateUserRole);

router.get('/payments', listPayments);
router.get('/webhook-events', listWebhookEvents);

router.get('/newsletter', listSubscribers);
router.post('/newsletter/send', sendCampaign);
router.post('/newsletter/preview', previewCampaign);
router.delete('/newsletter/:id', removeSubscriber);

export default router;
