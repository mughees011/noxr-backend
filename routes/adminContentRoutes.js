const express = require('express')
const router = express.Router()
const {
  getContent,
  updateContent
} = require('../controllers/siteContentController')

const adminAuth = require('../middleware/adminAuth')

router.get('/content', adminAuth, getContent)
router.put('/content', adminAuth, updateContent)

module.exports = router
