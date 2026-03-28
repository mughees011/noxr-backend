// const mongoose = require('mongoose')

// const variantSchema = new mongoose.Schema({
//   size: { type: String, required: true },
//   color: { type: String, required: true },
//   colorHex: { type: String },
//   stock: { type: Number, required: true },

//   images: [
//     {
//       type: String
//     }
//   ],
//   details: {
//     fabric: String,
//     weight: String,
//     fit: String,
//   features: [String]
//   }
// })

// const imageSchema = new mongoose.Schema({
//   url: { type: String, required: true },
//   isPrimary: { type: Boolean, default: false }
// })

// const productSchema = new mongoose.Schema({
//   name: { type: String, required: true },
//   slug: { type: String, unique: true },
//   description: { type: String, required: true },
//   price: { type: Number, required: true },
//   category: { type: String, required: true },
//   images: [imageSchema],
//   variants: [variantSchema],
//   featured: { type: Boolean, default: false }
// }, { timestamps: true })

// productSchema.pre('save', function() {
//   if (!this.slug) {
//     this.slug = this.name.toLowerCase().replace(/\s+/g, '-')
//   }
// })

// module.exports = mongoose.model('Product', productSchema)





const mongoose = require('mongoose')

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      default: 0,
    },
    compareAtPrice: {
      type: Number,
      default: 0,
    },
    costPrice: {
      type: Number,
      default: 0,
    },
    shortFabricNote: {
      type: String,
      default: '',
    },
    editorialLine: {
      type: String,
      default: '',
    },
    lowStockThreshold: {
      type: Number,
      default: 5,
    },
    
    // VARIANTS
    variants: [
      {
        size: String,
        color: String,
        stock: { type: Number, default: 0 },
      },
    ],
    
    // IMAGES
    images: [
      {
        url: String,
        alt: String,
        color: String,
        position: { type: Number, default: 0 },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    
    // DETAILS (THIS WAS MISSING OR INCOMPLETE!)
    details: {
      type: {
        fabric: { type: String, default: '' },
        weight: { type: String, default: '' },
        fit: { type: String, default: '' },
        features: { type: [String], default: [] },
        care: { type: [String], default: [] },
      },
      default: () => ({
        fabric: '',
        weight: '',
        fit: '',
        features: [],
        care: [],
      }),
    },
    
    // FIT INFO (THIS WAS MISSING OR INCOMPLETE!)
    fitInfo: {
      type: {
        height: { type: String, default: '' },
        chest: { type: String, default: '' },
        wearing: { type: String, default: '' },
      },
      default: () => ({
        height: '',
        chest: '',
        wearing: '',
      }),
    },
    
    // SOCIAL PROOF
    socialProof: {
      type: {
        rating: { type: Number, default: 4.8 },
        reviewsCount: { type: Number, default: 0 },
        testimonials: { type: [String], default: [] },
      },
      default: () => ({
        rating: 4.8,
        reviewsCount: 0,
        testimonials: [],
      }),
    },
    
    // TECHNICAL SPECS (THIS WAS MISSING OR INCOMPLETE!)
    technicalSpecs: {
      type: {
        garmentCode: { type: String, default: '' },
        fabricOrigin: { type: String, default: '' },
        season: { type: String, default: '' },
      },
      default: () => ({
        garmentCode: '',
        fabricOrigin: '',
        season: '',
      }),
    },
    
    featured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
  },
  {
    timestamps: true, // This adds createdAt and updatedAt automatically
  }
)

const Product = mongoose.model('Product', productSchema)

module.exports = Product