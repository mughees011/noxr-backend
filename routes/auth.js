// const express = require('express');
// const router = express.Router();
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
// const User = require('../models/User');

// // Middleware to verify JWT token
// const auth = async (req, res, next) => {
//   try {
//     const token = req.header('Authorization')?.replace('Bearer ', '');
    
//     if (!token) {
//       return res.status(401).json({ message: 'No authentication token' });
//     }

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

// // Register
// router.post('/register', async (req, res) => {
//   try {
//     const { name, email, password } = req.body;

//     // Check if user exists
//     const existingUser = await User.findOne({ email: email.toLowerCase() });
//     if (existingUser) {
//       return res.status(400).json({ message: 'Email already registered' });
//     }

//     // Hash password
//     const hashedPassword = await bcrypt.hash(password, 10);

//     // Create user
//     const user = await User.create({
//       name,
//       email: email.toLowerCase(),
//       password: hashedPassword,
//     });

//     // Generate token
//     const token = jwt.sign(
//       { userId: user._id },
//       process.env.JWT_SECRET || 'your-secret-key',
//       { expiresIn: '30d' }
//     );

//     res.status(201).json({
//       token,
//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//       },
//     });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Login
// router.post('/login', async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     // Find user
//     const user = await User.findOne({ email: email.toLowerCase() });
//     if (!user) {
//       return res.status(401).json({ message: 'Invalid credentials' });
//     }

//     // Check password
//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return res.status(401).json({ message: 'Invalid credentials' });
//     }

//     // Generate token
//     const token = jwt.sign(
//       { userId: user._id },
//       process.env.JWT_SECRET || 'your-secret-key',
//       { expiresIn: '30d' }
//     );

//     res.json({
//       token,
//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//       },
//     });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Get current user (with addresses and wishlist)
// router.get('/me', auth, async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id)
//       .select('-password')
//       .populate('wishlist.productId', 'name price images slug');

//     // Format wishlist
//     const formattedWishlist = user.wishlist.map(item => ({
//       _id: item._id,
//       productId: item.productId._id,
//       name: item.productId.name,
//       price: item.productId.price,
//       image: item.productId.images?.[0]?.url || '',
//       inStock: true, // You can add stock check logic here
//     }));

//     res.json({
//       _id: user._id,
//       name: user.name,
//       email: user.email,
//       phone: user.phone || '',
//       createdAt: user.createdAt,
//       addresses: user.addresses || [],
//       wishlist: formattedWishlist,
//     });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Update profile
// router.put('/update', auth, async (req, res) => {
//   try {
//     const { name, email, phone } = req.body;

//     const user = await User.findById(req.user._id);

//     if (name) user.name = name;
//     if (email) user.email = email.toLowerCase();
//     if (phone !== undefined) user.phone = phone;

//     await user.save();

//     res.json({
//       _id: user._id,
//       name: user.name,
//       email: user.email,
//       phone: user.phone,
//     });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Add address
// router.post('/address', auth, async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id);

//     const newAddress = {
//       id: Date.now().toString(),
//       ...req.body,
//     };

//     // If this is the first address or marked as default, set it as default
//     if (user.addresses.length === 0 || req.body.isDefault) {
//       // Remove default from all other addresses
//       user.addresses.forEach(addr => {
//         addr.isDefault = false;
//       });
//       newAddress.isDefault = true;
//     }

//     user.addresses.push(newAddress);
//     await user.save();

//     res.json(user.addresses);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Update address
// router.put('/address/:id', auth, async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id);
//     const address = user.addresses.id(req.params.id);

//     if (!address) {
//       return res.status(404).json({ message: 'Address not found' });
//     }

//     Object.assign(address, req.body);

//     // If setting as default, remove default from others
//     if (req.body.isDefault) {
//       user.addresses.forEach(addr => {
//         if (addr.id !== req.params.id) {
//           addr.isDefault = false;
//         }
//       });
//     }

//     await user.save();

//     res.json(user.addresses);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Delete address
// router.delete('/address/:id', auth, async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id);
    
//     const addressIndex = user.addresses.findIndex(
//       addr => addr.id === req.params.id
//     );

//     if (addressIndex === -1) {
//       return res.status(404).json({ message: 'Address not found' });
//     }

//     // Don't allow deleting default address if there are others
//     if (user.addresses[addressIndex].isDefault && user.addresses.length > 1) {
//       return res.status(400).json({ 
//         message: 'Cannot delete default address. Set another address as default first.' 
//       });
//     }

//     user.addresses.splice(addressIndex, 1);
//     await user.save();

//     res.json(user.addresses);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Add to wishlist
// router.post('/wishlist/:productId', auth, async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id);

//     // Check if already in wishlist
//     const exists = user.wishlist.find(
//       item => item.productId.toString() === req.params.productId
//     );

//     if (exists) {
//       return res.status(400).json({ message: 'Product already in wishlist' });
//     }

//     user.wishlist.push({ productId: req.params.productId });
//     await user.save();

//     const updatedUser = await User.findById(req.user._id)
//       .populate('wishlist.productId', 'name price images slug');

//     res.json(updatedUser.wishlist);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Remove from wishlist
// router.delete('/wishlist/:productId', auth, async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id);

//     user.wishlist = user.wishlist.filter(
//       item => item.productId.toString() !== req.params.productId
//     );

//     await user.save();

//     const updatedUser = await User.findById(req.user._id)
//       .populate('wishlist.productId', 'name price images slug');

//     res.json(updatedUser.wishlist);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Change password
// router.put('/change-password', auth, async (req, res) => {
//   try {
//     const { currentPassword, newPassword } = req.body;

//     const user = await User.findById(req.user._id);

//     // Verify current password
//     const isMatch = await bcrypt.compare(currentPassword, user.password);
//     if (!isMatch) {
//       return res.status(401).json({ message: 'Current password is incorrect' });
//     }

//     // Hash new password
//     user.password = await bcrypt.hash(newPassword, 10);
//     await user.save();

//     res.json({ message: 'Password updated successfully' });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// // Delete account
// router.delete('/delete-account', auth, async (req, res) => {
//   try {
//     await User.findByIdAndDelete(req.user._id);
//     res.json({ message: 'Account deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// });

// module.exports = router;






const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to verify JWT token
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No authentication token' });
    }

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

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current user (with addresses and wishlist)
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('wishlist.productId', 'name price images slug');

    // Format wishlist
    const formattedWishlist = user.wishlist.map(item => ({
      _id: item._id,
      productId: item.productId._id,
      name: item.productId.name,
      price: item.productId.price,
      image: item.productId.images?.[0]?.url || '',
      inStock: true, // You can add stock check logic here
    }));

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      createdAt: user.createdAt,
      addresses: user.addresses || [],
      wishlist: formattedWishlist,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update profile
router.put('/update', auth, async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (email) user.email = email.toLowerCase();
    if (phone !== undefined) user.phone = phone;

    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add address
router.post('/address', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    const newAddress = {
      id: Date.now().toString(),
      ...req.body,
    };

    // If this is the first address or marked as default, set it as default
    if (user.addresses.length === 0 || req.body.isDefault) {
      // Remove default from all other addresses
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
      newAddress.isDefault = true;
    }

    user.addresses.push(newAddress);
    await user.save();

    res.json(user.addresses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update address
router.put('/address/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const address = user.addresses.id(req.params.id);

    if (!address) {
      return res.status(404).json({ message: 'Address not found' });
    }

    Object.assign(address, req.body);

    // If setting as default, remove default from others
    if (req.body.isDefault) {
      user.addresses.forEach(addr => {
        if (addr.id !== req.params.id) {
          addr.isDefault = false;
        }
      });
    }

    await user.save();

    res.json(user.addresses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete address
router.delete('/address/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    const addressIndex = user.addresses.findIndex(
      addr => addr.id === req.params.id
    );

    if (addressIndex === -1) {
      return res.status(404).json({ message: 'Address not found' });
    }

    // Don't allow deleting default address if there are others
    if (user.addresses[addressIndex].isDefault && user.addresses.length > 1) {
      return res.status(400).json({ 
        message: 'Cannot delete default address. Set another address as default first.' 
      });
    }

    user.addresses.splice(addressIndex, 1);
    await user.save();

    res.json(user.addresses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add to wishlist
router.post('/wishlist/:productId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    // Check if already in wishlist
    const exists = user.wishlist.find(
      item => item.productId.toString() === req.params.productId
    );

    if (exists) {
      return res.status(400).json({ message: 'Product already in wishlist' });
    }

    user.wishlist.push({ productId: req.params.productId });
    await user.save();

    const updatedUser = await User.findById(req.user._id)
      .populate('wishlist.productId', 'name price images slug');

    res.json(updatedUser.wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Remove from wishlist
router.delete('/wishlist/:productId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    user.wishlist = user.wishlist.filter(
      item => item.productId.toString() !== req.params.productId
    );

    await user.save();

    const updatedUser = await User.findById(req.user._id)
      .populate('wishlist.productId', 'name price images slug');

    res.json(updatedUser.wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Change password
router.put('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id);

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    // Hash new password
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete account
router.delete('/delete-account', auth, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;