const express = require('express')
const router = express.Router()
const Contact = require('../models/Contact')

router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'All fields required' })
    }

    const newMessage = await Contact.create({
      name,
      email,
      subject,
      message
    })

    res.status(201).json({ success: true, data: newMessage })

  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
