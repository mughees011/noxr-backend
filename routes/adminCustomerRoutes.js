const express = require('express')
const router = express.Router()
const { getCustomers } = require('../controllers/adminCustomerController')
const adminAuth = require('../middleware/adminAuth')

router.get('/customers', adminAuth, getCustomers)

module.exports = router
