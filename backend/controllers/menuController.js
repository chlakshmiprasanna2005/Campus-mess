const asyncHandler = require("../middleware/asyncHandler");
const MenuItem = require("../models/Menu");


const getMenuItems = asyncHandler(async (req, res) => {

    const { category } = req.query;

    const filter = {
        isAvailable: true
    };

    if (category) {
        filter.category = category;
    }

    const menu = await MenuItem.find(filter).sort({
        category: 1,
        name: 1
    });

    res.status(200).json({
        success: true,
        count: menu.length,
        menu
    });

});



const getMenuItemById = asyncHandler(async (req, res) => {

    const item = await MenuItem.findById(req.params.id);

    if (!item) {
        res.status(404);
        throw new Error("Menu item not found.");
    }

    res.status(200).json({
        success: true,
        item
    });

});



const createMenuItem = asyncHandler(async (req, res) => {

    const {
        name,
        description,
        category,
        price,
        prepTimeMinutes,
        imageUrl,
        dailyStock
    } = req.body;

    if (!name || !price) {
        res.status(400);
        throw new Error("Item name and price are required.");
    }

    const alreadyExists = await MenuItem.findOne({
        name: name.trim()
    });

    if (alreadyExists) {
        res.status(409);
        throw new Error("Menu item already exists.");
    }

    const item = await MenuItem.create({
        name: name.trim(),
        description,
        category,
        price,
        prepTimeMinutes,
        imageUrl,
        dailyStock
    });

    res.status(201).json({
        success: true,
        message: "Menu item added successfully.",
        item
    });

});


const updateMenuItem = asyncHandler(async (req, res) => {

    const item = await MenuItem.findById(req.params.id);

    if (!item) {
        res.status(404);
        throw new Error("Menu item not found.");
    }

    Object.assign(item, req.body);

    await item.save();

    res.status(200).json({
        success: true,
        message: "Menu updated successfully.",
        item
    });

});


const toggleAvailability = asyncHandler(async (req, res) => {

    const item = await MenuItem.findById(req.params.id);

    if (!item) {
        res.status(404);
        throw new Error("Menu item not found.");
    }

    item.isAvailable = !item.isAvailable;

    await item.save();

    res.status(200).json({
        success: true,
        message: `Item is now ${item.isAvailable ? "Available" : "Unavailable"}`,
        item
    });

});


const deleteMenuItem = asyncHandler(async (req, res) => {

    const item = await MenuItem.findById(req.params.id);

    if (!item) {
        res.status(404);
        throw new Error("Menu item not found.");
    }

    await item.deleteOne();

    res.status(200).json({
        success: true,
        message: "Menu item deleted successfully."
    });

});

module.exports = {
    getMenuItems,
    getMenuItemById,
    createMenuItem,
    updateMenuItem,
    toggleAvailability,
    deleteMenuItem
};