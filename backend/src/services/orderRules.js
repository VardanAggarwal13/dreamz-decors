/*
 * What an admin may do with an order. Statuses are the ones the admin screen
 * uses: pending, paid, shipped, delivered, cancelled, refunded.
 */
const NEXT = {
  pending: ['paid', 'shipped', 'delivered', 'cancelled'],
  confirmed: ['shipped', 'delivered', 'cancelled'],
  processing: ['shipped', 'delivered', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: ['shipped'], // to undo a wrong click
  cancelled: [],
  failed: ['cancelled'],
  expired: ['cancelled'],
  refunded: [],
  partially_refunded: ['shipped', 'delivered'],
};

export const nextStatuses = (order) => [
  ...(NEXT[order.orderStatus] || []),
  ...(order.paymentStatus === 'captured' ? ['refunded'] : []),
];

const MONEY_MOVED = ['captured', 'authorized', 'refund_initiated', 'refunded', 'partially_refunded'];
const SENT = ['shipped', 'delivered'];

// Records of money taken or goods sent are kept.
export const canDelete = (order) =>
  !MONEY_MOVED.includes(order.paymentStatus) &&
  !SENT.includes(order.orderStatus) &&
  !SENT.includes(order.fulfillmentStatus);

export const withRules = (order) => ({ ...order, nextStatuses: nextStatuses(order), canDelete: canDelete(order) });
