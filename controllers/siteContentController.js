const SiteContent = require('../models/SiteContent')

// GET content
exports.getContent = async (req, res) => {
  try {
    let content = await SiteContent.findOne()

    if (!content) {
      content = await SiteContent.create({})
    }

    res.json(content)
  } catch (error) {
    res.status(500).json({ message: 'Error fetching content' })
  }
}

// UPDATE content
exports.updateContent = async (req, res) => {
  try {
    let content = await SiteContent.findOne()

    if (!content) {
      content = new SiteContent(req.body)
    } else {
      content.homepage = req.body.homepage
      content.about = req.body.about
      content.sustainability = req.body.sustainability
      content.footer = req.body.footer
    }

    const saved = await content.save()
    res.json(saved)
  } catch (error) {
    res.status(400).json({ message: 'Error updating content' })
  }
}