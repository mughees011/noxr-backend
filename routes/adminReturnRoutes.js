const express = require('express')
const router = express.Router()
const {
  getReturns,
  updateReturnStatus
} = require('../controllers/returnController')

const adminAuth = require('../middleware/adminAuth')

router.get('/returns', adminAuth, getReturns)
router.put('/returns/:id/status', adminAuth, updateReturnStatus)

module.exports = router
