const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const dotenv = require('dotenv')

const authRoutes = require('./routes/auth')
const adminRoutes = require("./routes/adminRoutes")
const productRoutes = require('./routes/products')
const orderRoutes = require('./routes/orders')
const adminOrderRoutes = require("./routes/adminOrderRoutes");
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

dotenv.config()
// connectDB()

require('dotenv').config()

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => {
    console.error("MongoDB Error:", err.message);
    process.exit(1);
  })

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/admin', adminRoutes)
app.use('/api/orders', orderRoutes)
app.use("/api/admin/orders", adminOrderRoutes)
app.use('/api/admin', adminAnalyticsRoutes)
app.use('/api/collections', collectionRoutes)
app.use('/api/admin', adminContentRoutes)
app.use('/api/admin', adminReturnRoutes)
app.use('/api/admin', adminSettingsRoutes)
app.use('/api/admin/support', adminSupportRoutes)
app.use('/api/admin', adminCustomerRoutes)
app.use('/api/admin', adminEmailRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/discounts', discountRoutes)

app.get('/', (req, res) => {
  res.send('API Running')
})

  app.use(notFound)
  app.use(errorHandler)
  
  const PORT = process.env.PORT || 5000
  
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })

  