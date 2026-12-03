const jwt = require('jsonwebtoken');
const User = require('../models/User');

const ADMIN_ROLES = [
  'Super Admin', 'Operations Admin', 'Vendor Management Admin',
  'Product Approval Admin', 'Service Management Admin',
  'Customer Support Admin', 'Finance Admin', 'Content Management Admin'
];

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user) return res.status(401).json({ error: 'User not found' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required' });
    if (req.user.role === 'Super Admin') return next();
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: `Access denied for role: ${req.user.role}` });
    }
    next();
  };
}

function requireAdmin(req, res, next) {
  if (!req.user || !ADMIN_ROLES.includes(req.user.role)) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

function requireApprovedPartner(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  if (['vehicle_vendor', 'spare_vendor', 'service_partner'].includes(req.user.role)) {
    if (req.user.approvalStatus !== 'Approved' || !req.user.isActive) {
      return res.status(403).json({
        error: `Operational access blocked. Current status: ${req.user.approvalStatus}`,
        approvalStatus: req.user.approvalStatus
      });
    }
  }
  next();
}

module.exports = { requireAuth, requireRole, requireAdmin, requireApprovedPartner, ADMIN_ROLES };
