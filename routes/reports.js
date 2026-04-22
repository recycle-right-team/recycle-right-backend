const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Report = require('../models/Report');
const Household = require('../models/Household');

// @route   GET /api/reports
// @desc    Get all reports
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const reports = await Report.findAll({
      include: [{ model: Household, as: 'household', attributes: ['name', 'address'] }],
      order: [['createdAt', 'DESC']]
    });

    const normalized = reports.map((r) => {
      const json = r.toJSON();
      json.householdId = json.household;
      delete json.household;
      return json;
    });

    res.json(normalized);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/reports/:id/resolve
// @desc    Mark report as resolved
// @access  Private
router.put('/:id/resolve', auth, async (req, res) => {
  try {
    const report = await Report.findByPk(req.params.id, {
      include: [{ model: Household, as: 'household', attributes: ['name', 'address'] }]
    });

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    report.status = 'Resolved';
    report.resolvedAt = new Date();
    await report.save();

    const json = report.toJSON();
    json.householdId = json.household;
    delete json.household;

    res.json(json);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
