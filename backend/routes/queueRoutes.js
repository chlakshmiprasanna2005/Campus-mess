const express = require('express');
const Order = require('../models/Order');
const { calculateLiveQueue } = require('../utils/queueCalculator');

const router = express.Router();

const KITCHEN_STATIONS = Number(process.env.KITCHEN_STATIONS) || 1;

const fetchActiveOrders = () =>
  Order.find({ status: { $in: ['pending', 'preparing'] } }).sort({ placedAt: 1 });

// @desc    Plain HTTP polling endpoint - the simplest option.
//          Frontend hits this every ~10s with setInterval.
// @route   GET /api/queue/live
// @access  Public
router.get('/live', async (req, res, next) => {
  try {
    const activeOrders = await fetchActiveOrders();
    const stats = calculateLiveQueue(activeOrders, KITCHEN_STATIONS);
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

// @desc    Server-Sent Events stream - pushes an updated snapshot every few
//          seconds over a single long-lived connection. Alternative to
//          setInterval polling; the frontend hook can use either one.
// @route   GET /api/queue/stream
// @access  Public
router.get('/stream', async (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.flushHeaders?.();

  const sendSnapshot = async () => {
    try {
      const activeOrders = await fetchActiveOrders();
      const stats = calculateLiveQueue(activeOrders, KITCHEN_STATIONS);
      res.write(`data: ${JSON.stringify(stats)}\n\n`);
    } catch (err) {
      res.write(`event: error\ndata: ${JSON.stringify({ message: err.message })}\n\n`);
    }
  };

  await sendSnapshot(); // send one immediately so the UI isn't blank
  const intervalId = setInterval(sendSnapshot, 5000);

  req.on('close', () => {
    clearInterval(intervalId);
    res.end();
  });
});

module.exports = router;
