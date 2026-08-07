const express = require("express");

const {
    getDashboard,
    getProfile,
    updateProfile,
    getOrderHistory
} = require("../controllers/studentController");

const { protect, authorize } = require("../middleware/auth");

const router = express.Router();


router.use(protect);


router.use(authorize("student"));


router.get("/dashboard", getDashboard);


router.get("/profile", getProfile);


router.put("/profile", updateProfile);


router.get("/history", getOrderHistory);


module.exports = router;