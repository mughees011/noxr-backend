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



// const express = require('express')
// const router = express.Router()

// const {
//   createProduct,
//   getProducts,
//   getSingleProduct,
//   updateProduct,
//   deleteProduct
// } = require('../controllers/productController')

// const adminAuth = require('../middleware/adminAuth')

// // Public
// router.get('/', getProducts)
// router.get('/:slug', getSingleProduct)

// // Protected
// router.post('/', adminAuth, createProduct)
// router.put('/:id', adminAuth, updateProduct)
// router.delete('/:id', adminAuth, deleteProduct)

// module.exports = router