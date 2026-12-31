require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const marketplaceRoutes = require('./routes/marketplace');
const adminRoutes = require('./routes/admin');
const servicePartnerRoutes = require('./routes/servicePartner');
const vendorRoutes = require('./routes/spareVendor');
const financeRoutes = require('./routes/finance');

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
const allowedOrigins = [
  'https://e-vahan.pages.dev',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5500'
];
if (process.env.CORS_ORIGIN && process.env.CORS_ORIGIN !== '*') {
  process.env.CORS_ORIGIN.split(',').map(s => s.trim()).filter(Boolean).forEach(o => allowedOrigins.push(o));
}
const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || /^https:\/\/[a-z0-9-]+\.e-vahan\.pages\.dev$/i.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '25mb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'E-VAHAN Backend API',
    database: require('mongoose').connection.readyState === 1 ? 'MongoDB Connected' : 'Disconnected'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/service-partner', servicePartnerRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/spare-vendor', vendorRoutes);
app.use('/api/finance', financeRoutes);

// Also serve the static frontend files cleanly when running the Express server locally
app.use(express.static(path.join(__dirname, '..')));

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`E-VAHAN server running at http://localhost:${PORT}`);
  });
});
