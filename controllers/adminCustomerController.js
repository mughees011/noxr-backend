const User = require('../models/User')
const Order = require('../models/Order')
const Return = require('../models/Return')
const SupportMessage = require('../models/SupportMessage')

exports.getCustomers = async (req, res) => {
  try {
    const users = await User.find()

    const customers = await Promise.all(
      users.map(async user => {
        const orders = await Order.find({ user: user._id })

        const totalOrders = orders.length
        const totalSpent = orders.reduce((sum, o) => sum + (o.total || 0), 0)

        const refundCount = orders.filter(
          o => o.status === 'refunded' || o.status === 'cancelled'
        ).length

        const lastOrder = orders.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )[0]

        const supportTickets = await SupportMessage.countDocuments({
          customerEmail: user.email
        })

        const repeatRate =
          totalOrders > 1
            ? Math.round(((totalOrders - 1) / totalOrders) * 100)
            : 0

        const highReturnRate = refundCount >= 2
        const fraudSuspicion = refundCount >= 3
        const vipTag = totalSpent >= 80000

        return {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone || '',
          address: user.address || '',
          createdAt: user.createdAt,
          lastOrderDate: lastOrder ? lastOrder.createdAt : user.createdAt,
          totalOrders,
          totalSpent,
          refundCount,
          repeatRate,
          status: vipTag ? 'vip' : 'active',
          flags: {
            highReturnRate,
            fraudSuspicion,
            vipTag
          },
          supportTickets,
          orders: orders.map(o => ({
            id: o.orderId,
            status: o.status,
            amount: o.total,
            date: o.createdAt
          }))
        }
      })
    )

    res.json(customers)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Error fetching customers' })
  }
}