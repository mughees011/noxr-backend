const Product = require('../models/Product')

/* ================= CREATE ================= */

// const createProduct = async (req, res) => {
//   try {
//     const {
//       name,
//       description,
//       category,
//       price,
//       images,
//       variants,
//       featured
//     } = req.body

//     const product = await Product.create({
//       name,
//       description,
//       category,
//       price: Number(price) || 0,
//       images: images || [],
//       variants: variants || [],
//       featured: featured || false
//     })

//     res.status(201).json(product)

//   } catch (error) {
//     console.error(error)
//     res.status(500).json({ message: 'Server Error' })
//   }
// }


const createProduct = async (req, res) => {
  try {
    const product = await Product.create({
      ...req.body,
      price: Number(req.body.price) || 0,
      compareAtPrice: Number(req.body.compareAtPrice) || 0,
      costPrice: Number(req.body.costPrice) || 0,
      lowStockThreshold: Number(req.body.lowStockThreshold) || 5,
    })

    res.status(201).json(product)

  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Server Error' })
  }
}


/* ================= GET ALL ================= */

const getProducts = async (req, res) => {
  try {
    const products = await Product.find()
    res.json(products)
  } catch (error) {
    res.status(500).json({ message: 'Server Error' })
  }
}

/* ================= GET ONE ================= */

// const getSingleProduct = async (req, res) => {
//   try {
//     const product = await Product.findOne({ slug: req.params.slug })

//     if (!product) {
//       return res.status(404).json({ message: 'Product not found' })
//     }

//     res.json(product)
//   } catch (error) {
//     res.status(500).json({ message: 'Server Error' })
//   }
// }




const getSingleProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug }).lean()

    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    const normalized = {
      ...product,

      details: {
        fabric: product.details?.fabric || '',
        weight: product.details?.weight || '',
        fit: product.details?.fit || '',
        features: product.details?.features || [],
        care: product.details?.care || [],
      },

      fitInfo: {
        height: product.fitInfo?.height || '',
        chest: product.fitInfo?.chest || '',
        wearing: product.fitInfo?.wearing || '',
      },

      socialProof: {
        rating: product.socialProof?.rating ?? 0,
        reviewsCount: product.socialProof?.reviewsCount ?? 0,
        testimonials: product.socialProof?.testimonials || [],
      },

      technicalSpecs: {
        garmentCode: product.technicalSpecs?.garmentCode || '',
        fabricOrigin: product.technicalSpecs?.fabricOrigin || '',
        season: product.technicalSpecs?.season || '',
      },

      images: product.images || [],
      variants: product.variants || [],
    }

    res.json(normalized)

  } catch (error) {
    res.status(500).json({ message: 'Server Error' })
  }
}

/* ================= UPDATE ================= */

// const updateProduct = async (req, res) => {
//   try {
//     const product = await Product.findById(req.params.id)

//     if (!product) {
//       return res.status(404).json({ message: 'Product not found' })
//     }

//     Object.assign(product, req.body)
//     await product.save()

//     res.json(product)
//   } catch (error) {
//     res.status(500).json({ message: 'Server Error' })
//   }
// }



const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    Object.assign(product, {
      ...req.body,
      price: Number(req.body.price) || product.price,
      compareAtPrice: Number(req.body.compareAtPrice) || product.compareAtPrice,
      costPrice: Number(req.body.costPrice) || product.costPrice,
      lowStockThreshold: Number(req.body.lowStockThreshold) || product.lowStockThreshold,
    })

    await product.save()

    res.json(product)
  } catch (error) {
    res.status(500).json({ message: 'Server Error' })
  }
}


/* ================= DELETE ================= */

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    await product.deleteOne()
    res.json({ message: 'Product removed' })
  } catch (error) {
    res.status(500).json({ message: 'Server Error' })
  }
}

/* ================= EXPORT ================= */

module.exports = {
  createProduct,
  getProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct
}