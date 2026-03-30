const express = require('express')
const router = express.Router()
const {
  createProduct,
  getProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController')
const adminAuth = require("../middleware/adminAuth")
const { protect, admin } = require('../middleware/authMiddleware')

// router.post("/create-product", adminAuth, createProduct)

router.route('/')
  .get(getProducts)
  .post(adminAuth, createProduct)

router.route('/:slug')
  .get(getSingleProduct)

router.route('/:id')
  .put(adminAuth, updateProduct)
  .delete(adminAuth, deleteProduct)

module.exports = router
