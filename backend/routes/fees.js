const router = require('express').Router();
const { protect } = require('../middleware/auth');
router.use(protect);
router.get('/', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const cases = await mongoose.model('Case').find({ totalFees: { $gt: 0 } })
      .populate('client', 'name code phone').select('caseNumber year client totalFees paidFees status court');
    res.json(cases.map(c => ({
      ...c.toObject(),
      remainingFees: c.totalFees - c.paidFees,
      collectionRate: c.totalFees > 0 ? Math.round((c.paidFees / c.totalFees) * 100) : 0
    })));
  } catch(e) { res.status(500).json({ message: e.message }); }
});
module.exports = router;
