const SupportMessage = require('../models/SupportMessage')

// GET all messages
exports.getMessages = async (req, res) => {
  try {
    const messages = await SupportMessage.find().sort({ createdAt: -1 })

    res.json(messages.map(msg => ({
      id: msg._id,
      customerName: msg.customerName,
      customerEmail: msg.customerEmail,
      subject: msg.subject,
      message: msg.message,
      createdAt: msg.createdAt,
      status: msg.status,
      adminReply: msg.adminReply
    })))
  } catch (error) {
    res.status(500).json({ message: 'Error fetching support messages' })
  }
}

// SEND reply
exports.replyToMessage = async (req, res) => {
  try {
    const { reply } = req.body

    const message = await SupportMessage.findById(req.params.id)

    if (!message) {
      return res.status(404).json({ message: 'Message not found' })
    }

    message.adminReply = reply
    message.status = 'replied'
    message.repliedAt = new Date()

    await message.save()

    res.json({ success: true })
  } catch (error) {
    res.status(400).json({ message: 'Error sending reply' })
  }
}