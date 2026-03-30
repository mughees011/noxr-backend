// const express = require('express')
// const cors = require('cors')
// const mongoose = require('mongoose')
// const dotenv = require('dotenv')

// const authRoutes = require('./routes/auth')
// const adminRoutes = require("./routes/adminRoutes")
// const productRoutes = require('./routes/products')
// const orderRoutes = require('./routes/orders')
// const adminOrderRoutes = require("./routes/adminOrderRoutes");
// const adminAnalyticsRoutes = require('./routes/adminAnalytics')
// const collectionRoutes = require('./routes/collectionRoutes')
// const adminContentRoutes = require('./routes/adminContentRoutes')
// const adminReturnRoutes = require('./routes/adminReturnRoutes')
// const adminSettingsRoutes = require('./routes/adminSettingsRoutes')
// const adminSupportRoutes = require('./routes/adminSupportRoutes')
// const adminCustomerRoutes = require('./routes/adminCustomerRoutes')
// const adminEmailRoutes = require('./routes/adminEmailRoutes')
// const contactRoutes = require('./routes/contactRoutes')
// const discountRoutes = require('./routes/discounts')

// const { notFound, errorHandler } = require('./middleware/errorMiddleware')

// dotenv.config()
// // connectDB()

// require('dotenv').config()

// mongoose.connect(process.env.MONGODB_URI)
//   .then(() => console.log("MongoDB Connected"))
//   .catch((err) => {
//     console.error("MongoDB Error:", err.message);
//     process.exit(1);
//   })

// const app = express()

// app.use(cors())
// app.use(express.json())

// app.use('/api/auth', authRoutes)
// app.use('/api/products', productRoutes)
// app.use('/admin', adminRoutes)
// app.use('/api/orders', orderRoutes)
// app.use("/api/admin/orders", adminOrderRoutes)
// app.use('/api/admin', adminAnalyticsRoutes)
// app.use('/api/collections', collectionRoutes)
// app.use('/api/admin', adminContentRoutes)
// app.use('/api/admin', adminReturnRoutes)
// app.use('/api/admin', adminSettingsRoutes)
// app.use('/api/admin/support', adminSupportRoutes)
// app.use('/api/admin', adminCustomerRoutes)
// app.use('/api/admin', adminEmailRoutes)
// app.use('/api/contact', contactRoutes)
// app.use('/api/discounts', discountRoutes)

// app.get('/', (req, res) => {
//   res.send('API Running')
// })

//   app.use(notFound)
//   app.use(errorHandler)
  
//   const PORT = process.env.PORT || 5000
  
//   app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`)
//   })

  




const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const mongoose = require('mongoose')
const dotenv = require('dotenv')
const rateLimit = require('express-rate-limit')

dotenv.config()

const authRoutes = require('./routes/auth')
const adminRoutes = require("./routes/adminRoutes")
const productRoutes = require('./routes/products')
const orderRoutes = require('./routes/orders')
const adminOrderRoutes = require("./routes/adminOrderRoutes")
const adminAnalyticsRoutes = require('./routes/adminAnalytics')
const collectionRoutes = require('./routes/collectionRoutes')
const adminContentRoutes = require('./routes/adminContentRoutes')
const adminReturnRoutes = require('./routes/adminReturnRoutes')
const adminSettingsRoutes = require('./routes/adminSettingsRoutes')
const adminSupportRoutes = require('./routes/adminSupportRoutes')
const adminCustomerRoutes = require('./routes/adminCustomerRoutes')
const adminEmailRoutes = require('./routes/adminEmailRoutes')
const contactRoutes = require('./routes/contactRoutes')
const discountRoutes = require('./routes/discounts')

const { notFound, errorHandler } = require('./middleware/errorMiddleware')

// ─── Validate critical env vars on startup ────────────────────────────────────
if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is not set. Refusing to start.')
  process.exit(1)
}
if (!process.env.MONGODB_URI) {
  console.error('FATAL: MONGODB_URI is not set. Refusing to start.')
  process.exit(1)
}

// ─── Database ─────────────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch((err) => {
    console.error('MongoDB Error:', err.message)
    process.exit(1)
  })

const app = express()

// ─── Security: Helmet (sets safe HTTP headers) ────────────────────────────────
app.use(helmet())

// ─── Security: CORS (locked to your Vercel frontend) ─────────────────────────
const extraOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',').map(o => o.trim()).filter(Boolean)

const ALLOWED_ORIGINS = [
  'https://noxr.vercel.app',
  ...extraOrigins,
]

app.use(cors({
  origin: (origin, callback) => {
    // Allow server-to-server (no origin header) and whitelisted origins
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('CORS: origin not allowed'))
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}))

// ─── Body parser (10kb limit blocks oversized payload attacks) ────────────────
app.use(express.json({ limit: '10kb' }))

// ─── Rate Limiting ────────────────────────────────────────────────────────────

// Tight limiter for login / register (stops brute-force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 min window
  max: 20,                    // 20 attempts per IP
  message: { message: 'Too many attempts. Try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
})

// General limiter for all other API calls
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 min window
  max: 200,                   // 200 requests per IP
  message: { message: 'Too many requests. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
})

app.use('/api/', generalLimiter)

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',         authLimiter, authRoutes)   // tight on auth
app.use('/admin',            authLimiter, adminRoutes)  // tight on admin login
app.use('/api/products',     productRoutes)
app.use('/api/orders',       orderRoutes)
app.use('/api/admin/orders', adminOrderRoutes)
app.use('/api/admin',        adminAnalyticsRoutes)
app.use('/api/collections',  collectionRoutes)
app.use('/api/admin',        adminContentRoutes)
app.use('/api/admin',        adminReturnRoutes)
app.use('/api/admin',        adminSettingsRoutes)
app.use('/api/admin/support',adminSupportRoutes)
app.use('/api/admin',        adminCustomerRoutes)
app.use('/api/admin',        adminEmailRoutes)
app.use('/api/contact',      contactRoutes)
app.use('/api/discounts',    discountRoutes)

app.get('/', (req, res) => res.send('API Running'))

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
