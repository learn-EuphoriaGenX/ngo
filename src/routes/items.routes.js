const express = require("express");
const router = express.Router();
const Item = require("../models/items.model");
const { auth, requireRole } = require("../middlewares/auth.middleware");

// ✅ Admin: Get all items
router.get("/admin/all-items", auth, requireRole("admin"), async (req, res) => {
  try {
    const items = await Item.find()
      .populate("owner", "name email")
      .populate("claimedBy", "name");

    res.json({ items });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch all items" });
  }
});

// ✅ Admin: Delete item only if not claimed
router.delete("/admin/items/:id", auth, requireRole("admin"), async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    if (item.claimedBy) {
      return res.status(400).json({ message: "Cannot delete claimed item" });
    }

    await item.deleteOne();
    res.json({ message: "Item deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete item" });
  }
});

module.exports = router;
