const mongoose = require('mongoose')

const returnSchema = new mongoose.Schema(
  {
    returnId: {
      type: String,
      required: true,
      unique: true
    },
    orderId: {
      type: String,
      required: true
    },
    customer: {
      name: String,
      email: String
    },
    product: {
      name: String,
      image: String
    },
    reason: String,
    condition: String,
    customerNotes: String,
    refundAmount: Number,
    dateRequested: {
      type: Date,
      default: Date.now
    },
    dateProcessed: Date,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'refunded'],
      default: 'pending'
    }
  },
  { timestamps: true }
)

module.exports =
  mongoose.models.Return ||
  mongoose.model('Return', returnSchema)