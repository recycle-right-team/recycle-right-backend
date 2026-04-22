const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Pickup = require('../models/Pickup');
const Collector = require('../models/Collector');
const Household = require('../models/Household');
const { Op } = require('sequelize');

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Total waste diverted today
    const todayPickups = await Pickup.findAll({
      where: {
        completedAt: { [Op.gte]: today },
        status: 'Completed'
      }
    });
    const totalWasteDivertedToday = todayPickups.reduce((sum, pickup) => sum + pickup.totalWeight, 0);

    // Completed pickups today
    const completedPickupsToday = todayPickups.length;

    // Active collectors
    const activeCollectors = await Collector.count({ where: { isActive: true, status: 'Verified' } });

    // Total registered households
    const totalHouseholds = await Household.count();

    res.json({
      totalWasteDivertedToday: totalWasteDivertedToday.toFixed(2),
      completedPickupsToday,
      activeCollectors,
      totalHouseholds
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
