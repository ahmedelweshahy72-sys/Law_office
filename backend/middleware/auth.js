const jwt = require('jsonwebtoken');
const User = require('../models/index');

// Auth Middleware
const protect = async (req, res, next) => {
  // تعطيل المصادقة مؤقتًا للبيئة المحلية
  if (process.env.DISABLE_AUTH === 'true') {
    req.user = { id: 'dev-user', name: 'Dev User', role: 'admin', permissions: {} };
    return next();
  }

  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ message: 'غير مصرح - يرجى تسجيل الدخول' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'law_office_secret_2024');
    // Import User directly
    const mongoose = require('mongoose');
    const UserModel = mongoose.model('User');
    req.user = await UserModel.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'المستخدم غير موجود' });
    next();
  } catch (err) {
    res.status(401).json({ message: 'رمز غير صالح' });
  }
};

// Role-based access
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'ليس لديك صلاحية للقيام بهذا الإجراء' });
  }
  next();
};

// Permission check
const checkPermission = (module, action) => (req, res, next) => {
  if (req.user.role === 'admin') return next();
  const perm = req.user.permissions?.[module]?.[action];
  if (!perm) return res.status(403).json({ message: 'ليس لديك صلاحية' });
  next();
};

module.exports = { protect, authorize, checkPermission };
