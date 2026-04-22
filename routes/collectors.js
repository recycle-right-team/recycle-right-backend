const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Collector = require('../models/Collector');
const { Op } = require('sequelize');

// @route   GET /api/collectors
// @desc    Get all collectors
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const collectors = await Collector.findAll({ order: [['createdAt', 'DESC']] });
    res.json(collectors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/collectors/active
// @desc    Get active collectors with location
// @access  Private
router.get('/active', auth, async (req, res) => {
  try {
    const activeCollectors = await Collector.findAll({
      where: {
        isActive: true,
        status: 'Verified',
        currentLocation: { [Op.ne]: null }
      }
    });
    res.json(activeCollectors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/collectors/:id/status
// @desc    Update collector status
// @access  Private
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['Pending', 'Verified', 'Suspended'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const collector = await Collector.findByPk(req.params.id);

    if (!collector) {
      return res.status(404).json({ message: 'Collector not found' });
    }

    collector.status = status;
    await collector.save();

    // TODO: Send notification to collector
    console.log(`Notification sent to collector ${collector.email}: Status changed to ${status}`);

    res.json(collector);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
