const express = require('express');

const {
    getDashboard,
    getStudents,
    getStudentById,
    getMenu,
    getOrders,
    getOrderById
} = require('../controllers/adminController');

const adminOnly = require('../middleware/adminMiddleware');

const router = express.Router();


// Every route below requires admin authentication
router.use(adminOnly);


// Admin dashboard
router.get('/dashboard', getDashboard);


// Student management
router.get('/students', getStudents);
router.get('/students/:id', getStudentById);


// Menu overview
router.get('/menu', getMenu);


// Order management
router.get('/orders', getOrders);
router.get('/orders/:id', getOrderById);


module.exports = router;