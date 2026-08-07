const asyncHandler = require('../middleware/asyncHandler');
const User = require('../models/User');
const MenuItem = require('../models/Menu');
const Order = require('../models/Order');


// Get admin dashboard summary
const getDashboard = asyncHandler(async (req, res) => {
    const totalStudents = await User.countDocuments({
        role: 'student'
    });

    const totalMenuItems = await MenuItem.countDocuments();

    const availableMenuItems = await MenuItem.countDocuments({
        isAvailable: true
    });

    const totalOrders = await Order.countDocuments();

    const pendingOrders = await Order.countDocuments({
        status: 'pending'
    });

    const preparingOrders = await Order.countDocuments({
        status: 'preparing'
    });

    const readyOrders = await Order.countDocuments({
        status: 'ready'
    });

    const completedOrders = await Order.countDocuments({
        status: 'collected'
    });

    res.status(200).json({
        success: true,
        dashboard: {
            totalStudents,
            totalMenuItems,
            availableMenuItems,
            totalOrders,
            pendingOrders,
            preparingOrders,
            readyOrders,
            completedOrders
        }
    });
});


// Get all students
const getStudents = asyncHandler(async (req, res) => {
    const students = await User.find({
        role: 'student'
    })
        .select('-password')
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: students.length,
        students
    });
});


// Get a particular student
const getStudentById = asyncHandler(async (req, res) => {
    const student = await User.findOne({
        _id: req.params.id,
        role: 'student'
    }).select('-password');

    if (!student) {
        res.status(404);
        throw new Error('Student not found.');
    }

    res.status(200).json({
        success: true,
        student
    });
});


// Get all menu items
const getMenu = asyncHandler(async (req, res) => {
    const menu = await MenuItem.find()
        .sort({ category: 1, name: 1 });

    res.status(200).json({
        success: true,
        count: menu.length,
        menu
    });
});


// Get all orders
const getOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find()
        .populate('student', 'name email rollNumber phone')
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        count: orders.length,
        orders
    });
});


// Get a particular order
const getOrderById = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id)
        .populate('student', 'name email rollNumber phone');

    if (!order) {
        res.status(404);
        throw new Error('Order not found.');
    }

    res.status(200).json({
        success: true,
        order
    });
});


module.exports = {
    getDashboard,
    getStudents,
    getStudentById,
    getMenu,
    getOrders,
    getOrderById
};