const mongoose = require('mongoose')
const generateOrderId = require('../utils/generateOrderId')

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  email: {
    type: String,
    required: true
  },

  shippingAddress: {
    fullName: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    province: {
      type: String,
      required: true
    },
    postal: {
      type: String,
      required: true
    }
  },
  paymentMethod: {
    type: String,
    required: true
  },

  status: {
    type: String,
    enum: ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  paidAt: Date,
  shippedAt: Date,
  deliveredAt: Date,
  cancelledAt: Date,

  total: {
    type: Number,
    required: true
  },
  estimatedDelivery: String,
  trackingNumber: String,
  carrier: String,

  items: [
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    name: {
      type: String,
      required: true
    },
    size: {
      type: String
    },
    color: {
      type: String
    },
    quantity: {
      type: Number,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    image: {
      type: String
    }
  }
],

  timeline: [
    {
      status: String,
      date: String,
      description: String,
      completed: Boolean
    }
  ]
}, { timestamps: true })

module.exports =
  mongoose.models.Order || mongoose.model('Order', orderSchema)