// This file exports stubs for remaining routes
// Each should be in its own file

// routes/clients.js
const clientsRouter = require('express').Router();
const { protect, checkPermission } = require('../middleware/auth');
clientsRouter.use(protect);

clientsRouter.get('/', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const Client = mongoose.model('Client');
    const { search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) query.$or = [{ name: new RegExp(search,'i') }, { phone: new RegExp(search,'i') }, { code: new RegExp(search,'i') }];
    const [clients, total] = await Promise.all([
      Client.find(query).sort('-createdAt').skip((page-1)*limit).limit(+limit),
      Client.countDocuments(query)
    ]);
    res.json({ clients, total, pages: Math.ceil(total/limit) });
  } catch(e) { res.status(500).json({ message: e.message }); }
});
clientsRouter.post('/', async (req, res) => {
  try {
    const C = require('mongoose').model('Client');
    const c = await C.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(c);
  } catch(e) { res.status(400).json({ message: e.message }); }
});
clientsRouter.get('/:id', async (req, res) => {
  try {
    const c = await require('mongoose').model('Client').findById(req.params.id);
    if (!c) return res.status(404).json({ message: 'غير موجود' });
    res.json(c);
  } catch(e) { res.status(500).json({ message: e.message }); }
});
clientsRouter.put('/:id', async (req, res) => {
  try {
    const c = await require('mongoose').model('Client').findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(c);
  } catch(e) { res.status(400).json({ message: e.message }); }
});
clientsRouter.delete('/:id', async (req, res) => {
  try {
    await require('mongoose').model('Client').findByIdAndDelete(req.params.id);
    res.json({ message: 'تم الحذف' });
  } catch(e) { res.status(500).json({ message: e.message }); }
});
module.exports = clientsRouter;
