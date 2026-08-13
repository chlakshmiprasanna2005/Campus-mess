const asyncHandler = require("../middleware/asyncHandler");
const Order = require("../models/Order");
const MenuItem = require("../models/Menu");
const generateTokenNumber = require("../utils/tokenNumber");

// Timestamp fields for each status
const STATUS_TIMESTAMP_FIELD = {
    preparing: "preparingAt",
    ready: "readyAt",
    collected: "collectedAt",
    cancelled: "cancelledAt"
};

// Allowed order status changes
const VALID_TRANSITIONS = {
    pending: ["preparing", "cancelled"],
    preparing: ["ready", "cancelled"],
    ready: ["collected"],
    collected: [],
    cancelled: []
};


// --------------------------------------------------
// PLACE ORDER
// POST /api/orders
// Student only
// --------------------------------------------------

const placeOrder = asyncHandler(async (req, res) => {

    const { items, notes } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
        res.status(400);
        throw new Error("Please select at least one menu item.");
    }

    const menuIds = items.map(
        (item) => item.menuItemId
    );

    const menuItems = await MenuItem.find({
        _id: { $in: menuIds }
    });

    const orderItems = [];
    let totalAmount = 0;

    for (const requestedItem of items) {

        const menu = menuItems.find(
            (item) =>
                item._id.toString() ===
                requestedItem.menuItemId
        );

        if (!menu) {
            res.status(404);
            throw new Error("Menu item not found.");
        }

        // Check availability
        if (!menu.isAvailable) {
            res.status(400);
            throw new Error(
                `${menu.name} is currently unavailable.`
            );
        }

        // Make sure quantity is valid
        const quantity = Math.max(
            1,
            Number(requestedItem.quantity) || 1
        );

        // Check daily stock
        if (
            menu.dailyStock !== null &&
            menu.dailyStock !== undefined &&
            menu.dailyStock < quantity
        ) {
            res.status(400);

            throw new Error(
                `Only ${menu.dailyStock} ${menu.name} left today.`
            );
        }

        // Store a snapshot of the menu item
        orderItems.push({
            menuItem: menu._id,
            name: menu.name,
            price: menu.price,
            prepTimeMinutes: menu.prepTimeMinutes,
            quantity
        });

        // Calculate total
        totalAmount +=
            menu.price * quantity;

        // Reduce stock
        if (
            menu.dailyStock !== null &&
            menu.dailyStock !== undefined
        ) {
            menu.dailyStock -= quantity;

            await menu.save();
        }
    }

    // Generate token number
    const tokenNumber =
        await generateTokenNumber();

    // Create order
    const order = await Order.create({
        student: req.user._id,
        items: orderItems,
        totalAmount,
        tokenNumber,
        notes: notes || ""
    });

    res.status(201).json({
        success: true,
        message: "Order placed successfully.",
        order
    });
});


// --------------------------------------------------
// GET MY ORDERS
// GET /api/orders/mine
// Student only
// --------------------------------------------------

const getMyOrders = asyncHandler(async (req, res) => {

    const orders = await Order.find({
        student: req.user._id
    }).sort({
        createdAt: -1
    });

    res.status(200).json({
        success: true,
        count: orders.length,
        orders
    });
});


// --------------------------------------------------
// GET SINGLE ORDER
// GET /api/orders/:id
// Student/Admin
// --------------------------------------------------

const getOrderById = asyncHandler(async (req, res) => {

    const order = await Order.findById(
        req.params.id
    ).populate(
        "student",
        "name email rollNumber phone"
    );

    if (!order) {
        res.status(404);
        throw new Error("Order not found.");
    }

    // Admin can view any order.
    // Student can only view their own order.
    if (
        req.user.role !== "admin" &&
        order.student._id.toString() !==
            req.user._id.toString()
    ) {
        res.status(403);

        throw new Error(
            "You are not authorized to view this order."
        );
    }

    res.status(200).json({
        success: true,
        order
    });
});


// --------------------------------------------------
// GET ALL ORDERS
// GET /api/orders
// Admin only
// --------------------------------------------------

const getAllOrders = asyncHandler(async (req, res) => {

    const filter = {};

    // Optional status filter
    //
    // Example:
    // /api/orders?status=pending,preparing

    if (req.query.status) {

        filter.status = {
            $in: req.query.status.split(",")
        };
    }

    const orders = await Order.find(filter)
        .populate(
            "student",
            "name rollNumber phone email"
        )
        .sort({
            placedAt: 1
        });

    res.status(200).json({
        success: true,
        count: orders.length,
        orders
    });
});


// --------------------------------------------------
// UPDATE ORDER STATUS
// PATCH /api/orders/:id/status
// Admin only
// --------------------------------------------------

const updateOrderStatus = asyncHandler(
    async (req, res) => {

        const { status } = req.body;

        if (!status) {
            res.status(400);
            throw new Error(
                "Please provide an order status."
            );
        }

        const order = await Order.findById(
            req.params.id
        );

        if (!order) {
            res.status(404);
            throw new Error(
                "Order not found."
            );
        }

        const allowedStatuses =
            VALID_TRANSITIONS[order.status] || [];

        if (
            !allowedStatuses.includes(status)
        ) {
            res.status(400);

            throw new Error(
                `Cannot change order status from "${order.status}" to "${status}".`
            );
        }

        // Update status
        order.status = status;

        // Update corresponding timestamp
        const timestampField =
            STATUS_TIMESTAMP_FIELD[status];

        if (timestampField) {
            order[timestampField] =
                new Date();
        }

        await order.save();

        res.status(200).json({
            success: true,
            message:
                `Order status changed to ${status}.`,
            order
        });
    }
);


// --------------------------------------------------
// COLLECT ORDER
// PATCH /api/orders/:id/collect
// Student only
// --------------------------------------------------

const collectOrder = asyncHandler(
    async (req, res) => {

        const order = await Order.findById(
            req.params.id
        );

        if (!order) {
            res.status(404);

            throw new Error(
                "Order not found."
            );
        }

        // Make sure this order belongs
        // to the logged-in student
        if (
            order.student.toString() !==
            req.user._id.toString()
        ) {
            res.status(403);

            throw new Error(
                "You are not authorized to update this order."
            );
        }

        // Student can collect only
        // when the kitchen marks it ready.
        if (order.status !== "ready") {
            res.status(400);

            throw new Error(
                "Only ready orders can be collected."
            );
        }

        // Mark as collected
        order.status = "collected";
        order.collectedAt = new Date();

        await order.save();

        res.status(200).json({
            success: true,
            message:
                "Order marked as collected.",
            order
        });
    }
);


// --------------------------------------------------
// EXPORT CONTROLLERS
// --------------------------------------------------

module.exports = {
    placeOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    collectOrder
};