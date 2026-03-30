// const express = require('express');
// const router = express.Router();
// const Order = require('../models/Order');
// const Product = require('../models/Product');
// const generateOrderId = require('../utils/generateOrderId');
// const { sendOrderEmail } = require('../utils/sendOrderEmail');

// // Middleware to verify JWT token
// const auth = async (req, res, next) => {
//   try {
//     const token = req.header('Authorization')?.replace('Bearer ', '');
    
//     if (!token) {
//       return res.status(401).json({ message: 'No authentication token' });
//     }

//     const jwt = require('jsonwebtoken');
//     const User = require('../models/User');
    
//     const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
//     const user = await User.findById(decoded.userId);

//     if (!user) {
//       return res.status(401).json({ message: 'User not found' });
//     }

//     req.user = user;
//     next();
//   } catch (error) {
//     res.status(401).json({ message: 'Invalid token' });
//   }
// };

// // Create Order
// router.post('/', async (req, res) => {
//   console.log("📦 ORDER BODY:", req.body);
//   try {
//     const { items, total, email, shippingAddress = {}, paymentMethod } = req.body;

// const safeShippingAddress = {
//   fullName: shippingAddress.fullName || '',
//   phone: shippingAddress.phone || '',
//   address: shippingAddress.address || '',
//   city: shippingAddress.city || '',
//   province: shippingAddress.province || '',
//   postal: shippingAddress.postal || '00000', // fallback
// };

//     const order = await Order.create({
//   orderId: generateOrderId(),
//   user: req.user ? req.user._id : null,
//   email,
//   items,
//   shippingAddress: safeShippingAddress, // ✅ FIXED
//   paymentMethod,
//   total,
//   status: 'processing',
//   estimatedDelivery: '3-5 business days',
//   timeline: [
//     {
//       status: 'Order Placed',
//       date: new Date().toLocaleString(),
//       description: 'Your order has been received',
//       completed: true
//     },
//     {
//       status: 'Processing',
//       date: new Date().toLocaleString(),
//       description: 'Your order is being prepared',
//       completed: true
//     },
//     {
//       status: 'Shipped',
//       date: '',
//       description: 'Package dispatched',
//       completed: false
//     },
//     {
//       status: 'Delivered',
//       date: '',
//       description: 'Package has been delivered',
//       completed: false
//     }
//   ]
// });

//     console.log('✅ Order created:', order.orderId);

//     // Send confirmation email (won't block order creation)
//     sendOrderEmail({
//       customerEmail: order.email,
//       customerName: shippingAddress?.fullName || "Valued Customer",
//       orderId: order.orderId,
//       orderTotal: order.total,
//       orderItems: order.items,
//       shippingAddress: order.shippingAddress
//     })
//       .then(result => {
//         if (result.success) {
//           console.log('✅ Confirmation email sent to:', order.email);
//         } else {
//           console.warn('⚠️  Email failed but order created:', result.error);
//         }
//       })
//       .catch(err => {
//         console.error('❌ Email error (order still created):', err.message);
//       });

//     // Reduce stock
//     for (const item of order.items) {
//       const product = await Product.findById(item.productId);
//       if (!product) continue;

//       const variant = product.variants.find(
//         v => v.size === item.size && v.color === item.color
//       );

//       if (variant) {
//         variant.stock -= item.quantity;
//         if (variant.stock < 0) variant.stock = 0;
//       }

//       await product.save();
//     }

//     res.status(201).json(order);

//   } catch (error) {
//     console.error("🔥 FULL ERROR:", error);
//     console.error("🔥 STACK:", error.stack);

//     res.status(500).json({
//       message: error.message,
//       stack: error.stack
//     });
//   }
// });

// // Get user's orders (authenticated)
// router.get('/my-orders', auth, async (req, res) => {
//   try {
//     const orders = await Order.find({ user: req.user._id })
//       .sort({ createdAt: -1 });
    
//     res.json(orders);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Track Order (public)
// router.post('/track', async (req, res) => {
//   try {
//     const { orderId, email } = req.body;

//     if (!orderId || !email) {
//       return res.status(400).json({ message: 'Order ID and email are required' });
//     }

//     const order = await Order.findOne({
//       orderId: orderId.toUpperCase(),
//       email: email.toLowerCase()
//     });

//     if (!order) {
//       return res.status(404).json({ message: 'Order not found' });
//     }

//     res.json(order);

//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Get single order by ID (authenticated)
// router.get('/:id', auth, async (req, res) => {
//   try {
//     const order = await Order.findById(req.params.id);

//     if (!order) {
//       return res.status(404).json({ message: 'Order not found' });
//     }

//     // Check if order belongs to user
//     if (order.user && order.user.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ message: 'Unauthorized' });
//     }

//     res.json(order);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Get all orders (admin only)
// router.get('/', async (req, res) => {
//   try {
//     const orders = await Order.find().sort({ createdAt: -1 });
//     res.json(orders);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Update order (admin only)
// router.put('/:id', async (req, res) => {
//   try {
//     const order = await Order.findByIdAndUpdate(
//       req.params.id,
//       req.body,
//       { new: true, runValidators: true }
//     );

//     if (!order) {
//       return res.status(404).json({ message: 'Order not found' });
//     }

//     res.json(order);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Delete order (admin only)
// router.delete('/:id', async (req, res) => {
//   try {
//     const order = await Order.findByIdAndDelete(req.params.id);

//     if (!order) {
//       return res.status(404).json({ message: 'Order not found' });
//     }

//     res.json({ message: 'Order deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// module.exports = router;









const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const generateOrderId = require('../utils/generateOrderId');
const { sendOrderEmail } = require('../utils/sendOrderEmail');

// Middleware to verify JWT token
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No authentication token' });
    }

    const jwt = require('jsonwebtoken');
    const User = require('../models/User');
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Create Order
router.post('/', async (req, res) => {
  console.log("📦 ORDER BODY:", req.body);
  try {
    const { items, total, email, shippingAddress = {}, paymentMethod } = req.body;

const safeShippingAddress = {
  fullName: shippingAddress.fullName || '',
  phone: shippingAddress.phone || '',
  address: shippingAddress.address || '',
  city: shippingAddress.city || '',
  province: shippingAddress.province || '',
  postal: shippingAddress.postal || '00000', // fallback
};

    const order = await Order.create({
  orderId: generateOrderId(),
  user: req.user ? req.user._id : null,
  email,
  items,
  shippingAddress: safeShippingAddress, // ✅ FIXED
  paymentMethod,
  total,
  status: 'processing',
  estimatedDelivery: '3-5 business days',
  timeline: [
    {
      status: 'Order Placed',
      date: new Date().toLocaleString(),
      description: 'Your order has been received',
      completed: true
    },
    {
      status: 'Processing',
      date: new Date().toLocaleString(),
      description: 'Your order is being prepared',
      completed: true
    },
    {
      status: 'Shipped',
      date: '',
      description: 'Package dispatched',
      completed: false
    },
    {
      status: 'Delivered',
      date: '',
      description: 'Package has been delivered',
      completed: false
    }
  ]
});

    console.log('✅ Order created:', order.orderId);

    // Send confirmation email (won't block order creation)
    sendOrderEmail({
      customerEmail: order.email,
      customerName: shippingAddress?.fullName || "Valued Customer",
      orderId: order.orderId,
      orderTotal: order.total,
      orderItems: order.items,
      shippingAddress: order.shippingAddress
    })
      .then(result => {
        if (result.success) {
          console.log('✅ Confirmation email sent to:', order.email);
        } else {
          console.warn('⚠️  Email failed but order created:', result.error);
        }
      })
      .catch(err => {
        console.error('❌ Email error (order still created):', err.message);
      });

    // Reduce stock
    for (const item of order.items) {
      const product = await Product.findById(item.productId);
      if (!product) continue;

      const variant = product.variants.find(
        v => v.size === item.size && v.color === item.color
      );

      if (variant) {
        variant.stock -= item.quantity;
        if (variant.stock < 0) variant.stock = 0;
      }

      await product.save();
    }

    res.status(201).json(order);

  } catch (error) {
    console.error("🔥 FULL ERROR:", error);
    console.error("🔥 STACK:", error.stack);

    res.status(500).json({
      message: error.message,
      stack: error.stack
    });
  }
});

// Get user's orders (authenticated)
router.get('/my-orders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Track Order (public)
router.post('/track', async (req, res) => {
  try {
    const { orderId, email } = req.body;

    if (!orderId || !email) {
      return res.status(400).json({ message: 'Order ID and email are required' });
    }

    const order = await Order.findOne({
      orderId: orderId.toUpperCase(),
      email: email.toLowerCase()
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single order by ID (authenticated)
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if order belongs to user
    if (order.user && order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all orders (admin only)
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update order (admin only)
router.put('/:id', async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete order (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;