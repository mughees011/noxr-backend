// const express = require('express')
// const router = express.Router()
// const {
//   getCollections,
//   createCollection,
//   updateCollection,
//   deleteCollection
// } = require('../controllers/collectionController')

// const adminAuth = require('../middleware/adminAuth')

// // Public
// router.get('/', getCollections)

// // Admin protected
// router.post('/', adminAuth, createCollection)
// router.put('/:id', adminAuth, updateCollection)
// router.delete('/:id', adminAuth, deleteCollection)

// module.exports = router




const express = require('express');
const router = express.Router();
const Collection = require('../models/Collection');

// Get all collections (public - only live ones)
router.get('/', async (req, res) => {
  try {
    const collections = await Collection.find({ isLive: true })
      .populate('productIds', 'name slug price images category')
      .sort({ displayOrder: 1, createdAt: -1 });
    
    res.json(collections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all collections (admin - all)
router.get('/admin/all', async (req, res) => {
  try {
    const collections = await Collection.find()
      .populate('productIds', 'name slug price images category')
      .sort({ createdAt: -1 });
    
    res.json(collections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single collection by slug (public)
router.get('/:slug', async (req, res) => {
  try {
    const collection = await Collection.findOne({ 
      slug: req.params.slug,
      isLive: true 
    }).populate('productIds');
    
    if (!collection) {
      return res.status(404).json({ message: 'Collection not found' });
    }
    
    res.json(collection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create collection (admin)
router.post('/', async (req, res) => {
  try {
    // Auto-generate slug if not provided
    if (!req.body.slug) {
      req.body.slug = req.body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }
    
    const collection = await Collection.create(req.body);
    res.status(201).json(collection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update collection (admin)
router.put('/:id', async (req, res) => {
  try {
    const collection = await Collection.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!collection) {
      return res.status(404).json({ message: 'Collection not found' });
    }
    
    res.json(collection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete collection (admin)
router.delete('/:id', async (req, res) => {
  try {
    const collection = await Collection.findByIdAndDelete(req.params.id);
    
    if (!collection) {
      return res.status(404).json({ message: 'Collection not found' });
    }
    
    res.json({ message: 'Collection deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;