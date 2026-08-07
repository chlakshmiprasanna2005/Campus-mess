const asyncHandler = require("../middleware/asyncHandler");
const Order = require("../models/Order");
const MenuItem = require("../models/Menu");
const generateTokenNumber = require("../utils/tokenNumber");

const STATUS_TIMESTAMP_FIELD = {
    preparing: "preparingAt",
    ready: "readyAt",
    collected: "collectedAt",
    cancelled: "cancelledAt",
};

const VALID_TRANSITIONS = {
    pending: ["preparing", "cancelled"],
    preparing: ["ready", "cancelled"],
    ready: ["collected"],
    collected: [],
    cancelled: [],
};

const placeOrder = asyncHandler(async (req, res) => {

    const { items, notes } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
        res.status(400);
        throw new Error("Please select at least one menu item.");
    }

    const menuIds = items.map(item => item.menuItemId);

    const menuItems = await MenuItem.find({
        _id: { $in: menuIds }
    });

    const orderItems = [];
    let totalAmount = 0;

    for (const requestedItem of items) {

        const menu = menuItems.find(
            item => item._id.toString() === requestedItem.menuItemId
        );

        if (!menu) {
            res.status(404);
            throw new Error("Menu item not found.");
        }

        if (!menu.isAvailable) {
            res.status(400);
            throw new Error(`${menu.name} is currently unavailable.`);
        }

        const quantity = Math.max(
            1,
            Number(requestedItem.quantity) || 1
        );

        if (
            menu.dailyStock !== null &&
            menu.dailyStock < quantity
        ) {
            res.status(400);
            throw new Error(
                `Only ${menu.dailyStock} ${menu.name} left today.`
            );
        }

        orderItems.push({
            menuItem: menu._id,
            name: menu.name,
            price: menu.price,
            prepTimeMinutes: menu.prepTimeMinutes,
            quantity
        });

        totalAmount += menu.price * quantity;

        if (menu.dailyStock !== null) {
            menu.dailyStock -= quantity;
            await menu.save();
        }
    }

    const tokenNumber = await generateTokenNumber();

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



const getOrderById = asyncHandler(async (req, res) => {

    const order = await Order.findById(req.params.id)
        .populate("student", "name email rollNumber");

    if (!order) {
        res.status(404);
        throw new Error("Order not found.");
    }

    if (
        req.user.role !== "admin" &&
        order.student._id.toString() !== req.user._id.toString()
    ) {
        res.status(403);
        throw new Error("You are not authorized to view this order.");
    }

    res.status(200).json({
        success: true,
        order
    });

});



const getAllOrders = asyncHandler(async (req, res) => {

    const filter = {};

    if (req.query.status) {
        filter.status = {
            $in: req.query.status.split(",")
        };
    }

    const orders = await Order.find(filter)
        .populate("student", "name rollNumber phone")
        .sort({
            placedAt: 1
        });

    res.status(200).json({
        success: true,
        count: orders.length,
        orders
    });

});


const updateOrderStatus = asyncHandler(async (req, res) => {

    const { status } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
        res.status(404);
        throw new Error("Order not found.");
    }

    const allowedStatus = VALID_TRANSITIONS[order.status] || [];

    if (!allowedStatus.includes(status)) {
        res.status(400);
        throw new Error(
            `Cannot change order status from "${order.status}" to "${status}".`
        );
    }

    order.status = status;

    const timestampField = STATUS_TIMESTAMP_FIELD[status];

    if (timestampField) {
        order[timestampField] = new Date();
    }

    await order.save();

    res.status(200).json({
        success: true,
        message: "Order status updated successfully.",
        order
    });

});


module.exports = {
    placeOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus
};