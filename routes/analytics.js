const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Pickup = require('../models/Pickup');
const Collector = require('../models/Collector');
const { Op } = require('sequelize');

// @route   GET /api/analytics/waste-by-type
// @desc    Get waste diverted by type over time
// @access  Private
router.get('/waste-by-type', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const where = { status: 'Completed' };
    if (startDate && endDate) {
      where.completedAt = {
        [Op.gte]: new Date(startDate),
        [Op.lte]: new Date(endDate)
      };
    }

    const pickups = await Pickup.findAll({ where });

    const wasteByType = {
      Plastic: 0,
      Paper: 0,
      Metal: 0,
      Glass: 0
    };

    pickups.forEach(pickup => {
      (pickup.wasteTypes || []).forEach(waste => {
        if (wasteByType[waste.type] !== undefined) {
          wasteByType[waste.type] += waste.weight;
        }
      });
    });

    res.json(wasteByType);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/collector-growth
// @desc    Get collector growth over time
// @access  Private
router.get('/collector-growth', auth, async (req, res) => {
  try {
    const collectors = await Collector.findAll({ order: [['createdAt', 'ASC']] });
    
    const growthData = collectors.reduce((acc, collector) => {
      const month = collector.createdAt.toISOString().slice(0, 7);
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {});

    const result = Object.entries(growthData).map(([month, count]) => ({
      month,
      count
    }));

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/pickup-trends
// @desc    Get pickup trends over time
// @access  Private
router.get('/pickup-trends', auth, async (req, res) => {
  try {
    const pickups = await Pickup.findAll({
      where: { status: 'Completed' },
      order: [['completedAt', 'ASC']]
    });
    
    const trendData = pickups.reduce((acc, pickup) => {
      const date = pickup.completedAt.toISOString().slice(0, 10);
      if (!acc[date]) {
        acc[date] = { count: 0, weight: 0 };
      }
      acc[date].count += 1;
      acc[date].weight += pickup.totalWeight;
      return acc;
    }, {});

    const result = Object.entries(trendData).map(([date, data]) => ({
      date,
      count: data.count,
      weight: parseFloat(data.weight.toFixed(2))
    }));

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
