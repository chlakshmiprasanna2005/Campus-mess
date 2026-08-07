/**
 * Live Queue / Wait-Time Calculator
 * ----------------------------------
 * This is the heart of the "no WebSockets" real-time feel. Instead of pushing
 * events over a socket, we recompute a fresh estimate on every poll request
 * and let the frontend hook re-fetch it every ~10s (see hooks/useLiveQueue.js
 * and routes/queueRoutes.js for the SSE variant).
 *
 * Logic:
 *  1. Pull every order currently in "preparing" and everything still
 *     "pending" (queued but not started).
 *  2. Each order's own prep time = sum(item.prepTimeMinutes * item.quantity),
 *     since bigger orders realistically take the kitchen longer.
 *  3. We assume the kitchen has a fixed number of parallel "stations"
 *     (default 1, configurable) that work through PREPARING orders first,
 *     then PENDING ones, in FIFO order.
 *  4. A new order placed right now would have to wait for its own turn in
 *     that pipeline -> we simulate that with a simple bin-packing over
 *     `kitchenStations` timelines and return the max completion time as the
 *     "current wait if you order now" estimate.
 */

const DEFAULT_PREP_TIME = Number(process.env.DEFAULT_PREP_TIME_MINUTES) || 6;

const orderPrepMinutes = (order) => {
  return order.items.reduce((sum, item) => {
    const per = item.prepTimeMinutes || DEFAULT_PREP_TIME;
    return sum + per * item.quantity;
  }, 0);
};

/**
 * @param {Array} activeOrders - orders with status 'preparing' or 'pending', oldest first
 * @param {Number} kitchenStations - how many orders the kitchen can cook in parallel
 * @returns {Object} queue stats
 */
const calculateLiveQueue = (activeOrders, kitchenStations = 1) => {
  const preparing = activeOrders.filter((o) => o.status === 'preparing');
  const pending = activeOrders.filter((o) => o.status === 'pending');

  // Each "station" tracks when it becomes free. Orders already preparing get
  // a head start based on how long they've already been cooking.
  const stationFreeAt = new Array(Math.max(kitchenStations, 1)).fill(0);

  // Seed stations with in-progress orders (remaining time only)
  preparing.forEach((order, idx) => {
    const totalMinutes = orderPrepMinutes(order);
    const elapsedMinutes = order.preparingAt
      ? (Date.now() - new Date(order.preparingAt).getTime()) / 60000
      : 0;
    const remaining = Math.max(totalMinutes - elapsedMinutes, 1);
    const stationIdx = idx % stationFreeAt.length;
    stationFreeAt[stationIdx] = Math.max(stationFreeAt[stationIdx], remaining);
  });

  // Queue up pending orders FIFO onto whichever station frees up first
  pending.forEach((order) => {
    const minutes = orderPrepMinutes(order);
    const soonestStation = stationFreeAt.indexOf(Math.min(...stationFreeAt));
    stationFreeAt[soonestStation] += minutes;
  });

  const estimatedWaitMinutes = Math.ceil(Math.max(...stationFreeAt, 0));

  return {
    activePreparingCount: preparing.length,
    activePendingCount: pending.length,
    totalActiveOrders: preparing.length + pending.length,
    kitchenStations,
    estimatedWaitMinutes,
    generatedAt: new Date().toISOString(),
  };
};

module.exports = { calculateLiveQueue, orderPrepMinutes, DEFAULT_PREP_TIME };
