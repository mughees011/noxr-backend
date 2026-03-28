// const mongoose = require('mongoose')
// const bcrypt = require('bcryptjs')

// const userSchema = new mongoose.Schema({
//   name: {
//     type: String,
//     required: true
//   },
//   email: {
//     type: String,
//     required: true,
//     unique: true
//   },
//   password: {
//     type: String,
//     required: true
//   },
//   role: {
//     type: String,
//     enum: ['user', 'admin'],
//     default: 'user'
//   },
//   addresses: [
//     {
//       name: String,
//       address: String,
//       city: String,
//       province: String,
//       postalCode: String,
//       phone: String,
//       isDefault: { type: Boolean, default: false }
//     }
//   ],

//   wishlist: [
//     {
//       productId: {
//         type: mongoose.Schema.Types.ObjectId,
//         ref: 'Product'
//       },
//       name: String,
//       price: Number,
//       image: String,
//       inStock: Boolean
//     }
//   ]

// }, { timestamps: true })


// userSchema.pre('save', async function () {
//   if (!this.isModified('password')) return

//   const salt = await bcrypt.genSalt(10)
//   this.password = await bcrypt.hash(this.password, salt)
// })

// userSchema.methods.matchPassword = async function(enteredPassword) {
//   return await bcrypt.compare(enteredPassword, this.password)
// }

// module.exports = mongoose.model('User', userSchema)







const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  id: String,
  name: String,
  address: String,
  city: String,
  province: String,
  postalCode: String,
  phone: String,
  isDefault: {
    type: Boolean,
    default: false,
  },
}, { _id: false });

const wishlistItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  addedAt: {
    type: Date,
    default: Date.now,
  },
}, { _id: true });

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      default: '',
    },
    addresses: [addressSchema],
    wishlist: [wishlistItemSchema],
    isAdmin: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model('User', userSchema);

module.exports = User;