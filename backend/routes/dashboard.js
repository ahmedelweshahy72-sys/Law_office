const router = require('express').Router();
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/stats', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const [
      totalClients, totalCases, activeCases,
      feesAgg, expensesAgg, upcomingSessions, pendingTasks
    ] = await Promise.all([
      mongoose.model('Client').countDocuments({ isActive: true }),
      mongoose.model('Case').countDocuments(),
      mongoose.model('Case').countDocuments({ status: 'نشطة' }),
      mongoose.model('Case').aggregate([{ $group: { _id: null, totalFees: { $sum: '$totalFees' }, paidFees: { $sum: '$paidFees' } } }]),
      mongoose.model('Expense').aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
      mongoose.model('Session').countDocuments({ date: { $gte: new Date(), $lte: new Date(Date.now() + 7 * 86400000) } }),
      mongoose.model('Task').countDocuments({ status: { $in: ['pending', 'inprogress'] } })
    ]);

    const fees = feesAgg[0] || { totalFees: 0, paidFees: 0 };

    res.json({
      totalClients,
      totalCases,
      activeCases,
      totalFees: fees.totalFees,
      paidFees: fees.paidFees,
      remainingFees: fees.totalFees - fees.paidFees,
      totalExpenses: expensesAgg[0]?.total || 0,
      upcomingSessions,
      pendingTasks
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/upcoming-sessions', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const sessions = await mongoose.model('Session').find({
      date: { $gte: new Date(), $lte: new Date(Date.now() + 14 * 86400000) }
    })
      .populate({ path: 'case', select: 'caseNumber year court', populate: { path: 'client', select: 'name' } })
      .sort('date')
      .limit(10);
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/alerts', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const alerts = [];

    // Sessions in next 2 days
    const urgentSessions = await mongoose.model('Session').find({
      date: { $gte: new Date(), $lte: new Date(Date.now() + 2 * 86400000) }
    }).populate({ path: 'case', populate: { path: 'client', select: 'name' } });
    urgentSessions.forEach(s => alerts.push({ type: 'danger', message: `جلسة قضية ${s.case?.caseNumber}/${s.case?.year} - ${s.case?.client?.name}`, date: s.date }));

    // Overdue tasks
    const overdueTasks = await mongoose.model('Task').find({
      dueDate: { $lt: new Date() }, status: { $ne: 'completed' }
    }).populate('assignedTo', 'name');
    overdueTasks.forEach(t => alerts.push({ type: 'warning', message: `مهمة متأخرة: ${t.title}`, date: t.dueDate }));

    // Cases with 0 payment and fees > 0
    const unpaidCases = await mongoose.model('Case').find({ totalFees: { $gt: 0 }, paidFees: 0 })
      .populate('client', 'name').limit(5);
    unpaidCases.forEach(c => alerts.push({ type: 'warning', message: `لم يُسدد أي مبلغ - ${c.client?.name} - ${c.caseNumber}/${c.year}`, date: c.createdAt }));

    res.json(alerts.sort((a, b) => b.date - a.date).slice(0, 20));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
