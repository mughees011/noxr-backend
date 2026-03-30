const express = require('express')
const router = express.Router()
const { getAnalytics } = require('../controllers/adminAnalyticsController')
const adminAuth = require('../middleware/adminAuth')

router.get('/analytics', adminAuth, getAnalytics)

module.exports = router
