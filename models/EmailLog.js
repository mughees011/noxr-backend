const mongoose = require('mongoose')

const emailLogSchema = new mongoose.Schema({
  recipient: String,
  template: String,
  status: {
    type: String,
    enum: ['delivered', 'bounced']
  }
}, { timestamps: true })

module.exports = mongoose.model('EmailLog', emailLogSchema)