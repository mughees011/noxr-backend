const mongoose = require('mongoose')

const supportMessageSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      required: true,
      unique: true
    },
    customerName: String,
    customerEmail: String,
    subject: String,
    message: String,
    status: {
      type: String,
      enum: ['new', 'replied'],
      default: 'new'
    },
    adminReply: String,
    repliedAt: Date
  },
  { timestamps: true }
)

module.exports =
  mongoose.models.SupportMessage ||
  mongoose.model('SupportMessage', supportMessageSchema)