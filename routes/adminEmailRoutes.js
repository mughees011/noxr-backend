const express = require('express')
const router = express.Router()
const adminAuth = require('../middleware/adminAuth')
const {
  getEmailData,
  updateTemplate,
  createCampaign,
  sendCampaignNow
} = require('../controllers/adminEmailController')

router.get('/emails', adminAuth, getEmailData)
router.put('/emails/template/:id', adminAuth, updateTemplate)
router.post('/emails/campaign', adminAuth, createCampaign)
router.put('/emails/campaign/:id/send', adminAuth, sendCampaignNow)

module.exports = router
