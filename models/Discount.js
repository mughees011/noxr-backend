const mongoose = require('mongoose');

const discountSchema = new mongoose.Schema(
  {
    // Basic Info
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    
    // Discount Type
    type: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true,
      default: 'percentage',
    },
    
    // Discount Value
    value: {
      type: Number,
      required: true,
      min: 0,
    },
    
    // Usage Limits
    maxUses: {
      type: Number,
      default: null, // null = unlimited
    },
    usedCount: {
      type: Number,
      default: 0,
    },
    maxUsesPerCustomer: {
      type: Number,
      default: 1,
    },
    
    // Minimum Order
    minOrderAmount: {
      type: Number,
      default: 0,
    },
    
    // Date Range
    startDate: {
      type: Date,
      default: Date.now,
    },
    expiryDate: {
      type: Date,
      default: null, // null = no expiry
    },
    
    // Status
    isActive: {
      type: Boolean,
      default: true,
    },
    
    // Applicable Products (empty = all products)
    applicableProducts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      }
    ],
    
    // Applicable Categories (empty = all categories)
    applicableCategories: [
      {
        type: String,
      }
    ],
    
    // Usage Tracking
    usedBy: [
      {
        email: String,
        orderId: String,
        usedAt: Date,
      }
    ],
  },
  {
    timestamps: true,
  }
);

// Method to check if discount is valid
discountSchema.methods.isValid = function(orderAmount, userEmail) {
  // Check if active
  if (!this.isActive) {
    return { valid: false, message: 'This discount code is inactive' };
  }
  
  // Check date range
  const now = new Date();
  if (this.startDate && now < this.startDate) {
    return { valid: false, message: 'This discount code is not yet active' };
  }
  if (this.expiryDate && now > this.expiryDate) {
    return { valid: false, message: 'This discount code has expired' };
  }
  
  // Check max uses
  if (this.maxUses !== null && this.usedCount >= this.maxUses) {
    return { valid: false, message: 'This discount code has reached its usage limit' };
  }
  
  // Check minimum order amount
  if (orderAmount < this.minOrderAmount) {
    return { 
      valid: false, 
      message: `Minimum order of PKR ${this.minOrderAmount.toLocaleString()} required for this code` 
    };
  }
  
  // Check per-customer usage
  if (userEmail && this.maxUsesPerCustomer > 0) {
    const customerUses = this.usedBy.filter(u => u.email === userEmail).length;
    if (customerUses >= this.maxUsesPerCustomer) {
      return { valid: false, message: 'You have already used this discount code' };
    }
  }
  
  return { valid: true };
};

// Method to calculate discount amount
discountSchema.methods.calculateDiscount = function(orderAmount) {
  if (this.type === 'percentage') {
    return Math.round((orderAmount * this.value) / 100);
  } else {
    return Math.min(this.value, orderAmount); // Can't discount more than order total
  }
};

const Discount = mongoose.model('Discount', discountSchema);

module.exports = Discount;