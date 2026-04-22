const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const RewardConfig = require('../models/RewardConfig');

// @route   GET /api/rewards
// @desc    Get reward configuration
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    let configs = await RewardConfig.findAll();
    
    // Initialize default configs if none exist
    if (configs.length === 0) {
      const defaultConfigs = [
        { wasteType: 'Plastic', pointsPerKg: 10 },
        { wasteType: 'Paper', pointsPerKg: 8 },
        { wasteType: 'Metal', pointsPerKg: 15 },
        { wasteType: 'Glass', pointsPerKg: 12 }
      ];
      configs = await RewardConfig.bulkCreate(defaultConfigs, { returning: true });
    }

    res.json(configs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/rewards/:id
// @desc    Update reward configuration
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const { pointsPerKg } = req.body;

    if (pointsPerKg < 0) {
      return res.status(400).json({ message: 'Points per kg must be positive' });
    }

    const config = await RewardConfig.findByPk(req.params.id);

    if (!config) {
      return res.status(404).json({ message: 'Configuration not found' });
    }

    config.pointsPerKg = pointsPerKg;
    config.updatedAt = new Date();
    await config.save();

    res.json(config);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
