// Generates a short, readable daily token like "A-014" for the counter.
// Not cryptographically unique - just meant to be easy to shout across a canteen.
const Order = require('../models/Order');

const generateTokenNumber = async () => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const countToday = await Order.countDocuments({ createdAt: { $gte: startOfDay } });
  const serial = countToday + 1;
  const letter = String.fromCharCode(65 + (Math.floor(serial / 100) % 26)); // rolls A -> Z every 100 tokens
  const padded = String(serial % 100 || serial).padStart(3, '0');
  return `${letter}-${padded}`;
};

module.exports = generateTokenNumber;
