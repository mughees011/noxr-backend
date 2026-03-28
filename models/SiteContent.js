const mongoose = require('mongoose')

const siteContentSchema = new mongoose.Schema(
  {
    homepage: {
      heroHeadline: String,
      heroSubtext: String,
      ctaButtonText: String,
      featuredCollectionTitle: String,
      brandStatement: String,
    },
    about: {
      heroText: String,
      missionStatement: String,
      valuesDescription: String,
    },
    sustainability: {
      pageTitle: String,
      introduction: String,
      commitmentBlocks: String,
    },
    footer: {
      brandDescription: String,
      socialLinks: String,
    }
  },
  { timestamps: true }
)

module.exports =
  mongoose.models.SiteContent ||
  mongoose.model('SiteContent', siteContentSchema)