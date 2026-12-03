const express = require('express');
const Product = require('../models/Product');
const { requireAuth, requireApprovedPartner } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireApprovedPartner);

// List vendor's own products
router.get('/products', async (req, res) => {
  const products = await Product.find({ vendorId: req.user._id }).sort({ createdAt: -1 });
  res.json({ products });
});

// Submit new vehicle or spare part -> ALWAYS Pending Approval until Admin approves
router.post('/products', async (req, res) => {
  try {
    const productType = req.user.role === 'vehicle_vendor' ? 'vehicle' : 'spare_part';
    const doc = await Product.create({
      ...req.body,
      productCode: `${productType === 'vehicle' ? 'VP' : 'SPP'}-${Date.now().toString().slice(-5)}`,
      productType,
      vendorId: req.user._id,
      vendorName: req.user.businessInfo?.businessName || req.user.name,
      approvalStatus: 'Pending Approval',
      approvalHistory: [{ status: 'Pending Approval', actor: req.user.name, note: 'Submitted by vendor' }]
    });
    res.status(201).json({ message: 'Product submitted for Admin approval', product: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
