// routes/auth.js
const router = require('express').Router();
const jwt = require('jsonwebtoken');
const { protect } = require('../middleware/auth');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'law_office_secret_2024', { expiresIn: '30d' });

router.post('/login', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const User = mongoose.model('User');
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'يرجى إدخال البيانات' });
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'بيانات غير صحيحة' });
    const token = signToken(user._id);
    res.json({ token, user });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.post('/register', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const User = mongoose.model('User');
    const user = await User.create(req.body);
    const token = signToken(user._id);
    res.status(201).json({ token, user });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.get('/me', protect, (req, res) => res.json(req.user));
module.exports = router;
