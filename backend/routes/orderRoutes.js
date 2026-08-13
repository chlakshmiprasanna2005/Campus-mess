const express = require("express");

const {
    placeOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    collectOrder
} = require("../controllers/orderController");

const {
    protect,
    authorize
} = require("../middleware/auth");

const router = express.Router();


// Student places an order
router.post(
    "/",
    protect,
    authorize("student"),
    placeOrder
);


// Student gets their own orders
router.get(
    "/mine",
    protect,
    authorize("student"),
    getMyOrders
);


// Admin gets all orders
router.get(
    "/",
    protect,
    authorize("admin"),
    getAllOrders
);


// Student/Admin gets one specific order
router.get(
    "/:id",
    protect,
    getOrderById
);


// Admin changes order status
router.patch(
    "/:id/status",
    protect,
    authorize("admin"),
    updateOrderStatus
);


// Student confirms that they collected
// an order that was marked ready
router.patch(
    "/:id/collect",
    protect,
    authorize("student"),
    collectOrder
);


module.exports = router;