const User = require('../models/User')
const jwt = require('jsonwebtoken')

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  })
}

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' })
    }

    const userExists = await User.findOne({ email })

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' })
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'user'
    })

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    })

  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
}

exports.login = async (req, res) => {
  const { email, password } = req.body

  const user = await User.findOne({ email })

  if (user && await user.matchPassword(password)) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    })
  } else {
    res.status(401).json({ message: 'Invalid credentials' })
  }
}

exports.getMe = async (req, res) => {
  const user = await User.findById(req.user._id).select('-password')

  res.json(user)
}


exports.addAddress = async (req, res) => {
  const user = await User.findById(req.user._id)

  const newAddress = {
    ...req.body,
    _id: new mongoose.Types.ObjectId()
  }

  user.addresses.push(newAddress)

  await user.save()

  res.json(user.addresses)
}

exports.deleteAddress = async (req, res) => {
  const user = await User.findById(req.user._id)

  user.addresses = user.addresses.filter(
    addr => addr._id.toString() !== req.params.id
  )

  await user.save()

  res.json(user.addresses)
}


exports.addToWishlist = async (req, res) => {
  const user = await User.findById(req.user._id)

  const exists = user.wishlist.find(
    item => item.productId.toString() === req.body.productId
  )

  if (exists) {
    return res.status(400).json({ message: 'Already exists' })
  }

  user.wishlist.push(req.body)

  await user.save()

  res.json(user.wishlist)
}

exports.removeFromWishlist = async (req, res) => {
  const user = await User.findById(req.user._id)

  user.wishlist = user.wishlist.filter(
    item => item.productId.toString() !== req.params.id
  )

  await user.save()

  res.json(user.wishlist)
}