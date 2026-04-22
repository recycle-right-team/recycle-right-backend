const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Pickup = require('../models/Pickup');
const Household = require('../models/Household');
const { Op } = require('sequelize');

// @route   GET /api/leaderboard
// @desc    Get neighbourhood leaderboard
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    let startDate = new Date();
    if (period === 'week') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(startDate.getMonth() - 1);
    } else {
      startDate = new Date(0); // All time
    }

    const pickups = await Pickup.findAll({
      where: {
        status: 'Completed',
        completedAt: { [Op.gte]: startDate }
      },
      include: [{ model: Household, attributes: ['neighbourhood'] }]
    });

    const neighbourhoodStats = {};
    
    pickups.forEach(pickup => {
      const household = pickup.Household;
      if (household && household.neighbourhood) {
        const neighbourhood = household.neighbourhood;
        if (!neighbourhoodStats[neighbourhood]) {
          neighbourhoodStats[neighbourhood] = 0;
        }
        neighbourhoodStats[neighbourhood] += pickup.totalWeight;
      }
    });

    const leaderboard = Object.entries(neighbourhoodStats)
      .map(([neighbourhood, totalWeight]) => ({
        neighbourhood,
        totalWeight: parseFloat(totalWeight.toFixed(2))
      }))
      .sort((a, b) => b.totalWeight - a.totalWeight);

    res.json(leaderboard);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
