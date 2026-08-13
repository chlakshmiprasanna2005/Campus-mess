const asyncHandler = require("../middleware/asyncHandler");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");


// ========================================
// REGISTER USER
// ========================================
const registerUser = asyncHandler(async (req, res) => {
    let {
        name,
        email,
        password,
        rollNumber,
        phone,
        role,
    } = req.body;


    // Check required fields
    if (!name || !email || !password) {
        res.status(400);
        throw new Error(
            "Please fill all the required fields."
        );
    }


    // Clean email
    email = email.trim().toLowerCase();


    // Check whether email already exists
    const existingUser = await User.findOne({
        email,
    });

    if (existingUser) {
        res.status(409);

        throw new Error(
            "Email is already registered."
        );
    }


    // Only allow student or admin
    // If role isn't admin, make it student
    const userRole =
        role === "admin"
            ? "admin"
            : "student";


    // Create user
    const user = await User.create({
        name: name.trim(),
        email,
        password,
        role: userRole,
        rollNumber,
        phone,
    });


    res.status(201).json({
        success: true,

        message:
            "Registration successful.",

        user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            rollNumber: user.rollNumber,
            phone: user.phone,
        },

        token: generateToken(user._id),
    });
});



// ========================================
// LOGIN USER
// ========================================
const loginUser = asyncHandler(async (req, res) => {
    let {
        email,
        password,
    } = req.body;


    // Check fields
    if (!email || !password) {
        res.status(400);

        throw new Error(
            "Email and password are required."
        );
    }


    // Clean email
    email = email.trim().toLowerCase();


    // Password has select:false,
    // so explicitly include it
    const user = await User
        .findOne({ email })
        .select("+password");


    // User not found
    if (!user) {
        res.status(401);

        throw new Error(
            "Invalid email or password."
        );
    }


    // Check password
    const passwordMatched =
        await user.matchPassword(password);


    if (!passwordMatched) {
        res.status(401);

        throw new Error(
            "Invalid email or password."
        );
    }


    // Login successful
    res.status(200).json({
        success: true,

        message:
            "Login successful.",

        user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            rollNumber: user.rollNumber,
            phone: user.phone,
        },

        token: generateToken(user._id),
    });
});



// ========================================
// GET CURRENT USER
// ========================================
const getMe = asyncHandler(async (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user,
    });
});



// ========================================
// RESET PASSWORD
// ========================================
const resetPassword = asyncHandler(
    async (req, res) => {

        const {
            email,
            newPassword,
        } = req.body;


        // Check fields
        if (!email || !newPassword) {
            res.status(400);

            throw new Error(
                "Email and new password are required."
            );
        }


        // Check password length
        if (newPassword.length < 6) {
            res.status(400);

            throw new Error(
                "Password must be at least 6 characters."
            );
        }


        // Find user
        const user = await User.findOne({
            email: email
                .trim()
                .toLowerCase(),
        });


        if (!user) {
            res.status(404);

            throw new Error(
                "Student not found."
            );
        }


        // Change password
        user.password = newPassword;


        // IMPORTANT:
        // Calling save() triggers the User
        // model's bcrypt middleware.
        await user.save();


        res.status(200).json({
            success: true,

            message:
                "Password changed successfully.",
        });
    }
);



module.exports = {
    registerUser,
    loginUser,
    getMe,
    resetPassword,
};