// Generic route creator helper
const express = require('express');
const { protect } = require('../middleware/auth');

function makeRouter(modelName, populateOpts = null, extraRoutes = null) {
  const router = express.Router();
  router.use(protect);

  router.get('/', async (req, res) => {
    try {
      const M = require('mongoose').model(modelName);
      const { page = 1, limit = 50, ...filters } = req.query;
      let q = M.find(filters).sort('-createdAt').skip((page-1)*limit).limit(+limit);
      if (populateOpts) q = q.populate(populateOpts);
      const [data, total] = await Promise.all([q, M.countDocuments(filters)]);
      res.json({ data, total });
    } catch(e) { res.status(500).json({ message: e.message }); }
  });

  router.post('/', async (req, res) => {
    try {
      const M = require('mongoose').model(modelName);
      const doc = await M.create({ ...req.body, createdBy: req.user._id });
      res.status(201).json(doc);
    } catch(e) { res.status(400).json({ message: e.message }); }
  });

  router.get('/:id', async (req, res) => {
    try {
      const M = require('mongoose').model(modelName);
      let q = M.findById(req.params.id);
      if (populateOpts) q = q.populate(populateOpts);
      const doc = await q;
      if (!doc) return res.status(404).json({ message: 'غير موجود' });
      res.json(doc);
    } catch(e) { res.status(500).json({ message: e.message }); }
  });

  router.put('/:id', async (req, res) => {
    try {
      const M = require('mongoose').model(modelName);
      const doc = await M.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      res.json(doc);
    } catch(e) { res.status(400).json({ message: e.message }); }
  });

  router.delete('/:id', async (req, res) => {
    try {
      const M = require('mongoose').model(modelName);
      await M.findByIdAndDelete(req.params.id);
      res.json({ message: 'تم الحذف بنجاح' });
    } catch(e) { res.status(500).json({ message: e.message }); }
  });

  if (extraRoutes) extraRoutes(router);
  return router;
}

module.exports = makeRouter;
