const EmailTemplate = require('../models/EmailTemplate')
const EmailCampaign = require('../models/EmailCampaign')
const EmailLog = require('../models/EmailLog')

exports.getEmailData = async (req, res) => {
  try {
    const templates = await EmailTemplate.find()
    const campaigns = await EmailCampaign.find().sort({ createdAt: -1 })
    const logs = await EmailLog.find().sort({ createdAt: -1 }).limit(100)

    res.json({ templates, campaigns, logs })
  } catch (err) {
    res.status(500).json({ message: 'Email fetch error' })
  }
}

exports.updateTemplate = async (req, res) => {
  const { id } = req.params
  await EmailTemplate.findOneAndUpdate({ templateId: id }, req.body)
  res.json({ success: true })
}

exports.createCampaign = async (req, res) => {
  const campaign = await EmailCampaign.create(req.body)
  res.json(campaign)
}

exports.sendCampaignNow = async (req, res) => {
  const { id } = req.params

  await EmailCampaign.findByIdAndUpdate(id, { status: 'sent' })

  res.json({ success: true })
}