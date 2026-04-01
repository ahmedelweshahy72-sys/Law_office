// ==============================
// routes/auth.js
// ==============================
const router = require('express').Router();
const jwt = require('jsonwebtoken');
const { protect } = require('../middleware/auth');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'law_office_secret_2024', { expiresIn: '30d' });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const User = mongoose.model('User');
    const exists = await User.findOne({ email: req.body.email });
    if (exists) return res.status(400).json({ message: 'البريد الإلكتروني مسجل مسبقاً' });
    const user = await User.create(req.body);
    const token = signToken(user._id);
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'يرجى إدخال البريد الإلكتروني وكلمة المرور' });
    const mongoose = require('mongoose');
    const User = mongoose.model('User');
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'بيانات غير صحيحة' });
    }
    if (!user.isActive) return res.status(401).json({ message: 'الحساب موقوف' });
    const token = signToken(user._id);
    res.json({ token, user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => res.json(req.user));

// PUT /api/auth/change-password
router.put('/change-password', protect, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const User = mongoose.model('User');
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(req.body.currentPassword))) {
      return res.status(400).json({ message: 'كلمة المرور الحالية غير صحيحة' });
    }
    user.password = req.body.newPassword;
    await user.save();
    res.json({ message: 'تم تغيير كلمة المرور بنجاح' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;


// ==============================
// routes/clients.js
// ==============================
const clientRouter = require('express').Router();
const { protect, checkPermission } = require('../middleware/auth');
const upload = require('../middleware/upload');

clientRouter.use(protect);

clientRouter.get('/', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Client = mongoose.model('Client');
    const { search, status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) query.$or = [{ name: new RegExp(search, 'i') }, { phone: new RegExp(search, 'i') }, { code: new RegExp(search, 'i') }];
    if (status !== undefined) query.isActive = status === 'true';
    const total = await Client.countDocuments(query);
    const clients = await Client.find(query)
      .populate('cases', 'caseNumber year status totalFees paidFees')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ clients, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

clientRouter.post('/', checkPermission('clients', 'add'), async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Client = mongoose.model('Client');
    const client = await Client.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(client);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

clientRouter.get('/:id', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Client = mongoose.model('Client');
    const client = await Client.findById(req.params.id).populate('cases');
    if (!client) return res.status(404).json({ message: 'العميل غير موجود' });
    res.json(client);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

clientRouter.put('/:id', checkPermission('clients', 'edit'), async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Client = mongoose.model('Client');
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!client) return res.status(404).json({ message: 'العميل غير موجود' });
    res.json(client);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

clientRouter.delete('/:id', checkPermission('clients', 'delete'), async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Client = mongoose.model('Client');
    await Client.findByIdAndDelete(req.params.id);
    res.json({ message: 'تم حذف العميل' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Upload files for client
clientRouter.post('/:id/upload', upload.fields([{ name: 'idCard', maxCount: 1 }, { name: 'powerOfAttorney', maxCount: 1 }]), async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Client = mongoose.model('Client');
    const update = {};
    if (req.files.idCard) update.idCardImage = req.files.idCard[0].path;
    if (req.files.powerOfAttorney) update.powerOfAttorney = req.files.powerOfAttorney[0].path;
    const client = await Client.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json(client);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = clientRouter;


// ==============================
// routes/cases.js
// ==============================
const casesRouter = require('express').Router();
const { protect, checkPermission } = require('../middleware/auth');
const upload2 = require('../middleware/upload');

casesRouter.use(protect);

casesRouter.get('/', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Case = mongoose.model('Case');
    const { search, status, type, client, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) query.$or = [{ caseNumber: new RegExp(search, 'i') }, { court: new RegExp(search, 'i') }];
    if (status) query.status = status;
    if (type) query.caseType = type;
    if (client) query.client = client;
    const total = await Case.countDocuments(query);
    const cases = await Case.find(query)
      .populate('client', 'name code phone')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ cases, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

casesRouter.post('/', checkPermission('cases', 'add'), async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Case = mongoose.model('Case');
    const newCase = await Case.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(await newCase.populate('client', 'name code'));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

casesRouter.get('/:id', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Case = mongoose.model('Case');
    const Session = mongoose.model('Session');
    const Payment = mongoose.model('Payment');
    const caseData = await Case.findById(req.params.id).populate('client', 'name code phone address');
    if (!caseData) return res.status(404).json({ message: 'القضية غير موجودة' });
    const sessions = await Session.find({ case: req.params.id }).sort('-date');
    const payments = await Payment.find({ case: req.params.id }).sort('-date');
    res.json({ ...caseData.toJSON(), sessions, payments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

casesRouter.put('/:id', checkPermission('cases', 'edit'), async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Case = mongoose.model('Case');
    const updated = await Case.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('client', 'name code');
    if (!updated) return res.status(404).json({ message: 'القضية غير موجودة' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

casesRouter.delete('/:id', checkPermission('cases', 'delete'), async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Case = mongoose.model('Case');
    await Case.findByIdAndDelete(req.params.id);
    res.json({ message: 'تم حذف القضية' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = casesRouter;


// ==============================
// routes/sessions.js
// ==============================
const sessionsRouter = require('express').Router();
const { protect } = require('../middleware/auth');

sessionsRouter.use(protect);

sessionsRouter.get('/', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Session = mongoose.model('Session');
    const { caseId, upcoming } = req.query;
    const query = {};
    if (caseId) query.case = caseId;
    if (upcoming === 'true') query.date = { $gte: new Date() };
    const sessions = await Session.find(query)
      .populate({ path: 'case', populate: { path: 'client', select: 'name' } })
      .sort(upcoming === 'true' ? 'date' : '-date');
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

sessionsRouter.post('/', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Session = mongoose.model('Session');
    const session = await Session.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(session);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

sessionsRouter.put('/:id', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Session = mongoose.model('Session');
    const session = await Session.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(session);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

sessionsRouter.delete('/:id', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Session = mongoose.model('Session');
    await Session.findByIdAndDelete(req.params.id);
    res.json({ message: 'تم حذف الجلسة' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = sessionsRouter;

module.exports = { authRouter: router, clientRouter, casesRouter, sessionsRouter };
