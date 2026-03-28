const Collection = require('../models/Collection')

// GET all collections
exports.getCollections = async (req, res) => {
  try {
    const collections = await Collection.find().sort({ createdAt: -1 })
    res.json(collections)
  } catch (error) {
    res.status(500).json({ message: 'Error fetching collections' })
  }
}

// CREATE collection
exports.createCollection = async (req, res) => {
  try {
    const newCollection = new Collection(req.body)
    const saved = await newCollection.save()
    res.status(201).json(saved)
  } catch (error) {
    res.status(400).json({ message: 'Error creating collection' })
  }
}

// UPDATE collection
exports.updateCollection = async (req, res) => {
  try {
    const updated = await Collection.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    )
    res.json(updated)
  } catch (error) {
    res.status(400).json({ message: 'Error updating collection' })
  }
}

// DELETE collection
exports.deleteCollection = async (req, res) => {
  try {
    await Collection.findByIdAndDelete(req.params.id)
    res.json({ message: 'Collection deleted' })
  } catch (error) {
    res.status(400).json({ message: 'Error deleting collection' })
  }
}