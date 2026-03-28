const Order = require('../models/Order')
const mongoose = require('mongoose')

exports.getAnalytics = async (req, res) => {
  try {
    const range = req.query.range || '30d'

    const daysMap = {
      '7d': 7,
      '30d': 30,
      '90d': 90,
    }

    const days = daysMap[range] || 30
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    // Only count paid or completed orders
    const paidMatch = {
      status: { $in: ['paid', 'processing', 'shipped', 'delivered'] }
    }

    // Total revenue
    const totalRevenueAgg = await Order.aggregate([
      { $match: paidMatch },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ])

    const totalRevenue = totalRevenueAgg[0]?.total || 0

    // Revenue in selected range
    const revenueRangeAgg = await Order.aggregate([
      {
        $match: {
          ...paidMatch,
          createdAt: { $gte: startDate }
        }
      },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ])

    const revenueThisMonth = revenueRangeAgg[0]?.total || 0

    // Daily revenue and orders
    const dailyAgg = await Order.aggregate([
      {
        $match: {
          ...paidMatch,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%b %d', date: '$createdAt' }
          },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ])

    // Best sellers
    const bestSellersAgg = await Order.aggregate([
      { $match: paidMatch },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          name: { $first: '$items.name' },
          unitsSold: { $sum: '$items.quantity' },
          revenue: {
            $sum: {
              $multiply: ['$items.quantity', '$items.price']
            }
          }
        }
      },
      { $sort: { unitsSold: -1 } },
      { $limit: 5 }
    ])

    const totalOrders = await Order.countDocuments(paidMatch)

    const averageOrderValue =
      totalOrders > 0 ? totalRevenue / totalOrders : 0

    res.json({
      totalRevenue,
      revenueThisMonth,
      conversionRate: 0,
      averageOrderValue,
      dailyRevenue: dailyAgg.map(d => ({
        date: d._id,
        revenue: d.revenue
      })),
      dailyOrders: dailyAgg.map(d => ({
        date: d._id,
        orders: d.orders
      })),
      bestSellers: bestSellersAgg.map(item => ({
        productId: item._id,
        name: item.name,
        unitsSold: item.unitsSold,
        revenue: item.revenue,
        conversionRate: 0
      }))
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Analytics error' })
  }
}