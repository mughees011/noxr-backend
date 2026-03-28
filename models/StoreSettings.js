const mongoose = require('mongoose')

const storeSettingsSchema = new mongoose.Schema(
  {
    brandLogo: String,
    favicon: String,

    currency: {
      type: String,
      default: 'PKR'
    },
    taxRate: {
      type: Number,
      default: 0
    },
    freeShippingThreshold: {
      type: Number,
      default: 0
    },

    supportEmail: String,
    phone: String,
    warehouseAddress: String,

    socialLinks: {
      instagram: String,
      tiktok: String,
      twitter: String
    }
  },
  { timestamps: true }
)

module.exports =
  mongoose.models.StoreSettings ||
  mongoose.model('StoreSettings', storeSettingsSchema)