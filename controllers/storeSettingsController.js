const StoreSettings = require('../models/StoreSettings')

// GET settings
exports.getSettings = async (req, res) => {
  try {
    let settings = await StoreSettings.findOne()

    if (!settings) {
      settings = await StoreSettings.create({})
    }

    res.json(settings)
  } catch (error) {
    res.status(500).json({ message: 'Error fetching settings' })
  }
}

// UPDATE settings
exports.updateSettings = async (req, res) => {
  try {
    let settings = await StoreSettings.findOne()

    if (!settings) {
      settings = new StoreSettings(req.body)
    } else {
      Object.assign(settings, req.body)
    }

    const saved = await settings.save()
    res.json(saved)
  } catch (error) {
    res.status(400).json({ message: 'Error updating settings' })
  }
}