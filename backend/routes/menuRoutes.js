const express = require("express");

const {
    getMenuItems,
    getMenuItemById,
    createMenuItem,
    updateMenuItem,
    toggleAvailability,
    deleteMenuItem
} = require("../controllers/menuController");

const { protect, authorize } = require("../middleware/auth");

const router = express.Router();


router.get("/", getMenuItems);
router.get("/:id", getMenuItemById);


router.post("/", protect, authorize("admin"), createMenuItem);

router.put("/:id", protect, authorize("admin"), updateMenuItem);

router.patch("/:id/toggle", protect, authorize("admin"), toggleAvailability);

router.delete("/:id", protect, authorize("admin"), deleteMenuItem);

module.exports = router;