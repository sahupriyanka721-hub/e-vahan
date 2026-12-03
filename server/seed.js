require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const CustomerRequest = require('./models/CustomerRequest');
const ServiceBooking = require('./models/ServiceBooking');
const Technician = require('./models/Technician');
const ServiceCatalogue = require('./models/ServiceCatalogue');
const { PaymentTransaction, Settlement, AuditLog } = require('./models/FinanceAndAudit');

async function seed() {
  await connectDB();

  const existingAdmin = await User.findOne({ email: 'superadmin@evahan.in' });
  if (existingAdmin) {
    console.log('Database already seeded. Skipping.');
    process.exit(0);
  }

  const hash = await bcrypt.hash('EVahan@2026', 10);

  const [superAdmin, vehicleVendor, spareVendor, servicePartner, customer] = await User.insertMany([
    { code: 'ADM-1', name: 'Priyanka Sahu', email: 'superadmin@evahan.in', phone: '+91 98000 00001', passwordHash: hash, role: 'Super Admin', approvalStatus: 'Approved', isActive: true },
    { code: 'VV-101', name: 'Sandeep Patil', email: 'sales@greenwheelev.in', phone: '+91 98230 55110', passwordHash: hash, role: 'vehicle_vendor', approvalStatus: 'Approved', isActive: true, businessInfo: { businessName: 'GreenWheel EV Dealership', city: 'Pune', primaryPin: '411001', additionalPins: ['411004', '411038'] } },
    { code: 'SV-201', name: 'Arjun Mehta', email: 'orders@speedparts.in', phone: '+91 98201 33445', passwordHash: hash, role: 'spare_vendor', approvalStatus: 'Approved', isActive: true, businessInfo: { businessName: 'SpeedParts Pvt. Ltd.', city: 'Pune', primaryPin: '411001' } },
    { code: 'SP-1001', name: 'Vikram Deshmukh', email: 'partner@voltcare-ev.in', phone: '+91 98220 44110', passwordHash: hash, role: 'service_partner', approvalStatus: 'Approved', isActive: true, businessInfo: { businessName: 'VoltCare EV Service Hub', businessType: 'Multi-Brand Service Center', city: 'Pune', primaryPin: '411001', additionalPins: ['411002', '411004', '411005', '411038'], radiusKm: 18, homeService: true, workshopService: true, emergencyService: true } },
    { code: 'CUST-101', name: 'Ananya Joshi', email: 'ananya@gmail.com', phone: '+91 98901 22411', passwordHash: hash, role: 'customer', approvalStatus: 'Approved', isActive: true }
  ]);

  await Product.insertMany([
    { productCode: 'VP-501', productType: 'vehicle', vendorId: vehicleVendor._id, vendorName: 'GreenWheel EV Dealership', name: 'Ather 450X Apex Edition', brand: 'Ather', model: '450X Apex', category: 'Electric Scooter', sellingPrice: 189000, stock: 8, approvalStatus: 'Pending Approval', isActive: true },
    { productCode: 'VP-502', productType: 'vehicle', vendorId: vehicleVendor._id, vendorName: 'GreenWheel EV Dealership', name: 'Mahindra Treo Zor Cargo', brand: 'Mahindra', model: 'Treo Zor', category: 'Electric Auto', sellingPrice: 315000, stock: 5, approvalStatus: 'Approved', isActive: true },
    { productCode: 'SPP-701', productType: 'spare_part', vendorId: spareVendor._id, vendorName: 'SpeedParts Pvt. Ltd.', sku: 'SP-BAT-60V30', name: '60V 30Ah LiFePO4 Smart BMS Pack', category: 'Battery', compatibility: ['Ola S1', 'Ampere', 'Universal 60V'], mrp: 21000, sellingPrice: 18500, stock: 18, approvalStatus: 'Approved', isActive: true }
  ]);

  await Technician.insertMany([
    { partnerId: servicePartner._id, name: 'Rajesh Kulkarni', mobile: '+91 98231 11001', email: 'rajesh@voltcare-ev.in', experienceYears: 6, specialization: 'BMS & Lithium Battery Diagnostics', pinCoverage: ['411001', '411004', '411038'], workingDays: 'Mon-Sat', workingHours: '09:00 AM - 06:30 PM', completedJobs: 142, rating: 4.9 },
    { partnerId: servicePartner._id, name: 'Imran Shaikh', mobile: '+91 98231 11002', email: 'imran@voltcare-ev.in', experienceYears: 4, specialization: 'BLDC Motor & Controller Repair', pinCoverage: ['411001', '411002', '411005'], workingDays: 'Mon-Sat', workingHours: '09:30 AM - 07:00 PM', completedJobs: 98, rating: 4.7 }
  ]);

  await ServiceCatalogue.insertMany([
    { partnerId: servicePartner._id, name: 'General Electric Scooter Servicing', category: 'General Electric Scooter Servicing', vehicleType: 'Electric Scooter', compatibleBrands: 'Ola, Ather, TVS, Bajaj', durationMins: 90, workshopPrice: 799, homePrice: 949, inspectionCharge: 199, warranty: '30 Days', adminApprovalStatus: 'Approved', isActive: true },
    { partnerId: servicePartner._id, name: 'Lithium-Ion Battery Health & BMS Check', category: 'Battery Inspection', vehicleType: 'Both', compatibleBrands: 'All EV Brands', durationMins: 60, workshopPrice: 499, homePrice: 649, inspectionCharge: 199, warranty: '15 Days', adminApprovalStatus: 'Approved', isActive: true }
  ]);

  await CustomerRequest.create({
    requestId: 'REQ-9001',
    type: 'Service Booking Request',
    customerId: customer._id,
    customerName: 'Ananya Joshi',
    customerPhone: '+91 98901 22411',
    city: 'Pune',
    pin: '411004',
    vehicleType: 'Electric Scooter',
    brand: 'Ather',
    model: '450X Gen 3',
    details: 'General Electric Scooter Servicing (Home Service)',
    priority: 'High',
    status: 'New',
    history: [{ actor: 'Customer Panel', action: 'Submitted to Central Inbox' }]
  });

  await ServiceBooking.create({
    bookingId: 'BK-2026-841',
    requestId: 'REQ-9001',
    customerId: customer._id,
    customerName: 'Ananya Joshi',
    phone: '+91 98901 22411',
    address: 'Flat 402, Green Park Residency, Law College Road, Pune',
    pin: '411004',
    vehicleType: 'Electric Scooter',
    brand: 'Ather',
    model: '450X Gen 3',
    regNo: 'MH12 EV 4509',
    serviceName: 'General Electric Scooter Servicing',
    serviceCategory: 'General Electric Scooter Servicing',
    problem: 'Rear disc squeaking and sudden battery drop.',
    preferredDate: '2026-12-03',
    timeSlot: '10:00 AM - 11:30 AM',
    serviceType: 'Home Service',
    distanceKm: 4.2,
    status: 'New Request',
    history: [{ actor: 'Customer Panel', action: 'Booking created' }]
  });

  await PaymentTransaction.create({
    txnId: 'TXN-99241',
    refId: 'BK-2026-835',
    paymentType: 'Service Payment',
    customerName: 'Amit Deshpande',
    partnerName: 'VoltCare EV Service Hub',
    grossAmount: 1651,
    taxAmount: 252,
    commissionAmount: 165,
    gatewayFee: 33,
    netPayable: 1453,
    method: 'UPI',
    gateway: 'Razorpay',
    gatewayVerified: true,
    status: 'Successful'
  });

  await Settlement.create({
    settlementId: 'STL-2026-12',
    partnerId: servicePartner._id,
    partnerName: 'VoltCare EV Service Hub',
    bankMasked: 'HDFC ••••7842',
    amount: 4841,
    status: 'Pending'
  });

  await AuditLog.create({
    actorId: superAdmin._id,
    actorName: superAdmin.name,
    actorRole: superAdmin.role,
    module: 'System',
    action: 'Database Seeded',
    recordId: 'INIT',
    details: 'Initial E-VAHAN MongoDB collections created'
  });

  console.log('Seed complete! Demo login password for all seeded accounts: EVahan@2026');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
