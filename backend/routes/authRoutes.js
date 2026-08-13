const express = require("express");

const {
    registerUser,
    loginUser,
    getMe,
    resetPassword,
} = require("../controllers/authController");

const {
    protect,
} = require("../middleware/auth");


const router = express.Router();


// ========================================
// REGISTER
// ========================================

router.post(
    "/register",
    registerUser
);


// ========================================
// LOGIN
// ========================================

router.post(
    "/login",
    loginUser
);


// ========================================
// CURRENT USER
// ========================================

router.get(
    "/me",
    protect,
    getMe
);


// ========================================
// RESET PASSWORD
// ========================================
//
// Development/testing endpoint.
// This changes a user's password.
//
// Example:
// PUT /api/auth/reset-password
//
// Body:
// {
//     "email": "student1@gmail.com",
//     "newPassword": "Student@123"
// }
//

router.put(
    "/reset-password",
    resetPassword
);


module.exports = router;