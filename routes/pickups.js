const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Pickup = require('../models/Pickup');
const { Op } = require('sequelize');

// @route   GET /api/pickups/heatmap
// @desc    Get pickup data for heatmap
// @access  Private
router.get('/heatmap', auth, async (req, res) => {
  try {
    const pickups = await Pickup.findAll({
      where: {
        status: 'Completed',
        location: { [Op.ne]: null }
      },
      attributes: ['location', 'totalWeight']
    });

    const heatmapData = pickups.map(pickup => ({
      location: pickup.location,
      weight: pickup.totalWeight
    }));

    res.json(heatmapData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
