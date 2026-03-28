// const mongoose = require('mongoose')

// const collectionSchema = new mongoose.Schema(
//   {
//     name: {
//       type: String,
//       required: true
//     },
//     description: {
//       type: String,
//       required: true
//     },
//     slug: {
//       type: String,
//       required: true,
//       unique: true
//     },
//     releaseDate: {
//       type: Date,
//       required: true
//     },
//     isLive: {
//       type: Boolean,
//       default: false
//     },
//     isFeatured: {
//       type: Boolean,
//       default: false
//     },
//     productIds: [
//       {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'Product'
//       }
//     ],
//     image: {
//       type: String
//     }
//   },
//   { timestamps: true }
// )

// module.exports =
//   mongoose.models.Collection ||
//   mongoose.model('Collection', collectionSchema)




const mongoose = require('mongoose');

const collectionSchema = new mongoose.Schema(
  {
    // Basic Info
    name: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    
    // Descriptions
    tagline: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      required: true,
    },
    shortDescription: {
      type: String,
      default: '',
    },
    
    // Images
    heroImage: {
      type: String,
      default: '',
    },
    thumbnailImage: {
      type: String,
      default: '',
    },
    gallery: [
      {
        url: String,
        alt: String,
        position: Number,
      }
    ],
    
    // Products
    productIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      }
    ],
    
    // Status & Visibility
    isLive: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    
    // Release Info
    releaseDate: {
      type: Date,
      default: Date.now,
    },
    season: {
      type: String,
      default: '',
    },
    
    // Stats (auto-calculated)
    productCount: {
      type: Number,
      default: 0,
    },
    
    // Display Order
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-update productCount before saving
collectionSchema.pre('save', function(next) {
  this.productCount = this.productIds.length;
  next();
});

const Collection = mongoose.model('Collection', collectionSchema);

module.exports = Collection;