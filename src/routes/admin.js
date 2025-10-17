const express = require('express');
const router = express.Router()
const { auth, requireRole } = require('../middleware/auth.middleware');
const ngoModel = require('../models/ngo.model');
const usersModel = require('../models/users.model');
const Item = require("../models/items.model");

// Admin: verify an NGO (optional starter)
router.patch('/ngos/:id/verify', auth, requireRole('ADMIN'), async (req, res) => {
    const ngo = await ngoModel.findByIdAndUpdate(req.params.id, { verified: true }, { new: true });
    if (!ngo) return res.status(404).json({ message: 'NGO not found' });
    res.json({ message: 'NGO verified', ngo });
});
router.get('/all-vols', auth, requireRole('ADMIN'), async (req, res) => {
    const vol = await usersModel.find({role :"VOLUNTEER"});
    if (!vol) return res.status(404).json({ message: 'VOLUNTEERs not found' });
    res.json({ message: 'All VOLUNTEERs', data : vol});
});
// ✅ Get all items (admin only)
router.get("/all-items", auth, requireRole("ADMIN"), async (req, res) => {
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
// ✅ Delete item only if not claimed
router.delete("/items/:id", auth, requireRole("ADMIN"), async (req, res) => {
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