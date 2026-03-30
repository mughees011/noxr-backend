const express = require('express')
const router = express.Router()
const {
  getSettings,
  updateSettings
} = require('../controllers/storeSettingsController')

const adminAuth = require('../middleware/adminAuth')

router.get('/settings', adminAuth, getSettings)
router.put('/settings', adminAuth, updateSettings)

module.exports = router
