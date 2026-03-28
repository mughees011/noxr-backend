const mongoose = require('mongoose')

const campaignSchema = new mongoose.Schema({
  subject: String,
  previewText: String,
  audience: String,
  schedule: Date,
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'sent'],
    default: 'draft'
  },
  revenueGenerated: { type: Number, default: 0 }
}, { timestamps: true })

module.exports = mongoose.model('EmailCampaign', campaignSchema)