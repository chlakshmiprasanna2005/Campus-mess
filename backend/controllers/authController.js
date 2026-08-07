const asyncHandler = require("../middleware/asyncHandler");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");


const registerUser = asyncHandler(async (req, res) => {
    let { name, email, password, rollNumber, phone } = req.body;

    if (!name || !email || !password) {
        res.status(400);
        throw new Error("Please fill all the required fields.");
    }

    email = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        res.status(409);
        throw new Error("Email is already registered.");
    }

    const { role } = req.body;

    const user = await User.create({
        name: name.trim(),
        email,
        password,
        role: role === "admin" ? "admin" : "student",
        rollNumber,
        phone,
    });

    res.status(201).json({
        success: true,
        message: "Registration successful.",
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


const loginUser = asyncHandler(async (req, res) => {
    let { email, password } = req.body;

    if (!email || !password) {
        res.status(400);
        throw new Error("Email and password are required.");
    }

    email = email.trim().toLowerCase();

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        res.status(401);
        throw new Error("Invalid email or password.");
    }

    const passwordMatched = await user.matchPassword(password);

    if (!passwordMatched) {
        res.status(401);
        throw new Error("Invalid email or password.");
    }

    res.status(200).json({
        success: true,
        message: "Login successful.",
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


const getMe = asyncHandler(async (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user,
    });
});

module.exports = {
    registerUser,
    loginUser,
    getMe,
};