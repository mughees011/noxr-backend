// const express = require('express');
// const router = express.Router();
// const Discount = require('../models/Discount');

// // Get all discounts (admin)
// router.get('/admin/all', async (req, res) => {
//   try {
//     const discounts = await Discount.find().sort({ createdAt: -1 });
//     res.json(discounts);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Get single discount (admin)
// router.get('/admin/:id', async (req, res) => {
//   try {
//     const discount = await Discount.findById(req.params.id);
//     if (!discount) {
//       return res.status(404).json({ message: 'Discount not found' });
//     }
//     res.json(discount);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Validate discount code (public - used at checkout)
// router.post('/validate', async (req, res) => {
//   try {
//     const { code, orderAmount, userEmail, cartItems } = req.body;
    
//     if (!code) {
//       return res.status(400).json({ valid: false, message: 'Please enter a discount code' });
//     }
    
//     // Find discount by code
//     const discount = await Discount.findOne({ 
//       code: code.toUpperCase().trim() 
//     });
    
//     if (!discount) {
//       return res.status(404).json({ valid: false, message: 'Invalid discount code' });
//     }
    
//     // Check if valid
//     const validation = discount.isValid(orderAmount, userEmail);
//     if (!validation.valid) {
//       return res.status(400).json(validation);
//     }
    
//     // Check if applicable to products in cart
//     if (discount.applicableProducts.length > 0) {
//       const cartProductIds = cartItems.map(item => item.productId);
//       const hasApplicableProduct = cartProductIds.some(id => 
//         discount.applicableProducts.includes(id)
//       );
      
//       if (!hasApplicableProduct) {
//         return res.status(400).json({ 
//           valid: false, 
//           message: 'This discount code is not applicable to items in your cart' 
//         });
//       }
//     }
    
//     // Calculate discount
//     const discountAmount = discount.calculateDiscount(orderAmount);
    
//     res.json({
//       valid: true,
//       code: discount.code,
//       type: discount.type,
//       value: discount.value,
//       discountAmount,
//       message: `${discount.type === 'percentage' ? discount.value + '%' : 'PKR ' + discount.value} discount applied!`
//     });
    
//   } catch (error) {
//     res.status(500).json({ valid: false, message: error.message });
//   }
// });

// // Apply discount to order (called when order is placed)
// router.post('/apply', async (req, res) => {
//   try {
//     const { code, orderId, userEmail } = req.body;
    
//     const discount = await Discount.findOne({ 
//       code: code.toUpperCase().trim() 
//     });
    
//     if (!discount) {
//       return res.status(404).json({ message: 'Discount not found' });
//     }
    
//     // Increment usage
//     discount.usedCount += 1;
//     discount.usedBy.push({
//       email: userEmail,
//       orderId,
//       usedAt: new Date(),
//     });
    
//     await discount.save();
    
//     res.json({ message: 'Discount applied successfully' });
    
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Create discount (admin)
// router.post('/', async (req, res) => {
//   try {
//     // Ensure code is uppercase
//     if (req.body.code) {
//       req.body.code = req.body.code.toUpperCase().trim();
//     }
    
//     const discount = await Discount.create(req.body);
//     res.status(201).json(discount);
//   } catch (error) {
//     if (error.code === 11000) {
//       return res.status(400).json({ message: 'Discount code already exists' });
//     }
//     res.status(500).json({ message: error.message });
//   }
// });

// // Update discount (admin)
// router.put('/:id', async (req, res) => {
//   try {
//     // Ensure code is uppercase
//     if (req.body.code) {
//       req.body.code = req.body.code.toUpperCase().trim();
//     }
    
//     const discount = await Discount.findByIdAndUpdate(
//       req.params.id,
//       req.body,
//       { new: true, runValidators: true }
//     );
    
//     if (!discount) {
//       return res.status(404).json({ message: 'Discount not found' });
//     }
    
//     res.json(discount);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Delete discount (admin)
// router.delete('/:id', async (req, res) => {
//   try {
//     const discount = await Discount.findByIdAndDelete(req.params.id);
    
//     if (!discount) {
//       return res.status(404).json({ message: 'Discount not found' });
//     }
    
//     res.json({ message: 'Discount deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Toggle active status (admin)
// router.patch('/:id/toggle', async (req, res) => {
//   try {
//     const discount = await Discount.findById(req.params.id);
    
//     if (!discount) {
//       return res.status(404).json({ message: 'Discount not found' });
//     }
    
//     discount.isActive = !discount.isActive;
//     await discount.save();
    
//     res.json(discount);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// module.exports = router;





const express = require('express');
const router = express.Router();
const Discount = require('../models/Discount');
const adminAuth = require('../middleware/adminAuth');

// ── PUBLIC (storefront) ───────────────────────────────────────────────────────

// Validate discount code at checkout
router.post('/validate', async (req, res) => {
  try {
    const { code, orderAmount, userEmail, cartItems } = req.body;

    if (!code) {
      return res.status(400).json({ valid: false, message: 'Please enter a discount code' });
    }

    const discount = await Discount.findOne({ code: code.toUpperCase().trim() });

    if (!discount) {
      return res.status(404).json({ valid: false, message: 'Invalid discount code' });
    }

    const validation = discount.isValid(orderAmount, userEmail);
    if (!validation.valid) {
      return res.status(400).json(validation);
    }

    if (discount.applicableProducts.length > 0) {
      const cartProductIds = cartItems.map(item => item.productId);
      const hasApplicableProduct = cartProductIds.some(id =>
        discount.applicableProducts.includes(id)
      );
      if (!hasApplicableProduct) {
        return res.status(400).json({
          valid: false,
          message: 'This discount code is not applicable to items in your cart',
        });
      }
    }

    const discountAmount = discount.calculateDiscount(orderAmount);

    res.json({
      valid: true,
      code: discount.code,
      type: discount.type,
      value: discount.value,
      discountAmount,
      message: `${discount.type === 'percentage' ? discount.value + '%' : 'PKR ' + discount.value} discount applied!`,
    });
  } catch (error) {
    res.status(500).json({ valid: false, message: error.message });
  }
});

// Apply discount when order is placed (called internally at checkout)
router.post('/apply', async (req, res) => {
  try {
    const { code, orderId, userEmail } = req.body;

    const discount = await Discount.findOne({ code: code.toUpperCase().trim() });
    if (!discount) {
      return res.status(404).json({ message: 'Discount not found' });
    }

    discount.usedCount += 1;
    discount.usedBy.push({ email: userEmail, orderId, usedAt: new Date() });
    await discount.save();

    res.json({ message: 'Discount applied successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── ADMIN (protected) ─────────────────────────────────────────────────────────

// Get all discounts
router.get('/admin/all', adminAuth, async (req, res) => {
  try {
    const discounts = await Discount.find().sort({ createdAt: -1 });
    res.json(discounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single discount
router.get('/admin/:id', adminAuth, async (req, res) => {
  try {
    const discount = await Discount.findById(req.params.id);
    if (!discount) return res.status(404).json({ message: 'Discount not found' });
    res.json(discount);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create discount
router.post('/', adminAuth, async (req, res) => {
  try {
    if (req.body.code) req.body.code = req.body.code.toUpperCase().trim();
    const discount = await Discount.create(req.body);
    res.status(201).json(discount);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Discount code already exists' });
    }
    res.status(500).json({ message: error.message });
  }
});

// Update discount
router.put('/:id', adminAuth, async (req, res) => {
  try {
    if (req.body.code) req.body.code = req.body.code.toUpperCase().trim();
    const discount = await Discount.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!discount) return res.status(404).json({ message: 'Discount not found' });
    res.json(discount);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete discount
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const discount = await Discount.findByIdAndDelete(req.params.id);
    if (!discount) return res.status(404).json({ message: 'Discount not found' });
    res.json({ message: 'Discount deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Toggle active status
router.patch('/:id/toggle', adminAuth, async (req, res) => {
  try {
    const discount = await Discount.findById(req.params.id);
    if (!discount) return res.status(404).json({ message: 'Discount not found' });
    discount.isActive = !discount.isActive;
    await discount.save();
    res.json(discount);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
