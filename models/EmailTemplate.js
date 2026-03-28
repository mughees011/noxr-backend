const mongoose = require('mongoose')

const emailTemplateSchema = new mongoose.Schema({
  templateId: { type: String, unique: true },
  name: String,
  subject: String,
  bodyHtml: String,
  branding: String,
  footer: String,
  buttonText: String
}, { timestamps: true })

module.exports = mongoose.model('EmailTemplate', emailTemplateSchema)