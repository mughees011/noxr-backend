// const express = require('express')
// const router = express.Router()
// const {
//   getMessages,
//   replyToMessage
// } = require('../controllers/supportController')

// const adminAuth = require('../middleware/adminAuth')

// router.get('/support', adminAuth, getMessages)
// router.post('/support/:id/reply', adminAuth, replyToMessage)

// module.exports = router





const express = require('express')
const router = express.Router()
const Contact = require('../models/Contact')

/* GET all support messages */
router.get('/', async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 })

    const formatted = messages.map(msg => ({
      id: msg._id,
      customerName: msg.name,
      customerEmail: msg.email,
      subject: msg.subject,
      message: msg.message,
      createdAt: msg.createdAt,
      status: msg.status,
      adminReply: msg.adminReply
    }))

    res.json(formatted)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

/* Reply to message */
router.post('/:id/reply', async (req, res) => {
  try {
    const { reply } = req.body
    const { id } = req.params

    const message = await Contact.findById(id)
    if (!message) return res.status(404).json({ message: 'Not found' })

    message.status = 'replied'
    message.adminReply = reply
    await message.save()

    // Later we add email sending here

    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router