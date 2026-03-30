const express = require("express");
const router = express.Router();

const { registerAdmin, loginAdmin } = require("../controllers/adminController");
const adminAuth = require("../middleware/adminAuth");

const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

// Register & Login
router.post("/register", registerAdmin);
router.post("/login", loginAdmin);

// Dashboard stats
router.get("/stats", adminAuth, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalUsers = await User.countDocuments();

    const orders = await Order.find()
    const totalRevenue = orders.reduce((sum, order) => {
      return sum + (order.total || 0);
    }, 0);

    res.json({
      totalOrders,
      totalProducts,
      totalUsers,
      totalRevenue,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load stats" });
  }
});

// Recent orders
router.get("/recent-orders", adminAuth, async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5);

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Failed to load recent orders" });
  }
});

// Low stock products
router.get("/low-stock", adminAuth, async (req, res) => {
  try {
    const products = await Product.find()

    const lowStock = []

    products.forEach(product => {
      product.variants.forEach(variant => {
        if (variant.stock <= 5) {
          lowStock.push({
            productId: product._id,
            name: product.name,
            size: variant.size,
            stock: variant.stock
          })
        }
      })
    })

    res.json(lowStock)
  } catch (error) {
    res.status(500).json({ message: "Failed to load low stock" })
  }
})

module.exports = router;
