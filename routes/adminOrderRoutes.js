const express = require("express");
const router = express.Router();

const protectAdmin = require('../middleware/adminAuth')
const {
  getAllOrders,
  getSingleOrder,
  updateOrderStatus,
  updateTrackingNumber,
} = require("../controllers/adminOrderController");

router.get("/", protectAdmin, getAllOrders)
router.get("/:id", protectAdmin, getSingleOrder)
router.put("/:id/status", protectAdmin, updateOrderStatus)
router.put("/:id/tracking", protectAdmin, updateTrackingNumber)

module.exports = router;
