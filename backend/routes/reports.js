const router = require('express').Router();
const { protect } = require('../middleware/auth');
router.use(protect);
router.get('/summary', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const [cases, expenses, clients] = await Promise.all([
      mongoose.model('Case').aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, fees: { $sum: '$totalFees' }, paid: { $sum: '$paidFees' } } }]),
      mongoose.model('Expense').aggregate([{ $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
      mongoose.model('Client').countDocuments({ isActive: true })
    ]);
    res.json({ cases, expenses, totalClients: clients });
  } catch(e) { res.status(500).json({ message: e.message }); }
});
module.exports = router;
