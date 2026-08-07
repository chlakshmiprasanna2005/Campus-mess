const asyncHandler = require('../middleware/asyncHandler');
const Order = require('../models/Order');

const buildDateMatch = (from, to) => {
  const match = {};
  if (from || to) {
    match.createdAt = {};
    if (from) match.createdAt.$gte = new Date(from);
    if (to) match.createdAt.$lte = new Date(to);
  }
  return match;
};


const getPeakHours = asyncHandler(async (req, res) => {
  const { from, to } = req.query;

  const pipeline = [
    { $match: buildDateMatch(from, to) },
    {
      $group: {
        _id: { $hour: '$placedAt' },
        orderCount: { $sum: 1 },
        revenue: { $sum: '$totalAmount' },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        hour: '$_id',
        orderCount: 1,
        revenue: 1,
      },
    },
  ];

  const result = await Order.aggregate(pipeline);
  res.json(result);
});


const getPopularItems = asyncHandler(async (req, res) => {
  const { from, to, limit } = req.query;

  const pipeline = [
    { $match: buildDateMatch(from, to) },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.menuItem',
        name: { $first: '$items.name' },
        totalQuantity: { $sum: '$items.quantity' },
        totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        timesOrdered: { $sum: 1 },
      },
    },
    { $sort: { totalQuantity: -1 } },
    { $limit: Number(limit) || 10 },
    {
      $project: {
        _id: 0,
        menuItemId: '$_id',
        name: 1,
        totalQuantity: 1,
        totalRevenue: 1,
        timesOrdered: 1,
      },
    },
  ];

  const result = await Order.aggregate(pipeline);
  res.json(result);
});


const getFulfillmentTime = asyncHandler(async (req, res) => {
  const { from, to } = req.query;

  const pipeline = [
    {
      $match: {
        ...buildDateMatch(from, to),
        status: 'collected',
        collectedAt: { $ne: null },
      },
    },
    {
      $project: {
        totalMinutes: {
          $divide: [{ $subtract: ['$collectedAt', '$placedAt'] }, 60000],
        },
        prepMinutes: {
          $cond: [
            { $and: ['$preparingAt', '$readyAt'] },
            { $divide: [{ $subtract: ['$readyAt', '$preparingAt'] }, 60000] },
            null,
          ],
        },
        waitBeforePrepMinutes: {
          $cond: [
            '$preparingAt',
            { $divide: [{ $subtract: ['$preparingAt', '$placedAt'] }, 60000] },
            null,
          ],
        },
        pickupWaitMinutes: {
          $cond: [
            { $and: ['$readyAt', '$collectedAt'] },
            { $divide: [{ $subtract: ['$collectedAt', '$readyAt'] }, 60000] },
            null,
          ],
        },
      },
    },
    {
      $group: {
        _id: null,
        avgTotalMinutes: { $avg: '$totalMinutes' },
        avgPrepMinutes: { $avg: '$prepMinutes' },
        avgWaitBeforePrepMinutes: { $avg: '$waitBeforePrepMinutes' },
        avgPickupWaitMinutes: { $avg: '$pickupWaitMinutes' },
        sampleSize: { $sum: 1 },
      },
    },
    { $project: { _id: 0 } },
  ];

  const [result] = await Order.aggregate(pipeline);
  res.json(
    result || {
      avgTotalMinutes: 0,
      avgPrepMinutes: 0,
      avgWaitBeforePrepMinutes: 0,
      avgPickupWaitMinutes: 0,
      sampleSize: 0,
    }
  );
});


const getSummary = asyncHandler(async (req, res) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [todayStats] = await Order.aggregate([
    { $match: { createdAt: { $gte: startOfDay } } },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$totalAmount' },
      },
    },
  ]);

  const activeCounts = await Order.aggregate([
    { $match: { status: { $in: ['pending', 'preparing', 'ready'] } } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const counts = { pending: 0, preparing: 0, ready: 0 };
  activeCounts.forEach((c) => {
    counts[c._id] = c.count;
  });

  res.json({
    todayOrders: todayStats?.totalOrders || 0,
    todayRevenue: todayStats?.totalRevenue || 0,
    ...counts,
  });
});

module.exports = { getPeakHours, getPopularItems, getFulfillmentTime, getSummary };
