const Order = require('../models/Order')
const Product = require('../models/Product')
const generateOrderId = require('../utils/generateOrderId')

const { sendOrderEmail } = require('../utils/sendOrderEmail')

// Create Order (manual for now)
exports.createOrder = async (req, res, next) => {
  console.log("ORDER BODY:", req.body);
  try {
    const { items, total, email, shippingAddress, paymentMethod } = req.body

    const order = await Order.create({
  orderId: generateOrderId(),
  user: req.user ? req.user?._id : null,
  email,
  items,
  shippingAddress,
  paymentMethod,
  total,
  status: 'processing',
  estimatedDelivery: '3-5 business days',
  timeline: [
    {
      status: 'Order Placed',
      date: new Date().toLocaleString(),
      description: 'Your order has been received',
      completed: true
    },
    {
      status: 'Processing',
      date: new Date().toLocaleString(),
      description: 'Your order is being prepared',
      completed: true
    },
    {
      status: 'Shipped',
      date: '',
      description: 'Package dispatched',
      completed: false
    },
    {
      status: 'Delivered',
      date: '',
      description: 'Package has been delivered',
      completed: false
    }
  ]
})

try {
  await sendOrderEmail({
    orderId: order.orderId,
    customerEmail: order.email,
    customerName: shippingAddress?.fullName || "Customer",
    orderTotal: order.total,
    orderItems: order.items,
    shippingAddress: order.shippingAddress
  });
} catch (err) {
  console.error("Email failed:", err.message);
}


    // Reduce stock
    for (const item of order.items) {
      const product = await Product.findById(item.productId)
      if (!product) continue

      const variant = product.variants.find(
        v => v.size === item.size && v.color === item.color
      )

      if (variant) {
        variant.stock -= item.quantity
        if (variant.stock < 0) variant.stock = 0
      }

      await product.save()
    }

    res.status(201).json(order)

  } catch (error) {
  console.error("🔥 FULL ERROR:", error)
  console.error("🔥 STACK:", error.stack)

  res.status(500).json({
    message: error.message,
    stack: error.stack
  })
}
}

// Track Order
exports.trackOrder = async (req, res, next) => {
  try {
    const { orderId, email } = req.body

    if (!orderId || !email) {
      res.status(400)
      throw new Error('Order ID and email are required')
    }

    const order = await Order.findOne({
      orderId: orderId.toUpperCase(),
      email: email.toLowerCase()
    })

    if (!order) {
      res.status(404)
      throw new Error('Order not found')
    }

    res.json(order)

  } catch (error) {
    next(error)
  }
}

// Get Logged-in User Orders
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
    res.json(orders)
  } catch (error) {
    next(error)
  }
}
