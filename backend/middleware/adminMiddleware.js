const { protect, authorize } = require('./auth');

const adminOnly = [protect, authorize('admin')];

module.exports = adminOnly;