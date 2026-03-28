const Return = require('../models/Return')

// GET all returns
exports.getReturns = async (req, res) => {
  try {
    const returns = await Return.find().sort({ createdAt: -1 })
    res.json(returns)
  } catch (error) {
    res.status(500).json({ message: 'Error fetching returns' })
  }
}

// UPDATE status
exports.updateReturnStatus = async (req, res) => {
  try {
    const { status, dateProcessed } = req.body

    const updated = await Return.findByIdAndUpdate(
      req.params.id,
      {
        status,
        dateProcessed: status !== 'pending' ? dateProcessed : null
      },
      { new: true }
    )

    res.json(updated)
  } catch (error) {
    res.status(400).json({ message: 'Error updating return status' })
  }
}