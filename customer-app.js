(function () {
  const CUST_STATE_KEY = 'evahan_customer_v2';
  const SHARED_BOOKINGS_KEY = 'evahan_shared_service_bookings';

  const VEHICLES = [
    {
      id: 'EV-SC-01', name: 'Ather 450X Gen 3', brand: 'Ather Energy', category: 'Electric Scooter',
      usage: 'Personal', price: 149000, exShowroom: 149000, onRoadEst: 164500,
      rangeKm: 146, rangeNote: 'IDC Certified (Eco Mode)', batteryKwh: 3.7, chargingHrs: '5.4 hrs (0-80%)',
      topSpeed: 90, motorPower: '6.4 kW PMSM', capacity: '2 Riders', warranty: '3 Years / 30,000 km',
      chargingType: 'Portable + Ather Grid Fast', colors: ['Space Grey', 'Cosmic Black', 'True Red'],
      availability: 'In Stock', popular: 98, icon: '🛵',
      variants: [
        { name: '450X 2.9 kWh', price: 138000, range: 111 },
        { name: '450X 3.7 kWh Pro', price: 149000, range: 146 }
      ]
    },
    {
      id: 'EV-SC-02', name: 'Ola S1 Pro Gen 2', brand: 'Ola Electric', category: 'Electric Scooter',
      usage: 'Personal', price: 147499, exShowroom: 147499, onRoadEst: 162000,
      rangeKm: 195, rangeNote: 'ARAI IDC Range', batteryKwh: 4.0, chargingHrs: '6.5 hrs (Home Charger)',
      topSpeed: 120, motorPower: '11 kW Peak', capacity: '2 Riders', warranty: '3 Years / 40,000 km',
      chargingType: '750W Portable Charger', colors: ['Matte White', 'Jet Black', 'Stellar Blue'],
      availability: 'In Stock', popular: 99, icon: '🛵',
      variants: [
        { name: 'S1 Air 3 kWh', price: 119999, range: 151 },
        { name: 'S1 Pro 4 kWh', price: 147499, range: 195 }
      ]
    },
    {
      id: 'EV-SC-03', name: 'Bajaj Chetak Urbane', brand: 'Bajaj Auto', category: 'Electric Scooter',
      usage: 'Personal', price: 123000, exShowroom: 123000, onRoadEst: 136500,
      rangeKm: 113, rangeNote: 'IDC Standard Test', batteryKwh: 2.9, chargingHrs: '4.5 hrs',
      topSpeed: 73, motorPower: '4.2 kW BLDC', capacity: '2 Riders', warranty: '3 Years / 50,000 km',
      chargingType: 'On-board 650W', colors: ['Brooklyn Black', 'Cyber White', 'Indigo Metallic'],
      availability: 'In Stock', popular: 92, icon: '🛵',
      variants: [
        { name: 'Urbane Standard', price: 123000, range: 113 },
        { name: 'Premium TecPac', price: 147000, range: 126 }
      ]
    },
    {
      id: 'EV-AU-01', name: 'Mahindra Treo Passenger', brand: 'Mahindra Electric', category: 'Electric Passenger Auto',
      usage: 'Commercial', price: 295000, exShowroom: 295000, onRoadEst: 318000,
      rangeKm: 130, rangeNote: 'Typical City Cycle (ARAI)', batteryKwh: 7.37, chargingHrs: '3 hrs 50 mins',
      topSpeed: 55, motorPower: '8 kW IP65', capacity: 'Driver + 3 Passengers', warranty: '3 Years / 80,000 km',
      chargingType: '15A Household Socket', colors: ['Electric Blue', 'Eco White'],
      availability: 'In Stock', popular: 94, icon: '🛺',
      variants: [
        { name: 'Treo SFT', price: 295000, range: 130 },
        { name: 'Treo HRT', price: 309000, range: 135 }
      ]
    },
    {
      id: 'EV-AU-02', name: 'Mahindra Treo Zor Cargo', brand: 'Mahindra Electric', category: 'Electric Cargo Auto',
      usage: 'Commercial', price: 315000, exShowroom: 315000, onRoadEst: 341000,
      rangeKm: 125, rangeNote: 'Standard Load Test', batteryKwh: 7.37, chargingHrs: '3 hrs 50 mins',
      topSpeed: 55, motorPower: '8 kW Peak', capacity: '550 kg Payload', warranty: '3 Years / 80,000 km',
      chargingType: '15A Plug', colors: ['White Cargo', 'Commercial Yellow'],
      availability: 'In Stock', popular: 90, icon: '🚚',
      variants: [
        { name: 'Pickup Flatbed', price: 315000, range: 125 },
        { name: 'Delivery Van Box', price: 332000, range: 120 }
      ]
    },
    {
      id: 'EV-LD-01', name: 'Piaggio Ape E-Xtra FX Loader', brand: 'Piaggio', category: 'Electric Loader',
      usage: 'Commercial', price: 345000, exShowroom: 345000, onRoadEst: 372000,
      rangeKm: 115, rangeNote: 'Full Payload Cycle', batteryKwh: 8.0, chargingHrs: '3 hrs 45 mins',
      topSpeed: 45, motorPower: '9.5 kW', capacity: '506 kg Payload', warranty: '3 Years / 1,00,000 km',
      chargingType: 'Fixed Battery + Off-board Charger', colors: ['Blue', 'Grey'],
      availability: 'Limited Stock', popular: 86, icon: '🚛',
      variants: [{ name: '6ft Deck Loader', price: 345000, range: 115 }]
    }
  ];

  const SPARE_PARTS = [
    { id: 'SP-01', sku: 'EV-BAT-60V30', name: '60V 30Ah LiFePO4 Smart BMS Battery', category: 'Batteries', brand: 'SpeedParts', price: 18500, mrp: 22999, stock: 18, warranty: '24 Months Replacement Warranty', returns: '7-Day Replacement', vendor: 'SpeedParts Pvt. Ltd.', compatibleModels: ['Ola S1 Pro Gen 2', 'Bajaj Chetak Urbane'], specs: 'LiFePO4 Chemistry • CAN BMS • IP67', images: ['spare-battery.jpg'], icon: '🔋' },
    { id: 'SP-02', sku: 'EV-CHG-15A', name: '72V 15A Smart Fast EV Charger', category: 'Chargers', brand: 'VoltGrid', price: 4200, mrp: 5100, stock: 14, warranty: '12 Months', returns: '7-Day Replacement', vendor: 'VoltGrid Components', compatibleModels: ['Mahindra Treo Passenger', 'Mahindra Treo Zor Cargo', 'Piaggio Ape E-Xtra FX Loader'], specs: 'Auto Cut-off • Surge Protected', icon: '🔌' },
    { id: 'SP-03', sku: 'EV-MTR-HUB350', name: 'BLDC Hub Motor & Hall Sensor Kit', category: 'Motors', brand: 'ElectroSpare', price: 6900, mrp: 8200, stock: 11, warranty: '12 Months', returns: '7-Day Replacement', vendor: 'ElectroSpare India', compatibleModels: ['Ather 450X Gen 3', 'Ola S1 Pro Gen 2'], specs: 'IP65 Waterproof • High Torque', icon: '⚙️' },
    { id: 'SP-04', sku: 'EV-CTRL-72V', name: '72V 100A Sine-Wave Vector Controller', category: 'Controllers', brand: 'ElectroSpare', price: 5900, mrp: 6800, stock: 9, warranty: '12 Months', returns: '7-Day Replacement', vendor: 'ElectroSpare India', compatibleModels: ['Mahindra Treo Passenger', 'Mahindra Treo Zor Cargo'], specs: 'Regenerative Braking • Thermal Cutout', icon: '🎛️' },
    { id: 'SP-05', sku: 'EV-BRK-PAD01', name: 'Ceramic EV Disc Brake Pad Set', category: 'Brakes', brand: 'SpeedParts', price: 450, mrp: 600, stock: 64, warranty: '6 Months', returns: '7-Day Return', vendor: 'SpeedParts Pvt. Ltd.', compatibleModels: ['Ather 450X Gen 3', 'Ola S1 Pro Gen 2', 'Bajaj Chetak Urbane'], specs: 'Low Dust • High Heat Resistance', icon: '🛑' },
    { id: 'SP-06', sku: 'EV-TYR-9090', name: '90/90-12 Tubeless Low-Resistance EV Tyre', category: 'Tyres and Tubes', brand: 'CEAT EV', price: 1650, mrp: 1990, stock: 28, warranty: '36 Months', returns: '7-Day Return', vendor: 'SpeedParts Pvt. Ltd.', compatibleModels: ['Ather 450X Gen 3', 'Ola S1 Pro Gen 2', 'Bajaj Chetak Urbane'], specs: 'Extra Range Tread • Puncture Guard', icon: '🛞' },
    { id: 'SP-07', sku: 'EV-WIR-MAIN', name: 'Waterproof Main EV Wiring Harness', category: 'Wiring & Electrical', brand: 'VoltGrid', price: 1450, mrp: 1800, stock: 16, warranty: '6 Months', returns: '7-Day Replacement', vendor: 'VoltGrid Components', compatibleModels: ['Mahindra Treo Passenger', 'Piaggio Ape E-Xtra FX Loader'], specs: 'Flame-Retardant Copper Core', icon: '⚡' },
    { id: 'SP-08', sku: 'EV-LGT-LED02', name: 'Projector LED Headlight & Indicator Assembly', category: 'Lighting', brand: 'LuminaEV', price: 1290, mrp: 1600, stock: 22, warranty: '12 Months', returns: '7-Day Return', vendor: 'SpeedParts Pvt. Ltd.', compatibleModels: ['Ola S1 Pro Gen 2', 'Bajaj Chetak Urbane'], specs: '12V-60V DC • High-Beam Cutout', icon: '💡' },
    { id: 'SP-09', sku: 'EV-MIR-01', name: 'Anti-Glare Wide-Angle EV Side Mirrors (Pair)', category: 'Mirrors', brand: 'RideSafe', price: 540, mrp: 700, stock: 40, warranty: '3 Months', returns: '7-Day Return', vendor: 'SpeedParts Pvt. Ltd.', compatibleModels: ['Ather 450X Gen 3', 'Ola S1 Pro Gen 2', 'Bajaj Chetak Urbane'], specs: 'Universal 10mm Thread', icon: '🪞' },
    { id: 'SP-10', sku: 'EV-ACC-HLM', name: 'ISI Certified Urban EV Helmet + Phone Mount', category: 'Accessories', brand: 'RideSafe', price: 1399, mrp: 1799, stock: 35, warranty: '12 Months', returns: '7-Day Return', vendor: 'SpeedParts Pvt. Ltd.', compatibleModels: ['Ather 450X Gen 3', 'Ola S1 Pro Gen 2', 'Bajaj Chetak Urbane'], specs: 'ABS Shell • UV Visor', icon: '🪖' }
  ];

  const SERVICE_TYPES = [
    { name: 'General Service', price: 799, desc: '24-point EV check, brakes, belt & firmware check' },
    { name: 'Periodic Maintenance', price: 999, desc: 'Scheduled km service + battery & drivetrain check' },
    { name: 'Brake Inspection', price: 399, desc: 'Disc/drum pad check, fluid top-up & adjustment' },
    { name: 'Tyre Replacement', price: 450, desc: 'Labour for tubeless/tube tyre swap & balancing' },
    { name: 'Battery Inspection', price: 499, desc: 'BMS health report, cell balancing & thermal check' },
    { name: 'Motor or Controller Diagnosis', price: 699, desc: 'CAN error scan, hall sensor & controller check' },
    { name: 'Electrical Troubleshooting', price: 499, desc: 'Wiring harness, DC-DC converter & lights test' },
    { name: 'Charging Issue Diagnosis', price: 399, desc: 'Charger port, BMS cut-off & relay check' },
    { name: 'Breakdown Assistance', price: 699, desc: 'Emergency roadside dispatch within service radius' },
    { name: 'Repair', price: 599, desc: 'General mechanical or EV component repair' },
    { name: 'Spare Parts Installation', price: 350, desc: 'Certified installation of genuine EV spare parts' },
    { name: 'Other', price: 299, desc: 'Custom EV inspection (estimate shared before repair)' }
  ];

  const COVERED_PINS = {
    '411001': { city: 'Pune', delivery: true, testDrive: true, spareShipping: true, doorstep: true, serviceCenter: true },
    '411002': { city: 'Pune', delivery: true, testDrive: true, spareShipping: true, doorstep: true, serviceCenter: true },
    '411004': { city: 'Pune', delivery: true, testDrive: true, spareShipping: true, doorstep: true, serviceCenter: true },
    '411005': { city: 'Pune', delivery: true, testDrive: true, spareShipping: true, doorstep: true, serviceCenter: true },
    '411038': { city: 'Pune', delivery: true, testDrive: true, spareShipping: true, doorstep: true, serviceCenter: true },
    '400001': { city: 'Mumbai', delivery: true, testDrive: true, spareShipping: true, doorstep: false, serviceCenter: true },
    '560001': { city: 'Bengaluru', delivery: true, testDrive: true, spareShipping: true, doorstep: true, serviceCenter: true }
  };

  const DEFAULT_CUST_STATE = {
    user: null,
    location: { city: 'Pune', pin: '411004' },
    cart: [],
    wishlist: [],
    compare: [],
    addresses: [],
    vehicleOrders: [],
    spareOrders: [],
    testDrives: [],
    quotations: [],
    tickets: [],
    notifications: [],
    reviews: [
      { name: 'Priya Sharma (Demo)', city: 'Mumbai', rating: 5, text: 'Seamless test drive booking and transparent quotation breakdown for our EV scooter.' },
      { name: 'Rahul Verma (Demo)', city: 'Bengaluru', rating: 5, text: 'Ordered genuine disc brake pads and booked doorstep servicing — technician arrived on time.' },
      { name: 'Anjali Patel (Demo)', city: 'Pune', rating: 4, text: 'Comparison tool helped us pick between Ather 450X and Ola S1 Pro in minutes.' }
    ]
  };

  function isValidCustomerSession(u) {
    const token = localStorage.getItem('evahan_customer_jwt') || localStorage.getItem('evahan_jwt');
    if (!token || !u) return false;
    if (!(u.id || u._id) || u.role !== 'customer') return false;
    return true;
  }

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(CUST_STATE_KEY));
      if (raw) {
        const merged = { ...JSON.parse(JSON.stringify(DEFAULT_CUST_STATE)), ...raw };
        if (Array.isArray(merged.addresses)) {
          merged.addresses = merged.addresses.filter(a => !(a.id === 'ADDR-1' && a.name === 'Ananya Joshi'));
        }
        if (!isValidCustomerSession(merged.user)) merged.user = null;
        return merged;
      }
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULT_CUST_STATE));
  }
  let state = loadState();
  function saveState() { localStorage.setItem(CUST_STATE_KEY, JSON.stringify(state)); updateHeaderBadges(); }

  function updateHeaderBadges() {
    const cCount = state.cart.reduce((a, i) => a + i.qty, 0);
    const wCount = state.wishlist.length;
    const nCount = state.notifications.filter(n => !n.read).length;
    const cEl = document.getElementById('hdrCartCount'); if (cEl) cEl.textContent = cCount;
    const wEl = document.getElementById('hdrWishCount'); if (wEl) wEl.textContent = wCount;
    const nEl = document.getElementById('hdrNotifCount'); if (nEl) nEl.textContent = nCount;
    const locEl = document.getElementById('hdrLocationText');
    if (locEl) locEl.textContent = `${state.location.city} • ${state.location.pin}`;
    const guestHdr = document.getElementById('hdrGuestActions');
    const userHdr = document.getElementById('hdrUserActions');
    const guestMob = document.getElementById('mobGuestActions');
    const userMob = document.getElementById('mobUserActions');
    const authEl = document.getElementById('hdrAuthLabel');
    if (guestHdr) { guestHdr.style.display = 'flex'; guestHdr.classList.remove('hidden'); }
    if (userHdr) { userHdr.style.display = 'none'; userHdr.classList.add('hidden'); }
    if (state.user) {
      if (guestMob) { guestMob.style.display = 'none'; guestMob.classList.add('hidden'); }
      if (userMob) { userMob.style.display = 'block'; userMob.classList.remove('hidden'); }
    } else {
      if (guestMob) { guestMob.style.display = 'block'; guestMob.classList.remove('hidden'); }
      if (userMob) { userMob.style.display = 'none'; userMob.classList.add('hidden'); }
    }
  }

  // ── FULL-WINDOW VIEW CONTROLLER ──
  function openFullView(title, breadcrumb, html, maxWidth = '1060px') {
    const overlay = document.getElementById('custFullView');
    const card = document.getElementById('custFullViewCard');
    document.getElementById('custFullViewTitle').textContent = title;
    document.getElementById('custFullViewCrumb').textContent = `Home / ${breadcrumb}`;
    document.getElementById('custFullViewBody').innerHTML = html;
    card.style.maxWidth = maxWidth;
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    overlay.scrollTop = 0;
  }
  function closeFullView() {
    document.querySelector('#custFullView .cd-mob-ham')?.remove();
    document.getElementById('custFullView').style.display = 'none';
    document.body.style.overflow = '';
  }

  // ── 1. FEATURED VEHICLES + FIND THE RIGHT EV ──
  function renderFeaturedVehicles(list = VEHICLES) {
    const grid = document.getElementById('featuredVehiclesGrid');
    if (!grid) return;
    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;background:white;border:1px solid var(--border);border-radius:16px;">No matching EVs found. <button class="btn-outline-sm" onclick="CustomerApp.resetFinder()" style="margin-left:8px;">Clear Filters</button></div>`;
      return;
    }
    grid.innerHTML = list.map(v => {
      const wished = state.wishlist.includes(v.id);
      const compared = state.compare.includes(v.id);
      return `
        <div class="ev-card">
          <div class="ev-card-img">
            <span style="font-size:4rem;">${v.icon}</span>
            <span class="ev-badge">${v.category}</span>
            <button class="wish-btn" onclick="CustomerApp.toggleWishlist('${v.id}')" title="Wishlist">${wished ? '♥' : '♡'}</button>
          </div>
          <div class="ev-card-body">
            <div class="ev-brand-row"><span>${v.brand}</span><span class="badge-green">${v.availability}</span></div>
            <h3 class="ev-name">${v.name}</h3>
            <div class="ev-specs">
              <div><strong>${v.rangeKm} km</strong><span>${v.rangeNote}</span></div>
              <div><strong>${v.batteryKwh} kWh</strong><span>Battery</span></div>
              <div><strong>${v.topSpeed} km/h</strong><span>Top Speed</span></div>
            </div>
            <div class="ev-meta-line">Charge: ${v.chargingHrs} • Warranty: ${v.warranty}</div>
            <div class="ev-price-row">
              <div><div class="ev-price">₹${v.exShowroom.toLocaleString('en-IN')}</div><div class="ev-price-sub">Ex-showroom (Indicative)</div></div>
              <div style="display:flex;gap:6px;">
                <button class="btn-outline-sm" onclick="CustomerApp.toggleCompare('${v.id}')">${compared ? '✓ Compare' : '+ Compare'}</button>
                <button class="btn-primary-sm" onclick="CustomerApp.openVehicleDetail('${v.id}')">View Details</button>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">
              <button class="btn-soft-sm" onclick="CustomerApp.openBuyNowMenu(this,'${v.id}',event)">Buy Now ▾</button>
              <button class="btn-soft-sm" onclick="CustomerApp.openQuotationPage('${v.id}')">Quotation</button>
              <button class="btn-soft-sm" onclick="CustomerApp.openTestDrivePage('${v.id}')">Test Drive</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
    renderCompareTray();
  }

  function spareVisualHtml(p, h = '165px') {
    const img = Array.isArray(p.images) && p.images[0] ? p.images[0] : (p.image || '');
    const catColors = { Batteries:'#DCFCE7', Chargers:'#DBEAFE', Motors:'#FEF3C7', Controllers:'#EDE9FE', Brakes:'#FEE2E2', Accessories:'#F1F5F9' };
    const bg = catColors[p.category] || '#ECFDF5';
    const fallbackSvg = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240"><rect width="400" height="240" rx="14" fill="${bg}"/><circle cx="200" cy="98" r="54" fill="#ffffff" fill-opacity="0.85"/><text x="200" y="118" font-size="60" text-anchor="middle">${p.icon||'⚙️'}</text><text x="200" y="182" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#14532D" text-anchor="middle">${(p.brand||'E-VAHAN').slice(0,18)} • ${(p.category||'Spare Part').slice(0,16)}</text></svg>`)}`;
    return `<img src="${img || fallbackSvg}" alt="${p.name}" onerror="this.src='${fallbackSvg}'" style="width:100%;height:${h};object-fit:contain;background:${bg};border-radius:10px;display:block;"/>`;
  }

  function renderSparePartsPreview(list = SPARE_PARTS.slice(0, 6)) {
    const grid = document.getElementById('homeSparePartsGrid');
    if (!grid) return;
    grid.innerHTML = list.map(p => {
      const disc = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
      return `
      <div class="ev-card" style="cursor:pointer;" onclick="CustomerApp.openSpareDetail('${p.id}')">
        <div class="ev-card-img" style="height:170px;padding:4px;">
          ${spareVisualHtml(p, '162px')}
          <span class="ev-badge">${p.category}</span>
          ${disc > 0 ? `<span class="ev-badge" style="left:auto;right:10px;background:#16A34A;color:#fff;">Save ${disc}%</span>` : ''}
        </div>
        <div class="ev-card-body">
          <div class="ev-brand-row"><span>${p.brand} • ${p.sku}</span><span class="badge-green">${p.stock} left</span></div>
          <h4 class="ev-name" style="font-size:.98rem;">${p.name}</h4>
          <div class="ev-meta-line">${p.specs || ''} • Warranty: <strong>${p.warranty || '12 Months'}</strong></div>
          <div class="ev-meta-line">Fits: ${(p.compatibleModels || []).slice(0, 2).join(', ')}</div>
          <div class="ev-price-row">
            <div><div class="ev-price">₹${Number(p.price||0).toLocaleString('en-IN')}</div><div class="ev-price-sub">MRP ₹${Number(p.mrp||0).toLocaleString('en-IN')}</div></div>
            <div style="display:flex;gap:6px;" onclick="event.stopPropagation()">
              <button class="btn-outline-sm" onclick="CustomerApp.openSpareDetail('${p.id}')">View Details</button>
              <button class="btn-primary-sm" onclick="CustomerApp.addToCart('${p.id}')">Add</button>
            </div>
          </div>
        </div>
      </div>`;
    }).join('');
  }

  // ── 2. VEHICLE LISTING PAGE (FILTER / SORT / GRID-LIST) ──
  function openVehicleListing(presetCategory = 'All') {
    const html = `
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px;align-items:center;justify-content:space-between;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;flex:1;">
          <input id="vlSearch" class="form-input" style="max-width:220px;" placeholder="Search model, brand..." oninput="CustomerApp.renderListingResults()"/>
          <select id="vlCat" class="form-select" style="max-width:190px;" onchange="CustomerApp.renderListingResults()">
            <option value="All">All Categories</option>
            <option ${presetCategory === 'Electric Scooter' ? 'selected' : ''}>Electric Scooter</option>
            <option ${presetCategory === 'Electric Passenger Auto' ? 'selected' : ''}>Electric Passenger Auto</option>
            <option ${presetCategory === 'Electric Cargo Auto' ? 'selected' : ''}>Electric Cargo Auto</option>
            <option ${presetCategory === 'Electric Loader' ? 'selected' : ''}>Electric Loader</option>
          </select>
          <select id="vlUsage" class="form-select" style="max-width:150px;" onchange="CustomerApp.renderListingResults()">
            <option value="All">All Usage</option><option>Personal</option><option>Commercial</option>
          </select>
          <select id="vlSort" class="form-select" style="max-width:170px;" onchange="CustomerApp.renderListingResults()">
            <option value="popular">Sort: Popularity</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="range-desc">Range: High to Low</option>
          </select>
        </div>
        <button class="btn-outline-sm" onclick="document.getElementById('vlCat').value='All';document.getElementById('vlSearch').value='';document.getElementById('vlUsage').value='All';CustomerApp.renderListingResults();">Clear Filters</button>
      </div>
      <div id="vlResultsGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:16px;"></div>
    `;
    openFullView('Electric Vehicle Marketplace', 'Vehicles', html, '1120px');
    renderListingResults();
  }

  function renderListingResults() {
    const q = (document.getElementById('vlSearch')?.value || '').toLowerCase();
    const cat = document.getElementById('vlCat')?.value || 'All';
    const usage = document.getElementById('vlUsage')?.value || 'All';
    const sort = document.getElementById('vlSort')?.value || 'popular';

    let res = VEHICLES.filter(v => {
      if (cat !== 'All' && v.category !== cat) return false;
      if (usage !== 'All' && v.usage !== usage) return false;
      if (q && !`${v.name} ${v.brand} ${v.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort === 'price-asc') res.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') res.sort((a, b) => b.price - a.price);
    else if (sort === 'range-desc') res.sort((a, b) => b.rangeKm - a.rangeKm);
    else res.sort((a, b) => b.popular - a.popular);

    const box = document.getElementById('vlResultsGrid');
    if (!box) return;
    box.innerHTML = res.length ? res.map(v => `
      <div class="ev-card">
        <div class="ev-card-img" style="height:140px;font-size:3.2rem;">${v.icon}<span class="ev-badge">${v.category}</span></div>
        <div class="ev-card-body">
          <div class="ev-brand-row"><span>${v.brand}</span><span class="badge-green">${v.availability}</span></div>
          <h4 class="ev-name">${v.name}</h4>
          <div class="ev-meta-line">${v.rangeKm} km (${v.rangeNote}) • ${v.batteryKwh} kWh • ${v.topSpeed} km/h</div>
          <div class="ev-price-row">
            <div class="ev-price">₹${v.exShowroom.toLocaleString('en-IN')}</div>
            <button class="btn-primary-sm" onclick="CustomerApp.openVehicleDetail('${v.id}')">View Details</button>
          </div>
        </div>
      </div>
    `).join('') : '<div style="grid-column:1/-1;text-align:center;padding:36px;">No vehicles match your filters.</div>';
  }

  // ── 3. VEHICLE DETAILS PAGE ──
  function collectVehicleImages(v, vr) {
    const raw = [];
    const pushVal = (val) => {
      if (!val) return;
      if (Array.isArray(val)) val.forEach(pushVal);
      else if (typeof val === 'string' && val.trim()) raw.push(val.trim());
    };
    [vr, v].forEach(obj => {
      if (!obj) return;
      ['image', 'imageUrl', 'thumbnail', 'images', 'gallery', 'photos', 'media', 'additionalImages'].forEach(k => pushVal(obj[k]));
    });
    return Array.from(new Set(raw));
  }

  function renderVehicleGallery(v, vr) {
    const imgs = collectVehicleImages(v, vr);
    const mainEl = document.getElementById('vdMainPreview');
    const stripEl = document.getElementById('vdThumbStrip');
    if (mainEl) {
      mainEl.innerHTML = imgs.length
        ? `<img id="vdMainImg" src="${imgs[0]}" alt="${v.name}" style="max-height:260px;width:100%;object-fit:contain;" onerror="this.style.display='none';this.nextElementSibling.style.display='block';"/><div style="display:none;font-size:6rem;">${v.icon || '⚡'}</div>`
        : `<div style="font-size:6rem;">${v.icon || '⚡'}</div>`;
    }
    if (stripEl) {
      stripEl.innerHTML = imgs.length >= 2
        ? imgs.map((url, idx) => `
          <button type="button" class="vd-thumb-btn" data-idx="${idx}" onclick="CustomerApp.selectVehicleThumb(${idx},'${url.replace(/'/g, "\\'")}')" style="width:64px;height:64px;border-radius:10px;padding:4px;background:#FFFFFF;border:2px solid ${idx === 0 ? '#10B981' : '#E5E7EB'};${idx === 0 ? 'box-shadow:0 0 0 3px #ECFDF5;' : ''}cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all 0.2s ease;">
            <img src="${url}" alt="${v.name} ${idx + 1}" style="width:100%;height:100%;object-fit:contain;border-radius:6px;" onerror="this.parentElement.style.display='none';" />
          </button>`).join('')
        : [0, 1, 2].map(idx => {
            const tf = idx === 1 ? 'scaleX(-1)' : idx === 2 ? 'scale(1.25)' : 'none';
            const inner = imgs[0]
              ? `<img src="${imgs[0]}" alt="${v.name} ${idx + 1}" style="width:100%;height:100%;object-fit:contain;border-radius:6px;transform:${tf};" />`
              : `<span style="display:inline-block;transform:${tf};">${v.icon || '⚡'}</span>`;
            return `<button type="button" class="vd-thumb-btn" data-idx="${idx}" onclick="CustomerApp.selectVehicleThumb(${idx},'${(imgs[0]||'').replace(/'/g, "\\'")}','${tf}')" style="width:64px;height:64px;border-radius:10px;padding:4px;background:#FFFFFF;border:2px solid ${idx === 0 ? '#10B981' : '#E5E7EB'};${idx === 0 ? 'box-shadow:0 0 0 3px #ECFDF5;' : ''}cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:1.8rem;">${inner}</button>`;
          }).join('');
    }
  }

  function selectVehicleThumb(idx, url, tf = 'none') {
    const mainImg = document.getElementById('vdMainImg');
    const mainBox = document.getElementById('vdMainPreview');
    if (mainImg && url) { mainImg.src = url; mainImg.style.display = 'block'; mainImg.style.transform = tf; }
    else if (mainBox) { const iconEl = mainBox.querySelector('div'); if (iconEl) iconEl.style.transform = tf; }
    document.querySelectorAll('.vd-thumb-btn').forEach(btn => {
      const active = Number(btn.dataset.idx) === idx;
      btn.style.borderColor = active ? '#10B981' : '#E5E7EB';
      btn.style.boxShadow = active ? '0 0 0 3px #ECFDF5' : 'none';
    });
  }

  function openVehicleDetail(id) {
    const v = VEHICLES.find(x => x.id === id) || VEHICLES[0];
    const svc = COVERED_PINS[state.location.pin];
    const imgs = collectVehicleImages(v, v.variants?.[0]);
    const html = `
      <div style="display:grid;grid-template-columns:1fr 1.25fr;gap:24px;align-items:start;" class="fv-two-col">
        <div style="background:#FFFFFF;border:1px solid var(--border);border-radius:16px;padding:20px;text-align:center;">
          <div id="vdMainPreview" style="background:#F8FAFC;border:1px solid #E5E7EB;border-radius:12px;padding:16px;display:flex;align-items:center;justify-content:center;min-height:280px;">
            ${imgs.length
              ? `<img id="vdMainImg" src="${imgs[0]}" alt="${v.name}" style="max-height:260px;width:100%;object-fit:contain;" onerror="this.style.display='none';this.nextElementSibling.style.display='block';"/><div style="display:none;font-size:6rem;">${v.icon || '⚡'}</div>`
              : `<div style="font-size:6rem;">${v.icon || '⚡'}</div>`}
          </div>
          <div id="vdThumbStrip" style="display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:nowrap;overflow-x:auto;margin-top:12px;">
            ${imgs.length >= 2
              ? imgs.map((url, idx) => `
                <button type="button" class="vd-thumb-btn" data-idx="${idx}" onclick="CustomerApp.selectVehicleThumb(${idx},'${url.replace(/'/g, "\\'")}')" style="width:64px;height:64px;border-radius:10px;padding:4px;background:#FFFFFF;border:2px solid ${idx === 0 ? '#10B981' : '#E5E7EB'};${idx === 0 ? 'box-shadow:0 0 0 3px #ECFDF5;' : ''}cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all 0.2s ease;">
                  <img src="${url}" alt="${v.name} ${idx + 1}" style="width:100%;height:100%;object-fit:contain;border-radius:6px;" onerror="this.parentElement.style.display='none';" />
                </button>`).join('')
              : [0, 1, 2].map(idx => {
                  const tf = idx === 1 ? 'scaleX(-1)' : idx === 2 ? 'scale(1.25)' : 'none';
                  const inner = imgs[0]
                    ? `<img src="${imgs[0]}" alt="${v.name} ${idx + 1}" style="width:100%;height:100%;object-fit:contain;border-radius:6px;transform:${tf};" />`
                    : `<span style="display:inline-block;transform:${tf};">${v.icon || '⚡'}</span>`;
                  return `<button type="button" class="vd-thumb-btn" data-idx="${idx}" onclick="CustomerApp.selectVehicleThumb(${idx},'${(imgs[0]||'').replace(/'/g, "\\'")}','${tf}')" style="width:64px;height:64px;border-radius:10px;padding:4px;background:#FFFFFF;border:2px solid ${idx === 0 ? '#10B981' : '#E5E7EB'};${idx === 0 ? 'box-shadow:0 0 0 3px #ECFDF5;' : ''}cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:1.8rem;">${inner}</button>`;
                }).join('')}
          </div>
          <span style="background:#ECFDF5;color:#065F46;border-radius:999px;padding:4px 12px;font-weight:600;font-size:12px;display:inline-block;margin-top:14px;">${v.category} • ${v.usage}</span>
          <div style="margin-top:16px;text-align:left;font-size:.82rem;">
            <strong>Available Colours:</strong> ${v.colors.join(', ')}<br/>
            <strong>Warranty:</strong> ${v.warranty}<br/>
            <strong>Charging Type:</strong> ${v.chargingType}
          </div>
        </div>
        <div>
          <div style="font-size:.8rem;font-weight:700;color:var(--secondary);text-transform:uppercase;">${v.brand}</div>
          <h3 style="font-size:1.5rem;font-weight:800;margin:4px 0 10px;">${v.name}</h3>
          <div style="margin-bottom:12px;">
            <label class="form-label">Select Variant</label>
            <select id="vdVarSel" class="form-select" onchange="CustomerApp.updateVariantPrice('${v.id}',this.value)">
              ${v.variants.map((vr, i) => `<option value="${i}">${vr.name} — ₹${vr.price.toLocaleString('en-IN')} (${vr.range} km)</option>`).join('')}
            </select>
          </div>
          <div style="background:var(--bg);padding:14px;border-radius:12px;border:1px solid var(--border);margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;font-size:.88rem;"><span>Ex-Showroom Price</span><strong id="vdExPrice">₹${v.exShowroom.toLocaleString('en-IN')}</strong></div>
            <div style="display:flex;justify-content:space-between;font-size:.8rem;color:var(--muted);margin-top:4px;"><span>Estimated On-Road (Confirm with Vendor)</span><span>~₹${v.onRoadEst.toLocaleString('en-IN')}</span></div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;font-size:.8rem;">
            <div style="background:white;border:1px solid var(--border);padding:8px;border-radius:9px;"><strong>${v.rangeKm} km</strong><div style="color:var(--muted);font-size:.72rem;">${v.rangeNote}</div></div>
            <div style="background:white;border:1px solid var(--border);padding:8px;border-radius:9px;"><strong>${v.batteryKwh} kWh</strong><div style="color:var(--muted);font-size:.72rem;">${v.chargingHrs}</div></div>
            <div style="background:white;border:1px solid var(--border);padding:8px;border-radius:9px;"><strong>${v.motorPower}</strong><div style="color:var(--muted);font-size:.72rem;">Top: ${v.topSpeed} km/h</div></div>
          </div>
          <div style="font-size:.8rem;margin-bottom:14px;padding:10px;border-radius:9px;background:#f0fdf4;border:1px solid #bbf7d0;">
            Delivery at PIN <strong>${state.location.pin}</strong>: ${svc?.delivery ? 'Available (Vendor confirmation required for dispatch date)' : 'Contact Sales for out-of-zone delivery'}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-primary-sm" onclick="CustomerApp.openBuyNowMenu(this,'${v.id}',event)">Buy Now ▾</button>
            <button class="btn-outline-sm" onclick="EVahanFinance.open8StepWizard({category:'${v.category}',brand:'${v.brand}',model:'${v.name}',price:${v.exShowroom}})">Check EMI / Apply for Finance</button>
            <button class="btn-outline-sm" onclick="CustomerApp.openTestDrivePage('${v.id}')">Book Test Drive</button>
            <button class="btn-outline-sm" onclick="CustomerApp.openQuotationPage('${v.id}')">Get Quotation</button>
            <button class="btn-outline-sm" onclick="CustomerApp.toggleCompare('${v.id}');CustomerApp.openComparePage()">Compare</button>
            <button class="btn-outline-sm" onclick="CustomerApp.toggleWishlist('${v.id}')">Wishlist</button>
          </div>
          <div style="margin-top:16px;background:#ECFDF5;border:1px solid #A7F3D0;border-radius:14px;padding:14px;">
            <strong style="display:block;color:#064E3B;font-size:.92rem;margin-bottom:6px;"><i class="fas fa-university"></i> Finance Available – Calculate Your Monthly EMI</strong>
            <div style="font-size:.82rem;color:#065F46;margin-bottom:4px;">Illustrative EMI: <strong>₹${Math.round((v.exShowroom*0.8)/32).toLocaleString('en-IN')}/month*</strong> • Down Payment: <strong>₹${Math.round(v.exShowroom*0.2).toLocaleString('en-IN')}</strong> • Finance Amount: <strong>₹${Math.round(v.exShowroom*0.8).toLocaleString('en-IN')}</strong> • Tenure: <strong>36 Months</strong></div>
            <div style="font-size:.73rem;color:#475569;font-style:italic;margin-bottom:10px;">Indicative EMI only, subject to lender approval.</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn-outline-sm" onclick="CustomerApp.closeFullView();if(window.EVahanEmiEngine){EVahanEmiEngine.setEmiPrice(${v.exShowroom});EVahanEmiEngine.scrollToEmiSection();}">Calculate EMI</button>
              <button class="btn-primary-sm" style="background:#10B981;" onclick="CustomerApp.closeFullView();if(window.EVahanFinance?.open8StepWizard){EVahanFinance.open8StepWizard({id:'${v.id}',category:'${v.category}',brand:'${v.brand}',model:'${v.name}',price:${v.exShowroom}});}else if(window.EVahanFinance){EVahanFinance.prefillFromEmi(${v.exShowroom},${Math.round(v.exShowroom*0.2)},${Math.round(v.exShowroom*0.8)},36);}">Apply for Finance</button>
            </div>
          </div>
        </div>
      </div>
    `;
    openFullView(v.name, `Vehicles / ${v.name}`, html, '980px');
  }

  function updateVariantPrice(id, idx) {
    const v = VEHICLES.find(x => x.id === id);
    const vr = v?.variants[Number(idx)];
    if (vr) document.getElementById('vdExPrice').textContent = '₹' + vr.price.toLocaleString('en-IN');
    if (v) renderVehicleGallery(v, vr);
  }

  // ── 4. MULTI-STEP VEHICLE PURCHASE FLOW (SANDBOX PAYMENT) ──
  function openBuyNowMenu(btn, id, ev) {
    if (ev) ev.stopPropagation();
    document.getElementById('evBuyNowMenu')?.remove();
    const rect = btn.getBoundingClientRect();
    const menu = document.createElement('div');
    menu.id = 'evBuyNowMenu';
    menu.style.cssText = `position:fixed;top:${Math.min(window.innerHeight - 150, rect.bottom + 6)}px;left:${Math.min(window.innerWidth - 290, Math.max(10, rect.left))}px;width:280px;background:#fff;border:1px solid #cbd5e1;border-radius:14px;box-shadow:0 16px 40px rgba(15,23,42,.18);padding:8px;z-index:10050;`;
    menu.innerHTML = `
      <button type="button" onclick="document.getElementById('evBuyNowMenu')?.remove();CustomerApp.buyWithFinance('${id}');" style="width:100%;text-align:left;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:10px 12px;margin-bottom:6px;cursor:pointer;">
        <div style="font-weight:800;color:#14532D;font-size:.86rem;">⚡ Buy with Finance</div>
      </button>
      <button type="button" onclick="document.getElementById('evBuyNowMenu')?.remove();CustomerApp.openPurchaseFlow('${id}','direct');" style="width:100%;text-align:left;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;cursor:pointer;">
        <div style="font-weight:800;color:#0f172a;font-size:.86rem;">💳 Buy without Finance</div>
      </button>`;
    document.body.appendChild(menu);
    setTimeout(() => {
      const closeFn = (e) => { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', closeFn); } };
      document.addEventListener('click', closeFn);
    }, 10);
  }

  function buyWithFinance(id) {
    const v = VEHICLES.find(x => x.id === id) || VEHICLES[0];
    const params = new URLSearchParams({
      vehicleId: v.id || '',
      vehicleName: `${v.brand || ''} ${v.name || ''}`.trim(),
      price: String(v.exShowroom || 150000),
      category: v.category || 'Electric Scooter'
    });
    window.location.href = `ev-finance.html?${params.toString()}`;
    return;
    closeFullView();
    const down = Math.round(v.exShowroom * 0.2);
    const loan = Math.max(0, v.exShowroom - down);
    const estEmi = window.EVahanEmiEngine ? window.EVahanEmiEngine.calculateReducingBalanceEmi({ vehiclePrice: v.exShowroom, downPayment: down, annualRate: 9.5, tenureMonths: 36 }).emi : Math.round(loan / 32);
    const banner = document.getElementById('selectedFinanceVehicleBanner');
    if (banner) {
      banner.style.display = 'flex';
      banner.innerHTML = `
        <div>
          <div style="font-size:.72rem;font-weight:800;color:#14532D;text-transform:uppercase;">Selected Vehicle for Finance</div>
          <div style="font-size:1.05rem;font-weight:800;">${v.name} <span style="font-size:.8rem;color:var(--muted);font-weight:600;">(${v.brand} • ${v.category})</span></div>
          <div style="font-size:.8rem;color:var(--muted);margin-top:3px;">Ex-Showroom: <strong>₹${v.exShowroom.toLocaleString('en-IN')}</strong> • 20% Down: <strong>₹${down.toLocaleString('en-IN')}</strong> • Loan: <strong>₹${loan.toLocaleString('en-IN')}</strong> • Est. EMI: <strong style="color:#16A34A;">~₹${estEmi.toLocaleString('en-IN')}/mo</strong> (36 mos)</div>
        </div>
        <button type="button" class="btn-outline-sm" onclick="document.getElementById('selectedFinanceVehicleBanner').style.display='none';CustomerApp.openVehicleListing('All');">↻ Change Vehicle</button>`;
    }
    if (window.EVahanEmiEngine) {
      document.getElementById('emiAdvPrice').value = v.exShowroom;
      document.getElementById('emiAdvDown').value = down;
      window.EVahanEmiEngine.updateEmiDashboard();
    }
    if (window.EVahanFinance) {
      if (document.getElementById('finVehBrand')) document.getElementById('finVehBrand').value = v.brand;
      if (document.getElementById('finVehModel')) document.getElementById('finVehModel').value = v.name;
      if (document.getElementById('finDealer')) document.getElementById('finDealer').value = v.dealer || '';
      window.EVahanFinance.prefillFromEmi(v.exShowroom, down, loan, 36);
      window.EVahanFinance.scrollToSection('ev-finance-section');
    }
  }

  function openPurchaseFlow(id, mode = 'direct') {
    const v = VEHICLES.find(x => x.id === id) || VEHICLES[0];
    const addr = state.addresses[0] || {};
    const firstVar = v.variants[0] || { name: 'Standard', price: v.exShowroom };
    const tokenAmt = 1000;
    const balAmt = Math.max(0, Number(firstVar.price || v.exShowroom) - tokenAmt);
    const gallery = Array.isArray(v.images) && v.images.length ? v.images : (v.image ? [v.image, v.image, v.image, v.image] : []);
    const thumbAngles = [
      { label: 'Front 3/4', tf: 'scale(1)' },
      { label: 'Side Profile', tf: 'scaleX(-1)' },
      { label: 'Zoomed Detail', tf: 'scale(1.35)' },
      { label: 'Rear / Cargo', tf: 'perspective(600px) rotateY(-18deg) scale(1.08)' }
    ];
    const html = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:#ECFDF5;border:1px solid #A7F3D0;color:#065F46;padding:12px 16px;border-radius:12px;font-size:.83rem;margin-bottom:16px;font-weight:600;">
        <span>💳 <strong>DIRECT BOOKING (FULL PAYMENT / SELF-FUNDED)</strong> — Reserve with ₹1,000 refundable token.</span>
        <span id="poStepBadge" style="background:#064E3B;color:#fff;padding:4px 12px;border-radius:999px;font-size:.75rem;font-weight:700;">Step 1 of 2: Vehicle &amp; Price Review</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:24px;align-items:start;">
        <!-- Left Column: E-Commerce Image Gallery -->
        <div>
          <div style="background:#F8FAFC;border:1px solid var(--border);border-radius:16px;padding:16px;text-align:center;height:320px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
            ${v.image ? `<img id="poMainVisual" src="${v.image}" alt="${v.name}" style="width:100%;height:100%;object-fit:contain;transition:transform .28s ease;"/>` : `<div id="poMainVisual" style="font-size:145px;line-height:1;transition:transform .28s ease;user-select:none;">${v.icon || '🛵'}</div>`}
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px;">
            ${thumbAngles.map((ang, idx) => `<div onclick="document.querySelectorAll('.po-thumb').forEach(t=>t.style.borderColor='var(--border)');this.style.borderColor='#10B981';const m=document.getElementById('poMainVisual');if(m){m.style.transform='${ang.tf}';${gallery[idx]?`if(m.tagName==='IMG')m.src='${gallery[idx]}';`:''}}" class="po-thumb" style="cursor:pointer;border:2px solid ${idx===0?'#10B981':'var(--border)'};border-radius:10px;padding:6px;background:#fff;text-align:center;">
              ${gallery[idx] ? `<img src="${gallery[idx]}" alt="${ang.label}" style="width:100%;height:48px;object-fit:contain;transform:${ang.tf};"/>` : `<div style="font-size:32px;line-height:48px;transform:${ang.tf};">${v.icon || '🛵'}</div>`}
              <div style="font-size:.66rem;color:var(--muted);margin-top:3px;font-weight:600;">${ang.label}</div>
            </div>`).join('')}
          </div>
        </div>

        <!-- Right Column: Step 1 (Specs & Price) / Step 2 (Customer & Delivery Form) -->
        <div>
          <div id="poStep1" style="background:#fff;border:1px solid var(--border);border-radius:16px;padding:20px;box-shadow:var(--shadow);">
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
              <span class="badge-green">${v.brand}</span>
              <span class="badge-green">${v.category}</span>
              <span id="poSumColorBadge" class="badge-green" style="background:#f1f5f9;color:#0f172a;">${v.colors[0] || 'Standard'}</span>
            </div>
            <h3 style="margin:0 0 6px;font-size:1.25rem;">${v.name}</h3>
            <div style="font-size:.82rem;color:var(--muted);margin-bottom:14px;">Range: <strong>${v.range || '130 km'}</strong> • Battery: <strong>${v.battery || '3.5 kWh'}</strong> • Warranty: <strong>${v.warranty || '3 Years'}</strong> • Delivery: <strong>5–7 Business Days</strong></div>

            <div class="form-row" style="margin-bottom:12px;">
              <div class="form-group"><label class="form-label">Vehicle &amp; Variant</label><select id="poVariant" class="form-select" onchange="const pr=Number(this.value.split('|')[1]||0);document.getElementById('poSumEx').textContent='₹'+pr.toLocaleString('en-IN');document.getElementById('poSumBal').textContent='₹'+Math.max(0,pr-1000).toLocaleString('en-IN');">${v.variants.map(vr => `<option value="${vr.name}|${vr.price}">${v.name} — ${vr.name} (₹${vr.price.toLocaleString('en-IN')})</option>`).join('')}</select></div>
              <div class="form-group"><label class="form-label">Colour</label><select id="poColor" class="form-select" onchange="document.getElementById('poSumColorBadge').textContent=this.value;">${v.colors.map(c => `<option>${c}</option>`).join('')}</select></div>
            </div>

            <div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px;font-size:.85rem;margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;"><span>Ex-Showroom Price</span><strong id="poSumEx">₹${Number(firstVar.price).toLocaleString('en-IN')}</strong></div>
              <div style="display:flex;justify-content:space-between;color:var(--muted);"><span>Estimated RTO &amp; Registration</span><span>₹0 (EV Exempt)</span></div>
              <div style="display:flex;justify-content:space-between;color:var(--muted);"><span>Insurance</span><span>Payable at Dealership</span></div>
              <div style="display:flex;justify-content:space-between;background:#ECFDF5;padding:8px 10px;border-radius:8px;color:#065F46;"><span><strong>Booking Token Payable Now</strong> <small>(100% Refundable)</small></span><strong>₹1,000</strong></div>
              <div style="display:flex;justify-content:space-between;border-top:1.5px solid var(--border);padding-top:8px;font-size:.96rem;"><strong>Balance Payable at Delivery</strong><strong id="poSumBal" style="color:#064E3B;">₹${balAmt.toLocaleString('en-IN')}</strong></div>
            </div>

            <button type="button" onclick="document.getElementById('poStep1').style.display='none';document.getElementById('poStep2').style.display='block';document.getElementById('poStepBadge').textContent='Step 2 of 2: Customer & Delivery Details';" class="btn-primary-sm" style="width:100%;justify-content:center;padding:12px 24px;background:#064E3B;font-size:.9rem;">Next: Enter Delivery Details &rarr;</button>
          </div>

          <div id="poStep2" style="display:none;background:var(--bg);border:1px solid var(--border);border-radius:16px;padding:18px;">
            <div id="poFormError" style="display:none;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:10px 12px;border-radius:10px;font-size:.82rem;font-weight:700;margin-bottom:12px;"></div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">Full Name *</label><input id="poName" class="form-input" value="${addr.name || state.user?.name || ''}"/></div>
              <div class="form-group"><label class="form-label">Mobile Number *</label><input id="poPhone" class="form-input" placeholder="10-digit mobile number" value="${addr.phone || state.user?.phone || ''}"/></div>
            </div>
            <div class="form-group"><label class="form-label">Email Address *</label><input id="poEmail" type="email" class="form-input" placeholder="you@example.com" value="${state.user?.email || ''}"/></div>
            <div class="form-row cols-3">
              <div class="form-group"><label class="form-label">PIN Code *</label><input id="poPin" maxlength="6" class="form-input" value="${state.location.pin}"/></div>
              <div class="form-group"><label class="form-label">City *</label><input id="poCity" class="form-input" value="${state.location.city}"/></div>
              <div class="form-group"><label class="form-label">State *</label><input id="poState" class="form-input" value="Maharashtra"/></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">Delivery Mode</label><select id="poDelMode" class="form-select"><option>Home Doorstep Delivery</option><option>Nearest Authorized E-VAHAN Dealership Pickup</option></select></div>
              <div class="form-group"><label class="form-label">Token Payment Mode</label><select id="poPayMode" class="form-select"><option>UPI (GPay / PhonePe / Paytm)</option><option>Credit / Debit Card</option><option>Net Banking</option><option>Reserve &amp; Pay Token at Dealership</option></select></div>
            </div>
            <div class="form-group"><label class="form-label">Complete Delivery Address *</label><input id="poAddr" class="form-input" placeholder="House No, Street, Landmark" value="${addr.line || ''}"/></div>
            <label style="display:flex;align-items:flex-start;gap:8px;font-size:.8rem;margin:8px 0 14px;cursor:pointer;">
              <input id="poConsent" type="checkbox" style="margin-top:3px;"/>
              <span>I confirm that I am purchasing without finance (self-funded) and agree to pay the remaining balance at delivery/dealership.</span>
            </label>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" onclick="document.getElementById('poStep2').style.display='none';document.getElementById('poStep1').style.display='block';document.getElementById('poStepBadge').textContent='Step 1 of 2: Vehicle & Price Review';" class="btn-outline-sm" style="padding:12px 16px;">&larr; Back</button>
              <button type="button" onclick="CustomerApp.handleDirectVehicleBooking('${v.id}')" class="btn-primary-sm" style="flex:1;justify-content:center;padding:12px 20px;background:#064E3B;">🔒 Confirm Booking &amp; Pay ₹1,000 Token</button>
            </div>
          </div>
        </div>
      </div>
    `;
    openFullView(`Direct Vehicle Booking — ${v.name}`, `Checkout / ${v.name} (Direct Booking)`, html, '1060px');
  }

  async function handleDirectVehicleBooking(id) {
    const errEl = document.getElementById('poFormError');
    const showErr = (msg, el) => {
      if (errEl) { errEl.style.display = 'block'; errEl.textContent = msg; }
      if (el) { el.style.borderColor = '#dc2626'; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus(); }
      showToast(msg);
    };
    ['poName','poPhone','poEmail','poPin','poCity','poState','poAddr'].forEach(fid => {
      const f = document.getElementById(fid);
      if (f) f.style.borderColor = '';
    });
    if (errEl) errEl.style.display = 'none';

    const name = document.getElementById('poName')?.value?.trim() || '';
    const phone = document.getElementById('poPhone')?.value?.trim() || '';
    const email = document.getElementById('poEmail')?.value?.trim() || '';
    const pin = document.getElementById('poPin')?.value?.trim() || '';
    const city = document.getElementById('poCity')?.value?.trim() || '';
    const stateVal = document.getElementById('poState')?.value?.trim() || '';
    const addrLine = document.getElementById('poAddr')?.value?.trim() || '';
    const consent = document.getElementById('poConsent')?.checked;

    if (!name) return showErr('Please enter your Full Name.', document.getElementById('poName'));
    if (phone.replace(/\D/g, '').length < 10) return showErr('Please enter a valid 10-digit Mobile Number.', document.getElementById('poPhone'));
    if (!email || !email.includes('@')) return showErr('Please enter a valid Email Address.', document.getElementById('poEmail'));
    if (pin.replace(/\D/g, '').length < 6) return showErr('Please enter a valid 6-digit PIN Code.', document.getElementById('poPin'));
    if (!city) return showErr('Please enter your City.', document.getElementById('poCity'));
    if (!stateVal) return showErr('Please enter your State.', document.getElementById('poState'));
    if (!addrLine) return showErr('Please enter your Complete Delivery Address.', document.getElementById('poAddr'));
    if (!consent) return showErr('Please check the confirmation box to proceed.', document.getElementById('poConsent'));

    const [variant, priceStr] = (document.getElementById('poVariant')?.value || 'Standard|0').split('|');
    const total = Number(priceStr) || 0;
    const vehObjForVendor = VEHICLES.find(v => v.id === id) || {};
    const resolvedVendorName = vehObjForVendor.vendorName || vehObjForVendor.dealer || `${vehObjForVendor.brand || 'E-VAHAN'} Authorized Dealership (${city || 'India'})`;
    const resolvedVendorId = vehObjForVendor.vendorId || '';
    const order = {
      id: 'EV-ORD-2026-' + Math.floor(1000 + Math.random() * 8999),
      vehicleId: id,
      vehicleName: vehObjForVendor.name || 'EV',
      variant,
      color: document.getElementById('poColor')?.value || 'Standard',
      amount: total,
      tokenPaid: 1000,
      tokenAmount: 1000,
      balanceDue: Math.max(0, total - 1000),
      preference: 'Self-Funded / Full Payment',
      payMode: document.getElementById('poPayMode')?.value || 'UPI',
      paymentMode: document.getElementById('poPayMode')?.value || 'UPI',
      deliveryMode: document.getElementById('poDelMode')?.value || 'Home Doorstep Delivery',
      customerName: name,
      mobile: phone,
      phone,
      customerPhone: phone,
      email,
      customerEmail: email,
      pin,
      pinCode: pin,
      city,
      state: stateVal,
      address: `${addrLine}, ${city}, ${stateVal} - ${pin}`,
      shippingAddress: `${addrLine}, ${city}, ${stateVal} - ${pin}`,
      deliveryAddress: `${addrLine}, ${city}, ${stateVal} - ${pin}`,
      assignedVendorId: resolvedVendorId,
      assignedVendorName: resolvedVendorName,
      vendorName: resolvedVendorName,
      vendorCity: city || 'India',
      vendorStatus: 'New Order — Pending Vendor Acceptance',
      paymentStatus: 'Token Received (₹1,000)',
      status: 'Token Received',
      date: new Date().toISOString().slice(0, 10)
    };
    state.vehicleOrders.unshift(order);
    state.notifications.unshift({ id: 'CN-' + Date.now(), title: `Booking ${order.id} Confirmed`, msg: `${order.vehicleName} (${order.variant}) auto-assigned to ${resolvedVendorName}.`, time: 'Just now', read: false });
    saveState();
    if (window.EVahanAPI) {
      await window.EVahanAPI.request('/marketplace/orders', {
        method: 'POST',
        body: JSON.stringify({ orderType: 'Vehicle', itemName: `${order.vehicleName} (${order.variant} • ${order.color})`, quantity: 1, finalAmount: order.amount, shippingAddress: order.address, customerName: name, customerPhone: phone, vendorId: resolvedVendorId || undefined, vendorName: resolvedVendorName })
      }).catch(() => {});
    }
    const vehObj = VEHICLES.find(v => v.id === id) || {};
    const delMode = document.getElementById('poDelMode')?.value || 'Home Doorstep Delivery';
    const nowStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const receiptHtml = `
      <div id="printable-booking-receipt" style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:24px;max-width:760px;margin:0 auto;box-shadow:var(--shadow);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;padding-bottom:14px;border-bottom:2px solid #064E3B;margin-bottom:16px;">
          <div>
            <div style="font-size:1.25rem;font-weight:800;color:#064E3B;">⚡ E-VAHAN</div>
            <div style="font-size:.76rem;color:var(--muted);font-weight:600;">E-VAHAN Mobility Marketplace • Authorized EV Booking Desk</div>
          </div>
          <div style="text-align:right;">
            <span style="background:#064E3B;color:#fff;padding:4px 12px;border-radius:6px;font-size:.74rem;font-weight:800;letter-spacing:.05em;">BOOKING RECEIPT</span>
            <div style="font-size:.82rem;font-weight:700;margin-top:6px;">Receipt No: ${order.id}</div>
            <div style="font-size:.74rem;color:var(--muted);">${nowStr}</div>
            <div style="display:inline-block;margin-top:4px;background:#ECFDF5;color:#065F46;border:1px solid #10B981;padding:2px 8px;border-radius:999px;font-size:.7rem;font-weight:800;">✓ TOKEN PAID</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin-bottom:16px;font-size:.82rem;">
          <div style="background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:12px;">
            <div style="font-size:.7rem;font-weight:800;color:#064E3B;text-transform:uppercase;margin-bottom:6px;">Billed To (Customer Details)</div>
            <div><strong>${name}</strong></div>
            <div>Mobile: ${phone}</div>
            <div>Email: ${email}</div>
            <div>Address: ${order.address}</div>
            <div>Delivery Mode: <strong>${delMode}</strong></div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:12px;">
            <div style="font-size:.7rem;font-weight:800;color:#064E3B;text-transform:uppercase;margin-bottom:6px;">Vehicle &amp; Booking Info</div>
            <div><strong>${order.vehicleName}</strong> (${vehObj.brand || 'EV'})</div>
            <div>Category: ${vehObj.category || 'Electric Vehicle'}</div>
            <div>Variant &amp; Colour: <strong>${order.variant} • ${order.color}</strong></div>
            <div>Payment Mode: <strong>${order.payMode}</strong></div>
            <div>Est. Delivery: <strong>5–7 Business Days</strong></div>
          </div>
        </div>

        <table style="width:100%;border-collapse:collapse;font-size:.84rem;margin-bottom:16px;border:1px solid var(--border);">
          <thead><tr style="background:#F8FAF8;text-align:left;"><th style="padding:9px 12px;border-bottom:1px solid var(--border);">Description</th><th style="padding:9px 12px;border-bottom:1px solid var(--border);text-align:right;">Amount (₹)</th></tr></thead>
          <tbody>
            <tr><td style="padding:8px 12px;border-bottom:1px solid var(--border);">Vehicle Ex-Showroom Value</td><td style="padding:8px 12px;border-bottom:1px solid var(--border);text-align:right;font-weight:700;">₹${order.amount.toLocaleString('en-IN')}</td></tr>
            <tr><td style="padding:8px 12px;border-bottom:1px solid var(--border);color:var(--muted);">RTO &amp; EV Registration (EV Subsidy Exempt)</td><td style="padding:8px 12px;border-bottom:1px solid var(--border);text-align:right;color:var(--muted);">Included / ₹0</td></tr>
            <tr style="background:#ECFDF5;color:#065F46;"><td style="padding:9px 12px;border-bottom:1px solid var(--border);"><strong>Booking Token Amount Paid Now</strong> <small>(100% Refundable)</small></td><td style="padding:9px 12px;border-bottom:1px solid var(--border);text-align:right;font-weight:800;">₹1,000</td></tr>
            <tr style="background:#F8FAF8;"><td style="padding:10px 12px;"><strong>Balance Amount Payable at Delivery / Dealership</strong></td><td style="padding:10px 12px;text-align:right;font-size:.98rem;font-weight:800;color:#064E3B;">₹${order.balanceDue.toLocaleString('en-IN')}</td></tr>
          </tbody>
        </table>

        <div style="border-top:1px dashed var(--border);padding-top:12px;font-size:.74rem;color:var(--muted);line-height:1.5;">
          <div><strong>Verification Ref:</strong> ${order.id} • 100% refundable token • Dealer verification within 24 hrs • Valid ID proof required at delivery.</div>
          <div style="margin-top:4px;font-style:italic;">Computer-generated official booking receipt — No physical signature required.</div>
        </div>
      </div>
      <div class="no-print" style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:16px;">
        <button class="btn-primary-sm" onclick="window.print()"><i class="fas fa-download"></i> Download / Print Receipt</button>
        <button class="btn-outline-sm" onclick="CustomerApp.openDashboard('orders')">Track Order Status</button>
        <button class="btn-outline-sm" onclick="CustomerApp.closeFullView()">Return to Home</button>
      </div>`;
    openFullView('Digital Booking Receipt', `Checkout / ${order.id}`, receiptHtml, '820px');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submitVehicleOrder(e, id) { e.preventDefault(); return handleDirectVehicleBooking(id); }

  // ── 5. TEST DRIVE & QUOTATION PAGES ──
  function openTestDrivePage(vehicleId = '') {
    const today = new Date().toISOString().slice(0, 10);
    const html = `
      <form onsubmit="CustomerApp.submitTestDrive(event)">
        <div class="form-row">
          <div class="form-group"><label class="form-label">Select Vehicle *</label><select id="tdVehicle" class="form-select">${VEHICLES.map(v => `<option value="${v.name}" ${v.id === vehicleId ? 'selected' : ''}>${v.brand} ${v.name}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">Preferred Date *</label><input id="tdDate" type="date" min="${today}" value="${today}" class="form-input" required/></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Time Slot *</label><select id="tdSlot" class="form-select"><option>10:00 AM - 11:00 AM</option><option>12:00 PM - 01:00 PM</option><option>03:00 PM - 04:00 PM</option><option>05:00 PM - 06:00 PM</option></select></div>
          <div class="form-group"><label class="form-label">City & PIN *</label><input id="tdPin" class="form-input" value="${state.location.pin}" required/></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Full Name *</label><input id="tdName" class="form-input" required placeholder="Your name"/></div>
          <div class="form-group"><label class="form-label">10-Digit Mobile *</label><input id="tdPhone" type="tel" pattern="[0-9+ ]{10,15}" class="form-input" required placeholder="+91 98..."/></div>
        </div>
        <div class="form-group" style="margin-bottom:14px;"><label class="form-label">Preferred Location (Home / Dealership)</label><input id="tdAddr" class="form-input" placeholder="Address for doorstep test drive or dealership visit"/></div>
        <button type="submit" class="btn-primary-sm" style="padding:12px 24px;">Request Test Drive (Pending Vendor Confirmation)</button>
      </form>
    `;
    openFullView('Book a Test Drive', 'Book a Test Drive', html, '760px');
  }

  function submitTestDrive(e) {
    e.preventDefault();
    const date = document.getElementById('tdDate').value;
    const slot = document.getElementById('tdSlot').value;
    if (state.testDrives.some(t => t.date === date && t.slot === slot && t.status !== 'Cancelled')) {
      alert('You already have a test drive booked for this date and slot.');
      return;
    }
    const td = {
      id: 'TD-' + Math.floor(1000 + Math.random() * 8999),
      vehicle: document.getElementById('tdVehicle').value,
      date, slot, pin: document.getElementById('tdPin').value,
      status: 'Pending Vendor Confirmation'
    };
    state.testDrives.unshift(td);
    saveState();
    if (window.EVahanAPI) {
      window.EVahanAPI.createCustomerRequest({
        type: 'Test Drive Request', customerName: document.getElementById('tdName').value,
        customerPhone: document.getElementById('tdPhone').value, pin: td.pin,
        brand: td.vehicle, model: td.vehicle, details: `${td.date} • ${td.slot}`
      }).catch(() => {});
    }
    document.getElementById('custFullViewBody').innerHTML = `<div style="text-align:center;padding:24px;"><div style="font-size:2.8rem;">📅</div><h3>Test Drive Request ${td.id}</h3><p style="color:var(--muted);margin:8px 0 16px;">Status: <strong>${td.status}</strong> (Vendor will confirm slot)</p><button class="btn-primary-sm" onclick="CustomerApp.openDashboard('testdrives')">View in Dashboard</button></div>`;
  }

  function openQuotationPage(vehicleId = '') {
    const html = `
      <form onsubmit="CustomerApp.submitQuotation(event)">
        <div class="form-row">
          <div class="form-group"><label class="form-label">Vehicle Model *</label><select id="qtVehicle" class="form-select">${VEHICLES.map(v => `<option value="${v.id}" ${v.id === vehicleId ? 'selected' : ''}>${v.name} (Indicative ₹${v.exShowroom.toLocaleString('en-IN')})</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">Quantity (Fleet / Individual)</label><input id="qtQty" type="number" min="1" value="1" class="form-input"/></div>
        </div>
        <div class="form-row cols-3">
          <div class="form-group"><label class="form-label">Buyer Type</label><select id="qtBuyer" class="form-select"><option>Individual</option><option>Business / Commercial Fleet</option></select></div>
          <div class="form-group"><label class="form-label">Finance Required?</label><select id="qtFinance" class="form-select"><option>No</option><option>Yes — Send Finance Enquiry</option></select></div>
          <div class="form-group"><label class="form-label">PIN Code *</label><input id="qtPin" value="${state.location.pin}" class="form-input" required/></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Name *</label><input id="qtName" class="form-input" required/></div>
          <div class="form-group"><label class="form-label">Mobile *</label><input id="qtPhone" class="form-input" required/></div>
        </div>
        <button type="submit" class="btn-primary-sm" style="padding:12px 24px;">Request Official Quotation</button>
      </form>
    `;
    openFullView('Get a Personalised EV Quotation', 'Get a Quotation', html, '780px');
  }

  async function submitQuotation(e) {
    e.preventDefault();
    const v = VEHICLES.find(x => x.id === document.getElementById('qtVehicle').value) || VEHICLES[0];
    const qty = Number(document.getElementById('qtQty').value) || 1;
    const customerName = document.getElementById('qtName').value.trim();
    const phone = document.getElementById('qtPhone').value.trim();
    const pin = document.getElementById('qtPin').value.trim();
    const buyerType = document.getElementById('qtBuyer').value;
    const financeRequired = document.getElementById('qtFinance').value;
    const qt = {
      id: 'QT-' + Math.floor(1000 + Math.random() * 8999),
      requestId: '',
      customerName,
      phone,
      email: state.user?.email || '',
      city: state.location.city,
      pin,
      buyerType,
      financeRequired,
      brand: v.brand,
      vehicle: v.name,
      qty,
      indicativeTotal: v.exShowroom * qty,
      assignedVendor: 'Awaiting Admin Assignment',
      vendorQuote: '',
      status: 'Submitted (Awaiting Vendor Final Quote)',
      date: new Date().toISOString().slice(0, 10)
    };
    if (window.EVahanAPI) {
      try {
        const res = await window.EVahanAPI.createCustomerRequest({
          type: 'Vehicle Quotation Request', customerName,
          customerPhone: phone, customerEmail: state.user?.email || '',
          city: state.location.city, pin,
          brand: v.brand, model: v.name, details: `Qty: ${qty}, Buyer: ${buyerType}, Finance: ${financeRequired}`
        });
        if (res?.request?.requestId) qt.requestId = res.request.requestId;
      } catch (err) {}
    }
    state.quotations.unshift(qt);
    saveState();
    document.getElementById('custFullViewBody').innerHTML = `
      <div style="background:var(--bg);padding:20px;border-radius:14px;border:1px solid var(--border);">
        <h3>Quotation Request #${qt.id} ${qt.requestId ? `(${qt.requestId})` : ''}</h3>
        <p style="color:var(--muted);font-size:.85rem;margin:6px 0 12px;">Status: <strong>${qt.status}</strong></p>
        <div><strong>Customer:</strong> ${qt.customerName} (${qt.phone}) • <strong>PIN:</strong> ${qt.pin}</div>
        <div><strong>Vehicle:</strong> ${qt.brand} ${qt.vehicle} × ${qt.qty} • <strong>Buyer:</strong> ${qt.buyerType}</div>
        <div><strong>Indicative Ex-Showroom Estimate:</strong> ₹${qt.indicativeTotal.toLocaleString('en-IN')} <span style="font-size:.76rem;color:var(--muted);">(Final quote prepared by assigned vendor)</span></div>
        <div style="margin-top:16px;display:flex;gap:10px;">
          <button class="btn-outline-sm" onclick="window.print()">Print Estimate</button>
          <button class="btn-primary-sm" onclick="CustomerApp.openDashboard('quotations')">Track in Dashboard</button>
        </div>
      </div>
    `;
  }

  // ── 6. SPARE PARTS MARKETPLACE, COMPATIBILITY & CART ──
  function openSparePartsPage(presetCat = 'All') {
    const cats = ['All', ...new Set(SPARE_PARTS.map(p => p.category))];
    const html = `
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;align-items:center;">
        <input id="spSearch" class="form-input" style="max-width:220px;" placeholder="Search part, SKU..." oninput="CustomerApp.renderSpareCatalog()"/>
        <select id="spCat" class="form-select" style="max-width:190px;" onchange="CustomerApp.renderSpareCatalog()">
          ${cats.map(c => `<option ${c === presetCat ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
        <select id="spCompatVeh" class="form-select" style="max-width:230px;" onchange="CustomerApp.renderSpareCatalog()">
          <option value="All">Compatibility: All Vehicles</option>
          ${VEHICLES.map(v => `<option>${v.name}</option>`).join('')}
        </select>
      </div>
      <div id="spCatalogGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px;"></div>
    `;
    openFullView('Genuine EV Spare Parts Marketplace', 'Spare Parts', html, '1120px');
    renderSpareCatalog();
  }

  function renderSpareCatalog() {
    const q = (document.getElementById('spSearch')?.value || '').toLowerCase();
    const cat = document.getElementById('spCat')?.value || 'All';
    const veh = document.getElementById('spCompatVeh')?.value || 'All';
    const list = SPARE_PARTS.filter(p => {
      if (cat !== 'All' && p.category !== cat) return false;
      if (veh !== 'All' && !p.compatibleModels.includes(veh)) return false;
      if (q && !`${p.name} ${p.sku} ${p.brand}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const box = document.getElementById('spCatalogGrid');
    if (!box) return;
    box.innerHTML = list.map(p => {
      const disc = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
      return `
      <div class="ev-card" style="cursor:pointer;" onclick="CustomerApp.openSpareDetail('${p.id}')">
        <div class="ev-card-img" style="height:170px;padding:4px;">
          ${spareVisualHtml(p, '162px')}
          <span class="ev-badge">${p.category}</span>
          ${disc > 0 ? `<span class="ev-badge" style="left:auto;right:10px;background:#16A34A;color:#fff;">Save ${disc}%</span>` : ''}
        </div>
        <div class="ev-card-body">
          <div class="ev-brand-row"><span>${p.sku}</span><span class="badge-green">${p.stock} left</span></div>
          <h4 class="ev-name" style="font-size:.94rem;">${p.name}</h4>
          <div class="ev-meta-line">${p.specs || ''} • Warranty: <strong>${p.warranty || '12 Months'}</strong></div>
          <div class="ev-price-row">
            <div><div class="ev-price">₹${Number(p.price||0).toLocaleString('en-IN')}</div><div class="ev-price-sub">MRP ₹${Number(p.mrp||0).toLocaleString('en-IN')}</div></div>
            <div style="display:flex;gap:6px;" onclick="event.stopPropagation()">
              <button class="btn-outline-sm" onclick="CustomerApp.openSpareDetail('${p.id}')">Details</button>
              <button class="btn-primary-sm" onclick="CustomerApp.addToCart('${p.id}')">Add</button>
            </div>
          </div>
        </div>
      </div>`;
    }).join('');
  }

  function closeSpareDetail() {
    const el = document.getElementById('spQuickViewOverlay');
    if (el) el.remove();
  }

  function switchSpareTab(tabName) {
    document.querySelectorAll('.sp-tab-btn').forEach(btn => {
      const active = btn.dataset.tab === tabName;
      btn.style.color = active ? '#0f172a' : '#64748b';
      btn.style.fontWeight = active ? '700' : '500';
      btn.style.borderBottom = active ? '2px solid #16A34A' : '2px solid transparent';
    });
    document.querySelectorAll('.sp-tab-panel').forEach(panel => {
      panel.style.display = panel.dataset.panel === tabName ? 'block' : 'none';
    });
  }

  function openSpareDetail(id) {
    closeSpareDetail();
    const p = SPARE_PARTS.find(x => x.id === id) || SPARE_PARTS[0];
    const disc = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
    const thumbs = [0, 1, 2];
    const specItems = [
      ['SKU / Part Code', p.sku],
      ['Brand / OEM', p.brand || 'E-VAHAN OEM'],
      ['Category', p.category],
      ['Specs', p.specs || 'OEM Grade'],
      ['Warranty', p.warranty || '12 Months'],
      ['Protection', p.protection || 'IP67 / OEM Certified']
    ];
    const compatTags = ['E-Scooters', ...(p.compatibleModels || []).slice(0, 3)];

    const overlay = document.createElement('div');
    overlay.id = 'spQuickViewOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto;';
    overlay.onclick = (e) => { if (e.target === overlay) closeSpareDetail(); };

    overlay.innerHTML = `
      <div style="background:#fff;border-radius:16px;max-width:920px;width:100%;padding:28px;position:relative;box-shadow:0 25px 50px -12px rgba(0,0,0,0.28);font-family:inherit;color:#0f172a;">
        <button type="button" onclick="CustomerApp.closeSpareDetail()" aria-label="Close" style="position:absolute;top:16px;right:18px;background:none;border:none;font-size:1.35rem;color:#64748b;cursor:pointer;line-height:1;padding:4px;">&times;</button>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:28px;align-items:start;">
          <div>
            <div id="spMainImgBox" style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:20px;height:300px;display:flex;align-items:center;justify-content:center;overflow:hidden;">
              ${spareVisualHtml(p, '250px')}
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px;">
              ${thumbs.map((idx) => `
                <button type="button" class="sp-thumb-btn" onclick="document.querySelectorAll('.sp-thumb-btn').forEach((b,i)=>{b.style.border=i===${idx}?'2px solid #16A34A':'1px solid #e2e8f0';});" style="background:#fff;border:${idx===0?'2px solid #16A34A':'1px solid #e2e8f0'};border-radius:10px;padding:8px;height:78px;display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;">
                  ${spareVisualHtml(p, '62px')}
                </button>
              `).join('')}
            </div>
          </div>
          <div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <span style="background:#16A34A;color:#fff;font-size:.75rem;font-weight:700;padding:4px 12px;border-radius:999px;">${p.category}</span>
              <span style="background:#f0fdf4;color:#15803d;border:1px solid #86efac;font-size:.75rem;font-weight:600;padding:4px 12px;border-radius:999px;display:inline-flex;align-items:center;gap:4px;"><i class="fas fa-check-circle"></i> Verified OEM</span>
            </div>
            <div style="font-size:.78rem;color:#64748b;margin-bottom:4px;">SKU: ${p.sku}</div>
            <h2 style="font-size:1.45rem;font-weight:800;line-height:1.25;margin:0 0 12px;color:#0f172a;">${p.name}</h2>
            <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
              <span id="spDetPrice" style="font-size:1.75rem;font-weight:800;color:#0f172a;">₹${Number(p.price||0).toLocaleString('en-IN')}</span>
              <span id="spDetMrp" style="font-size:.9rem;color:#94a3b8;text-decoration:line-through;">MRP ₹${Number(p.mrp||0).toLocaleString('en-IN')}</span>
              ${disc>0?`<span style="background:#10b981;color:#fff;font-size:.74rem;font-weight:700;padding:3px 10px;border-radius:999px;">Save ${disc}%</span>`:''}
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;font-size:.82rem;color:#334155;margin-bottom:16px;">
              <div style="display:flex;align-items:center;gap:8px;"><span style="width:8px;height:8px;border-radius:50%;background:#16A34A;display:inline-block;"></span><span>${p.stock > 5 ? 'In Stock' : 'Low Stock'} (${p.stock} left)</span></div>
              <div style="display:flex;align-items:center;gap:8px;"><i class="fas fa-shield-alt" style="color:#475569;width:12px;"></i><span>${p.warranty || '24 Months Replacement Warranty'}</span></div>
              <div style="display:flex;align-items:center;gap:8px;"><i class="fas fa-truck" style="color:#475569;width:12px;"></i><span>${p.deliveryEstimate || 'Doorstep Delivery in 3-5 Days'}</span></div>
            </div>
            <div style="display:flex;gap:18px;border-bottom:1px solid #e2e8f0;margin-bottom:12px;">
              <button type="button" class="sp-tab-btn" data-tab="specs" onclick="CustomerApp.switchSpareTab('specs')" style="background:none;border:none;border-bottom:2px solid #16A34A;padding:8px 0;font-size:.82rem;font-weight:700;color:#0f172a;cursor:pointer;">Technical Specifications</button>
              <button type="button" class="sp-tab-btn" data-tab="desc" onclick="CustomerApp.switchSpareTab('desc')" style="background:none;border:none;border-bottom:2px solid transparent;padding:8px 0;font-size:.82rem;font-weight:500;color:#64748b;cursor:pointer;">Description</button>
              <button type="button" class="sp-tab-btn" data-tab="compat" onclick="CustomerApp.switchSpareTab('compat')" style="background:none;border:none;border-bottom:2px solid transparent;padding:8px 0;font-size:.82rem;font-weight:500;color:#64748b;cursor:pointer;">Vehicle Compatibility</button>
            </div>
            <div class="sp-tab-panel" data-panel="specs" style="display:block;margin-bottom:14px;">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;font-size:.8rem;">
                ${specItems.map(([k, v]) => `
                  <div style="display:flex;justify-content:space-between;gap:6px;padding:3px 0;">
                    <span style="color:#64748b;">• ${k}:</span>
                    <span style="font-weight:600;color:#0f172a;text-align:right;">${v}</span>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="sp-tab-panel" data-panel="desc" style="display:none;margin-bottom:14px;font-size:.82rem;color:#334155;line-height:1.55;">
              ${p.fullDescription || `${p.name} by ${p.brand || 'E-VAHAN OEM'}. Engineered for reliable EV performance (${p.specs || 'OEM Grade'}). Backed by ${p.warranty || '24 Months Replacement Warranty'}.`}
            </div>
            <div class="sp-tab-panel" data-panel="compat" style="display:none;margin-bottom:14px;">
              <select id="compatCheckSel" class="form-select" style="font-size:.82rem;padding:8px 10px;" onchange="CustomerApp.checkPartCompat('${p.id}',this.value)">
                <option value="">Select your EV model...</option>
                ${VEHICLES.map(v => `<option>${v.name}</option>`).join('')}
              </select>
              <div id="compatResult" style="font-size:.8rem;margin-top:8px;"></div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px;">
              ${compatTags.map(t => `<span style="background:#f1f5f9;color:#475569;font-size:.73rem;font-weight:500;padding:4px 10px;border-radius:6px;">${t}</span>`).join('')}
            </div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;border:1px solid #cbd5e1;border-radius:8px;overflow:hidden;background:#fff;height:40px;">
                <button type="button" style="width:32px;height:100%;border:none;background:#fff;color:#475569;font-weight:700;cursor:pointer;" onclick="const q=document.getElementById('spDetQty');const v=Math.max(1,Number(q.value)-1);q.value=v;document.getElementById('spDetPrice').textContent='₹'+(${Number(p.price||0)}*v).toLocaleString('en-IN');document.getElementById('spDetMrp').textContent='MRP ₹'+(${Number(p.mrp||0)}*v).toLocaleString('en-IN');"> - </button>
                <input id="spDetQty" type="number" value="1" min="1" style="width:36px;text-align:center;border:none;font-weight:700;font-size:.88rem;color:#0f172a;" oninput="const v=Math.max(1,Number(this.value)||1);document.getElementById('spDetPrice').textContent='₹'+(${Number(p.price||0)}*v).toLocaleString('en-IN');document.getElementById('spDetMrp').textContent='MRP ₹'+(${Number(p.mrp||0)}*v).toLocaleString('en-IN');"/>
                <button type="button" style="width:32px;height:100%;border:none;background:#fff;color:#475569;font-weight:700;cursor:pointer;" onclick="const q=document.getElementById('spDetQty');const v=Number(q.value)+1;q.value=v;document.getElementById('spDetPrice').textContent='₹'+(${Number(p.price||0)}*v).toLocaleString('en-IN');document.getElementById('spDetMrp').textContent='MRP ₹'+(${Number(p.mrp||0)}*v).toLocaleString('en-IN');"> + </button>
              </div>
              <button type="button" onclick="CustomerApp.switchSpareTab('compat');setTimeout(()=>document.getElementById('compatCheckSel')?.focus(),50);" style="height:40px;padding:0 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:.82rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">
                <i class="far fa-check-circle"></i> Check Vehicle Fit
              </button>
              <button type="button" onclick="const q=Number(document.getElementById('spDetQty')?.value||1);for(let i=0;i<q;i++)CustomerApp.addToCart('${p.id}');CustomerApp.closeSpareDetail();CustomerApp.openCartPage();" style="height:40px;padding:0 18px;border-radius:8px;border:none;background:#16A34A;color:#fff;font-size:.84rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:7px;">
                <i class="fas fa-shopping-cart"></i> Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }
  function checkPartCompat(partId, model) {
    const p = SPARE_PARTS.find(x => x.id === partId);
    const out = document.getElementById('compatResult');
    if (!model) { out.innerHTML = ''; return; }
    if (p.compatibleModels.includes(model)) {
      out.innerHTML = `<span style="color:var(--secondary);font-weight:700;">✅ Compatible with ${model}, based on verified catalog data.</span>`;
    } else {
      out.innerHTML = `<span style="color:#dc2626;font-weight:700;">❌ Not compatible with ${model}, based on verified catalog data.</span>`;
    }
  }

  function addToCart(partId) {
    const p = SPARE_PARTS.find(x => x.id === partId);
    if (!p) return;
    const item = state.cart.find(c => c.id === partId);
    if (item) {
      if (item.qty < p.stock) item.qty++;
    } else {
      state.cart.push({ id: p.id, qty: 1 });
    }
    saveState();
    showToast(`${p.name} added to cart`);
  }

  function openCartPage() {
    const items = state.cart.map(ci => {
      const p = SPARE_PARTS.find(x => x.id === ci.id);
      return p ? { ...p, qty: ci.qty } : null;
    }).filter(Boolean);
    const sub = items.reduce((a, i) => a + i.price * i.qty, 0);
    const totalMrp = items.reduce((a, i) => a + Math.max(i.mrp || i.price, i.price) * i.qty, 0);
    const totalDiscount = Math.max(0, totalMrp - sub);
    const deliveryCharge = sub > 1000 ? 0 : 99;
    const allowCod = items.length ? items.every(i => i.codAvailable !== false) : true;
    const allowOnline = items.length ? (items.every(i => i.onlinePayment !== false) || !allowCod) : true;
    const codExtraCharge = allowCod ? items.reduce((a, i) => a + (Number(i.codCharge) || 0), 0) : 0;
    const defaultMethod = allowOnline ? 'Online' : 'COD';
    const initialCodFee = defaultMethod === 'COD' ? codExtraCharge : 0;
    const netPayable = sub + deliveryCharge + initialCodFee;
    const vendors = [...new Set(items.map(i => i.vendor))];
    const html = items.length ? `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;">
        <div>
          ${items.map(i => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;border:1px solid var(--border);border-radius:12px;margin-bottom:10px;">
              <div><strong>${i.icon} ${i.name}</strong><div style="font-size:.76rem;color:var(--muted);">Seller: ${i.vendor} • ₹${i.price.toLocaleString('en-IN')}</div></div>
              <div style="display:flex;align-items:center;gap:8px;">
                <button class="btn-outline-sm" onclick="CustomerApp.updateCartQty('${i.id}',-1)">-</button>
                <strong>${i.qty}</strong>
                <button class="btn-outline-sm" onclick="CustomerApp.updateCartQty('${i.id}',1)">+</button>
              </div>
            </div>
          `).join('')}
          ${vendors.length > 1 ? `<div style="font-size:.78rem;color:#9a3412;background:#fff7ed;padding:10px;border-radius:9px;">Items belong to ${vendors.length} vendors — split shipments may apply.</div>` : ''}
        </div>
        <div style="background:var(--bg);padding:18px;border-radius:14px;border:1px solid var(--border);">
          <h4 style="margin-bottom:12px;">Checkout Summary</h4>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:.86rem;"><span>Product MRP</span><strong>₹${totalMrp.toLocaleString('en-IN')}</strong></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:.86rem;color:#16A34A;"><span>(-) Discount</span><strong>- ₹${totalDiscount.toLocaleString('en-IN')}</strong></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:.86rem;"><span>Offer Price</span><strong>₹${sub.toLocaleString('en-IN')}</strong></div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:.86rem;"><span>Delivery Charges (PIN ${state.location.pin})</span><strong>${deliveryCharge === 0 ? 'Free (₹0)' : '₹' + deliveryCharge}</strong></div>
          <div id="cartCodFeeRow" style="display:${initialCodFee > 0 ? 'flex' : 'none'};justify-content:space-between;margin-bottom:8px;font-size:.86rem;"><span>COD Extra Charge</span><strong>₹${codExtraCharge.toLocaleString('en-IN')}</strong></div>
          <div style="display:flex;justify-content:space-between;padding-top:10px;margin-bottom:14px;border-top:1.5px solid var(--border);font-size:1.05rem;"><strong>Net Payable</strong><strong id="cartNetPayable" style="color:var(--primary);">₹${netPayable.toLocaleString('en-IN')}</strong></div>
          <div style="margin-bottom:14px;padding:12px;background:#fff;border:1px solid var(--border);border-radius:10px;">
            <div style="font-size:.82rem;font-weight:700;margin-bottom:8px;">Delivery &amp; Contact Details</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
              <input id="cartCustName" class="form-input" placeholder="Full Name *" value="${(state.user?.name || '').replace(/"/g,'&quot;')}" required/>
              <input id="cartCustPhone" class="form-input" placeholder="Mobile Number *" value="${(state.user?.phone || '').replace(/"/g,'&quot;')}" required/>
            </div>
            <div style="display:grid;grid-template-columns:2fr 1fr;gap:8px;margin-bottom:8px;">
              <input id="cartCustEmail" type="email" class="form-input" placeholder="Email Address" value="${(state.user?.email || '').replace(/"/g,'&quot;')}"/>
              <input id="cartCustPin" class="form-input" placeholder="PIN Code *" value="${(state.location?.pin || '').replace(/"/g,'&quot;')}" required/>
            </div>
            <input id="cartCustAddress" class="form-input" placeholder="Full Delivery Address (House/Street/Area/City) *" value="${(state.user?.address || state.location?.city || '').replace(/"/g,'&quot;')}" required/>
          </div>
          <div style="margin-bottom:14px;padding:12px;background:#fff;border:1px solid var(--border);border-radius:10px;">
            <div style="font-size:.82rem;font-weight:700;margin-bottom:8px;">Select Payment Method</div>
            ${allowOnline ? `<label style="display:flex;align-items:center;gap:8px;font-size:.85rem;margin-bottom:8px;cursor:pointer;"><input type="radio" name="cartPayMethod" value="Online" ${defaultMethod === 'Online' ? 'checked' : ''} onchange="CustomerApp.onPaymentMethodChange(${sub + deliveryCharge}, ${codExtraCharge})"/> <span>Online Payment (UPI / Card / Net Banking)</span></label>` : ''}
            ${allowCod ? `<label style="display:flex;align-items:center;gap:8px;font-size:.85rem;cursor:pointer;"><input type="radio" name="cartPayMethod" value="COD" ${defaultMethod === 'COD' ? 'checked' : ''} onchange="CustomerApp.onPaymentMethodChange(${sub + deliveryCharge}, ${codExtraCharge})"/> <span>Cash on Delivery (COD)${codExtraCharge > 0 ? ' (+₹' + codExtraCharge + ')' : ''}</span></label>` : ''}
          </div>
          <button id="cartCheckoutBtn" class="btn-primary-sm" style="width:100%;justify-content:center;padding:11px;" onclick="CustomerApp.checkoutCart()">${defaultMethod === 'Online' ? 'Pay Now' : 'Place Order'}</button>
        </div>
      </div>
    ` : `<div style="text-align:center;padding:36px;">Your spare parts cart is empty. <button class="btn-primary-sm" onclick="CustomerApp.openSparePartsPage()">Browse Spare Parts</button></div>`;
    openFullView('Your Spare Parts Cart', 'Cart', html, '960px');
  }

  function updateCartQty(id, delta) {
    const idx = state.cart.findIndex(c => c.id === id);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
    saveState();
    openCartPage();
  }

  function onPaymentMethodChange(basePayable, codExtra) {
    const sel = document.querySelector('input[name="cartPayMethod"]:checked')?.value || 'Online';
    const feeRow = document.getElementById('cartCodFeeRow');
    const netEl = document.getElementById('cartNetPayable');
    const btn = document.getElementById('cartCheckoutBtn');
    const total = basePayable + (sel === 'COD' ? codExtra : 0);
    if (feeRow) feeRow.style.display = (sel === 'COD' && codExtra > 0) ? 'flex' : 'none';
    if (netEl) netEl.textContent = '₹' + total.toLocaleString('en-IN');
    if (btn) btn.textContent = sel === 'Online' ? 'Pay Now' : 'Place Order';
  }

  let _pendingGatewayOrder = null;
  function openPaymentGateway(orderPayload) {
    _pendingGatewayOrder = orderPayload;
    let modal = document.getElementById('evahanPayGatewayModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'evahanPayGatewayModal';
      modal.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.65);display:flex;align-items:center;justify-content:center;padding:16px;';
      document.body.appendChild(modal);
    }
    const amt = Number(orderPayload.total || 0).toLocaleString('en-IN');
    modal.innerHTML = `
      <div style="background:#fff;border-radius:16px;max-width:440px;width:100%;overflow:hidden;box-shadow:0 20px 45px rgba(0,0,0,.25);border:1px solid #e2e8f0;">
        <div style="background:#14532D;color:#fff;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:.75rem;opacity:.85;">E-VAHAN Secure Checkout</div>
            <div style="font-size:1.1rem;font-weight:700;">Pay ₹${amt}</div>
          </div>
          <button onclick="document.getElementById('evahanPayGatewayModal').style.display='none'" style="background:rgba(255,255,255,.15);border:none;color:#fff;border-radius:8px;padding:6px 10px;cursor:pointer;font-weight:700;">×</button>
        </div>
        <div style="padding:18px 20px;">
          <div style="font-size:.8rem;color:#475569;margin-bottom:12px;padding:8px 10px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;">${orderPayload.itemSummary}</div>
          <div style="display:flex;gap:8px;margin-bottom:14px;">
            <button type="button" class="gw-tab btn-primary-sm" data-tab="upi" onclick="CustomerApp.selectGatewayTab('upi', this)" style="flex:1;justify-content:center;">UPI</button>
            <button type="button" class="gw-tab btn-outline-sm" data-tab="card" onclick="CustomerApp.selectGatewayTab('card', this)" style="flex:1;justify-content:center;">Card</button>
            <button type="button" class="gw-tab btn-outline-sm" data-tab="nb" onclick="CustomerApp.selectGatewayTab('nb', this)" style="flex:1;justify-content:center;">Net Banking</button>
          </div>
          <div id="gwPane-upi">
            <label style="font-size:.78rem;font-weight:600;display:block;margin-bottom:4px;">UPI ID / QR</label>
            <input id="gwUpiId" class="form-input" placeholder="yourname@okicici" style="margin-bottom:8px;"/>
            <div style="font-size:.75rem;color:#64748b;text-align:center;padding:10px;border:1px dashed #cbd5e1;border-radius:8px;">Scan QR in any UPI App (GPay / PhonePe / Paytm)</div>
          </div>
          <div id="gwPane-card" style="display:none;">
            <input class="form-input" placeholder="Card Number (•••• •••• •••• 4242)" style="margin-bottom:8px;"/>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <input class="form-input" placeholder="MM/YY"/>
              <input class="form-input" placeholder="CVV"/>
            </div>
          </div>
          <div id="gwPane-nb" style="display:none;">
            <select class="form-select"><option>State Bank of India</option><option>HDFC Bank</option><option>ICICI Bank</option><option>Axis Bank</option><option>Kotak Mahindra Bank</option></select>
          </div>
          <button onclick="CustomerApp.confirmGatewayPayment()" style="width:100%;margin-top:16px;background:#14532D;color:#fff;border:none;border-radius:10px;padding:12px;font-weight:700;font-size:.95rem;cursor:pointer;">Pay ₹${amt}</button>
          <div style="text-align:center;font-size:.72rem;color:#64748b;margin-top:8px;">Demo/Test Mode — Ready for Razorpay/Cashfree API keys</div>
        </div>
      </div>
    `;
    modal.style.display = 'flex';
  }

  function selectGatewayTab(tab, btn) {
    ['upi', 'card', 'nb'].forEach(t => {
      const pane = document.getElementById('gwPane-' + t);
      if (pane) pane.style.display = t === tab ? 'block' : 'none';
    });
    document.querySelectorAll('.gw-tab').forEach(b => {
      b.className = b === btn ? 'gw-tab btn-primary-sm' : 'gw-tab btn-outline-sm';
    });
  }

  async function confirmGatewayPayment() {
    if (!_pendingGatewayOrder) return;
    const modal = document.getElementById('evahanPayGatewayModal');
    if (modal) modal.style.display = 'none';
    const txnId = 'TXN-' + Date.now().toString().slice(-8);
    await finalizeSpareOrder({ ..._pendingGatewayOrder, paymentMethod: 'Online', paymentStatus: 'Paid', transactionId: txnId });
    _pendingGatewayOrder = null;
  }

  async function finalizeSpareOrder(orderPayload) {
    const { cartItems, total, codCharge, paymentMethod, paymentStatus, transactionId, itemSummary, totalQty, first, customerId, customerName, customerPhone, customerEmail, shippingAddress, pincode } = orderPayload;
    const amountPaid = paymentStatus === 'Paid' ? total : 0;
    const ord = {
      id: 'SO-' + Math.floor(10000 + Math.random() * 89999),
      items: cartItems,
      total,
      amountPaid,
      customerId: customerId || '',
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      pincode,
      paymentMethod,
      paymentStatus,
      transactionId: transactionId || '',
      status: 'Order Placed (Pending Vendor)',
      date: new Date().toISOString().slice(0, 10)
    };
    state.spareOrders.unshift(ord);
    state.cart = [];
    saveState();
    if (window.EVahanAPI && cartItems.length) {
      await window.EVahanAPI.request('/marketplace/orders', {
        method: 'POST',
        body: JSON.stringify({
          orderType: 'Spare Part',
          customerId: customerId || '',
          customerName,
          customerPhone,
          customerEmail,
          shippingAddress,
          pincode,
          itemName: itemSummary,
          sku: first?.sku || '',
          quantity: totalQty,
          grossAmount: total,
          finalAmount: total,
          amountPaid,
          codCharge: codCharge || 0,
          paymentMethod,
          paymentStatus,
          transactionId: transactionId || '',
          city: state.location.city,
          pin: pincode || state.location.pin,
          vendorId: first?.vendorId || '',
          vendorName: first?.vendor || ''
        })
      }).catch(() => {});
    }
    const body = document.getElementById('custFullViewBody');
    if (body) {
      body.innerHTML = `<div style="text-align:center;padding:28px;"><div style="font-size:3rem;">✅</div><h3>Order Confirmed — #${ord.id}</h3><p style="color:var(--muted);margin:8px 0 6px;">Total: ₹${ord.total.toLocaleString('en-IN')} • Payment: <strong>${paymentMethod} (${paymentStatus})</strong></p>${transactionId ? `<p style="font-size:.82rem;color:#14532D;font-weight:600;margin-bottom:14px;">Transaction ID: ${transactionId}</p>` : ''}<button class="btn-primary-sm" onclick="CustomerApp.openDashboard('spareOrders')">View in Dashboard</button></div>`;
    }
  }

  async function checkoutCart() {
    const cartItems = [...state.cart];
    if (!cartItems.length) return;
    const customerName = (document.getElementById('cartCustName')?.value || state.user?.name || '').trim();
    const customerPhone = (document.getElementById('cartCustPhone')?.value || state.user?.phone || '').trim();
    const customerEmail = (document.getElementById('cartCustEmail')?.value || state.user?.email || '').trim();
    const shippingAddress = (document.getElementById('cartCustAddress')?.value || state.user?.address || '').trim();
    const pincode = (document.getElementById('cartCustPin')?.value || state.location?.pin || '').trim();
    if (!customerName || !customerPhone || !shippingAddress) {
      showToast('Please enter Full Name, Mobile Number, and Delivery Address', 'error');
      return;
    }
    const customerId = state.user?.id || state.user?._id || '';
    const items = cartItems.map(ci => {
      const p = SPARE_PARTS.find(x => x.id === ci.id);
      return p ? { ...p, qty: ci.qty } : null;
    }).filter(Boolean);
    const sub = items.reduce((a, i) => a + i.price * i.qty, 0);
    const deliveryCharge = sub > 1000 ? 0 : 99;
    const selectedMethod = document.querySelector('input[name="cartPayMethod"]:checked')?.value || 'Online';
    const codCharge = selectedMethod === 'COD' ? items.reduce((a, i) => a + (Number(i.codCharge) || 0), 0) : 0;
    const total = sub + deliveryCharge + codCharge;
    const first = items[0];
    const itemSummary = items.map(i => `${i.name} (×${i.qty})`).join(', ');
    const totalQty = items.reduce((a, i) => a + (i.qty || 1), 0);
    const payload = { cartItems, total, codCharge, itemSummary, totalQty, first, customerId, customerName, customerPhone, customerEmail, shippingAddress, pincode };
    if (selectedMethod === 'Online') {
      openPaymentGateway(payload);
      return;
    }
    await finalizeSpareOrder({ ...payload, paymentMethod: 'COD', paymentStatus: 'COD Pending' });
  }

  // ── 7. 6-STEP DOORSTEP SERVICE BOOKING + TRACKING ──
  function openServiceBookingPage(mode = 'Home Service') {
    const today = new Date().toISOString().slice(0, 10);
    const html = `
      <form onsubmit="CustomerApp.submitDoorstepService(event)">
        <div class="form-row cols-3">
          <div class="form-group"><label class="form-label">1. PIN Code *</label><input id="sbPin" class="form-input" value="${state.location.pin}" required/></div>
          <div class="form-group"><label class="form-label">City</label><input id="sbCity" class="form-input" value="${state.location.city}" required/></div>
          <div class="form-group"><label class="form-label">Service Mode</label><select id="sbMode" class="form-select"><option ${mode === 'Home Service' ? 'selected' : ''}>Home Service</option><option ${mode === 'Workshop Service' ? 'selected' : ''}>Workshop Service</option></select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">2. Vehicle Type & Model *</label><select id="sbVeh" class="form-select">${VEHICLES.map(v => `<option value="${v.category.includes('Scooter') ? 'Electric Scooter' : 'Electric Auto'}|${v.brand}|${v.name}">${v.brand} ${v.name}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">3. Service Type *</label><select id="sbType" class="form-select">${SERVICE_TYPES.map(s => `<option value="${s.name}">${s.name} (Indicative ₹${s.price})</option>`).join('')}</select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">4. Preferred Date *</label><input id="sbDate" type="date" min="${today}" value="${today}" class="form-input" required/></div>
          <div class="form-group"><label class="form-label">Time Slot *</label><select id="sbSlot" class="form-select"><option>10:00 AM - 11:30 AM</option><option>12:00 PM - 01:30 PM</option><option>02:30 PM - 04:00 PM</option><option>04:30 PM - 06:00 PM</option></select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Customer Name *</label><input id="sbName" class="form-input" required placeholder="Full name"/></div>
          <div class="form-group"><label class="form-label">Mobile Number *</label><input id="sbPhone" class="form-input" required placeholder="+91 98..."/></div>
        </div>
        <div class="form-group" style="margin-bottom:10px;"><label class="form-label">Complete Address *</label><input id="sbAddr" class="form-input" required placeholder="House/Flat, Street, Landmark"/></div>
        <div class="form-group" style="margin-bottom:14px;"><label class="form-label">Problem Description & Notes</label><textarea id="sbProblem" class="form-textarea" placeholder="Describe issue (additional paid repairs require your approval after inspection)..."></textarea></div>
        <button type="submit" class="btn-primary-sm" style="padding:12px 24px;">Confirm Service Request</button>
      </form>
    `;
    openFullView('Doorstep & Workshop EV Servicing', 'Book a Service', html, '840px');
  }

  function submitDoorstepService(e) {
    e.preventDefault();
    const pin = document.getElementById('sbPin').value.trim();
    const [vType, brand, model] = document.getElementById('sbVeh').value.split('|');
    const svc = document.getElementById('sbType').value;
    const id = 'BK-2026-' + Math.floor(900 + Math.random() * 99);
    const bk = {
      id,
      customerName: document.getElementById('sbName').value.trim(),
      phone: document.getElementById('sbPhone').value.trim(),
      address: document.getElementById('sbAddr').value.trim(),
      pin, vehicleType: vType, brand, model, regNo: '',
      serviceName: svc, serviceCategory: svc,
      problem: document.getElementById('sbProblem').value.trim() || 'Requested via Customer Panel',
      preferredDate: document.getElementById('sbDate').value,
      timeSlot: document.getElementById('sbSlot').value,
      serviceType: document.getElementById('sbMode').value,
      distanceKm: 3.5, bookingDate: new Date().toISOString().slice(0, 10),
      paymentStatus: 'Pending', status: 'New Request',
      technicianId: '', workNotes: '', completionPhotos: [], estimate: null,
      history: [{ ts: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: 'Customer Panel', action: 'Service request submitted' }]
    };
    let list = [];
    try { list = JSON.parse(localStorage.getItem(SHARED_BOOKINGS_KEY) || '[]'); } catch (err) {}
    list.unshift(bk);
    localStorage.setItem(SHARED_BOOKINGS_KEY, JSON.stringify(list));
    if (window.EVahanAPI) window.EVahanAPI.createServiceBooking(bk).catch(() => {});
    document.getElementById('custFullViewBody').innerHTML = `<div style="text-align:center;padding:28px;"><div style="font-size:3rem;">🛠️✅</div><h3>Service Request #${id} Created!</h3><p style="color:var(--muted);margin:8px 0 16px;">Status: <strong>Requested / Awaiting Partner Assignment</strong></p><button class="btn-primary-sm" onclick="CustomerApp.openDashboard('services')">Track Service Status</button></div>`;
  }

  // ── 8. COMPARISON, LOCATION, AUTH & 14-TAB CUSTOMER DASHBOARD ──
  function renderCompareTray() {
    const list = state.compare.map(id => VEHICLES.find(v => v.id === id)).filter(Boolean);
    const hdrCompareBtn = document.querySelector('button[onclick*="openComparePage"]');
    if (hdrCompareBtn) hdrCompareBtn.textContent = list.length ? `Compare Selected EVs (${list.length})` : 'Compare Selected EVs';
    let tray = document.getElementById('evCompareTray');
    if (!list.length) {
      if (tray) tray.remove();
      return;
    }
    if (!tray) {
      tray = document.createElement('div');
      tray.id = 'evCompareTray';
      tray.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:900;background:#14532D;color:white;padding:12px 18px;border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,0.28);display:flex;align-items:center;gap:12px;flex-wrap:wrap;max-width:94vw;width:max-content;';
      document.body.appendChild(tray);
    }
    const chips = list.map(v => `<span style="background:rgba(255,255,255,0.14);padding:5px 10px;border-radius:50px;font-size:.78rem;font-weight:600;display:inline-flex;align-items:center;gap:6px;">${v.name} <button onclick="CustomerApp.toggleCompare('${v.id}')" style="background:none;border:none;color:#fca5a5;cursor:pointer;font-weight:800;">✕</button></span>`).join('');
    tray.innerHTML = `
      <span style="font-size:.8rem;font-weight:700;color:#B7F34A;">Compare (${list.length}/4):</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">${chips}</div>
      <div style="display:flex;gap:8px;margin-left:auto;">
        <button onclick="CustomerApp.openComparePage()" style="padding:8px 16px;border-radius:9px;border:none;background:#B7F34A;color:#14532D;font-size:.82rem;font-weight:800;cursor:pointer;">Show Comparison (${list.length})</button>
        <button onclick="CustomerApp.clearCompare()" style="padding:8px 12px;border-radius:9px;border:1px solid rgba(255,255,255,0.3);background:transparent;color:white;font-size:.78rem;font-weight:600;cursor:pointer;">Clear</button>
      </div>
    `;
  }

  function clearCompare() {
    state.compare = [];
    saveState();
    renderFeaturedVehicles();
  }

  function toggleCompare(id) {
    if (state.compare.includes(id)) state.compare = state.compare.filter(x => x !== id);
    else if (state.compare.length < 4) state.compare.push(id);
    else { showToast('You can compare up to 4 EVs at once'); return; }
    saveState();
    renderFeaturedVehicles();
  }

  function openComparePage() {
    const list = state.compare.map(id => VEHICLES.find(v => v.id === id)).filter(Boolean);
    const rows = [
      ['Brand', v => v.brand],
      ['Category', v => v.category],
      ['Ex-Showroom Price', v => '₹' + v.exShowroom.toLocaleString('en-IN')],
      ['On-Road Estimate', v => '₹' + (v.onRoadEst || v.exShowroom).toLocaleString('en-IN')],
      ['Range', v => `${v.rangeKm} km (${v.rangeNote})`],
      ['Battery Capacity', v => `${v.batteryKwh} kWh`],
      ['Charging Time & Type', v => `${v.chargingHrs} • ${v.chargingType || '-'}`],
      ['Top Speed', v => `${v.topSpeed} km/h`],
      ['Motor Power', v => v.motorPower],
      ['Capacity', v => v.capacity],
      ['Warranty', v => v.warranty],
      ['Available Variants', v => (v.variants || []).map(x => `${x.name} (₹${Number(x.price||0).toLocaleString('en-IN')})`).join(', ') || 'Standard'],
      ['Colors', v => (v.colors || []).join(', ') || 'Standard'],
      ['Availability', v => v.availability],
      ['Actions', v => `<div style="display:flex;gap:6px;flex-wrap:wrap;"><button class="btn-primary-sm" style="padding:6px 10px;font-size:.74rem;" onclick="CustomerApp.openVehicleDetail('${v.id}')">Details</button><button class="btn-soft-sm" onclick="CustomerApp.openQuotationPage('${v.id}')">Quotation</button><button class="btn-soft-sm" onclick="CustomerApp.openTestDrivePage('${v.id}')">Test Drive</button></div>`]
    ];
    const html = list.length ? `
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:.85rem;">
          <thead><tr style="background:var(--bg);text-align:left;"><th style="padding:10px;border-bottom:1px solid var(--border);">Specification</th>${list.map(v => `<th style="padding:10px;border-bottom:1px solid var(--border);">${v.name} <button onclick="CustomerApp.toggleCompare('${v.id}');CustomerApp.openComparePage()" style="border:none;background:none;color:#dc2626;cursor:pointer;">✕</button></th>`).join('')}</tr></thead>
          <tbody>${rows.map(([lbl, fn]) => `<tr><td style="padding:10px;border-bottom:1px solid var(--border);font-weight:700;">${lbl}</td>${list.map(v => `<td style="padding:10px;border-bottom:1px solid var(--border);">${fn(v) || 'Not provided'}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
    ` : '<p>Select up to 4 EVs using "+ Compare" to compare them side by side.</p>';
    openFullView('Compare Electric Vehicles (Up to 4)', 'Compare EVs', html, '1120px');
  }

  function toggleWishlist(id) {
    if (state.wishlist.includes(id)) state.wishlist = state.wishlist.filter(x => x !== id);
    else state.wishlist.push(id);
    saveState();
    renderFeaturedVehicles();
  }

  function openLocationPage(savedMsg = '') {
    const pin = state.location.pin;
    const s = COVERED_PINS[pin];
    const validPin = /^[1-9][0-9]{5}$/.test(pin);
    const html = `
      ${savedMsg ? `<div style="background:#f0fdf4;border:1px solid #bbf7d0;color:var(--primary);padding:10px 14px;border-radius:10px;font-size:.83rem;font-weight:600;margin-bottom:14px;">${savedMsg}</div>` : ''}
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">PIN Code (Any 6-digit Indian PIN, e.g. 462001 for Bhopal)</label>
          <input id="locPinIn" maxlength="6" class="form-input" value="${pin}" oninput="CustomerApp.lookupPinCity(this.value)"/>
          <span id="locPinStatus" style="font-size:.73rem;color:var(--muted);">Enter 6-digit PIN to auto-detect City</span>
        </div>
        <div class="form-group">
          <label class="form-label">City (Enter city to auto-fill PIN)</label>
          <input id="locCityIn" class="form-input" value="${state.location.city}" placeholder="e.g. Bhopal, Pune, Indore, Delhi" oninput="CustomerApp.lookupCityPin(this.value)"/>
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn-primary-sm" onclick="CustomerApp.saveLocation()">Check & Save Location</button>
        <button class="btn-outline-sm" onclick="CustomerApp.closeFullView()">Done</button>
      </div>
      <div style="margin-top:16px;padding:16px;background:var(--bg);border-radius:12px;border:1px solid var(--border);font-size:.84rem;line-height:1.7;">
        <strong>Serviceability for ${state.location.city} (PIN ${pin}):</strong><br/>
        • <strong>Vehicle Delivery:</strong> ${s?.delivery ? '✅ Available (Local Dealership Network)' : validPin ? '🟡 Available via Regional Partner (Confirm ETA)' : '❌ Invalid PIN'}<br/>
        • <strong>Test Drive:</strong> ${s?.testDrive ? '✅ Home & Showroom Test Drive Available' : '🟡 Hub / Dealership Visit Only'}<br/>
        • <strong>Spare Parts Shipping:</strong> ${validPin ? '✅ Available (Pan-India Courier)' : '❌ Invalid PIN'}<br/>
        • <strong>Doorstep EV Servicing:</strong> ${s?.doorstep ? '✅ Available (Active Service Partner)' : '⚠️ Not yet in doorstep zone — Service Centre / Notify Me available'}
      </div>
    `;
    openFullView('Select City & Check PIN Serviceability', 'Location', html, '700px');
  }

  async function lookupPinCity(val) {
    const pin = String(val || '').replace(/\D/g, '').slice(0, 6);
    const pinEl = document.getElementById('locPinIn');
    if (pinEl) pinEl.value = pin;
    const st = document.getElementById('locPinStatus');
    if (pin.length < 6) {
      if (st) st.textContent = 'Enter 6-digit Indian PIN code';
      return;
    }
    if (st) st.innerHTML = '<span style="color:#0284c7;">Detecting city from PIN...</span>';
    if (COVERED_PINS[pin]) {
      document.getElementById('locCityIn').value = COVERED_PINS[pin].city;
      if (st) st.innerHTML = `<span style="color:var(--secondary);font-weight:600;">✓ ${COVERED_PINS[pin].city}</span>`;
      return;
    }
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
      const data = await res.json();
      if (Array.isArray(data) && data[0]?.Status === 'Success' && data[0]?.PostOffice?.length) {
        const po = data[0].PostOffice[0];
        const city = po.District || po.Block || po.Name;
        document.getElementById('locCityIn').value = city;
        if (st) st.innerHTML = `<span style="color:var(--secondary);font-weight:600;">✓ ${city}, ${po.State}</span>`;
        return;
      }
    } catch (e) {}
    if (st) st.textContent = 'Enter your city name manually';
  }

  const CITY_TO_PIN = {
    bhopal: '462001', pune: '411001', mumbai: '400001', delhi: '110001', 'new delhi': '110001',
    bengaluru: '560001', bangalore: '560001', indore: '452001', jaipur: '302001', lucknow: '226001',
    ahmedabad: '380001', surat: '395001', hyderabad: '500001', chennai: '600001', kolkata: '700001',
    nagpur: '440001', patna: '800001', jabalpur: '482001', gwalior: '474001', ujjain: '456001',
    raipur: '492001', chandigarh: '160001', noida: '201301', gurgaon: '122001', gurugram: '122001',
    kanpur: '208001', varanasi: '221001', agra: '282001', nashik: '422001', vadodara: '390001'
  };
  let cityTimer = null;

  function lookupCityPin(val) {
    const city = String(val || '').trim().toLowerCase();
    const st = document.getElementById('locPinStatus');
    const pinEl = document.getElementById('locPinIn');
    if (!city || city.length < 3 || !pinEl) return;

    if (CITY_TO_PIN[city]) {
      pinEl.value = CITY_TO_PIN[city];
      if (st) st.innerHTML = `<span style="color:var(--secondary);font-weight:600;">✓ Auto-filled PIN ${CITY_TO_PIN[city]} for ${val.trim()}</span>`;
      return;
    }

    clearTimeout(cityTimer);
    cityTimer = setTimeout(async () => {
      if (st) st.innerHTML = '<span style="color:#0284c7;">Searching PIN for city...</span>';
      try {
        const res = await fetch(`https://api.postalpincode.in/postoffice/${encodeURIComponent(city)}`);
        const data = await res.json();
        if (Array.isArray(data) && data[0]?.Status === 'Success' && data[0]?.PostOffice?.length) {
          const po = data[0].PostOffice[0];
          pinEl.value = po.Pincode;
          if (st) st.innerHTML = `<span style="color:var(--secondary);font-weight:600;">✓ Auto-filled PIN ${po.Pincode} (${po.District}, ${po.State})</span>`;
          return;
        }
      } catch (e) {}
      if (st) st.textContent = 'Enter 6-digit PIN if city PIN not found';
    }, 350);
  }

  async function saveLocation() {
    const pin = (document.getElementById('locPinIn')?.value || '').replace(/\D/g, '').slice(0, 6);
    if (!/^[1-9][0-9]{5}$/.test(pin)) {
      alert('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    await lookupPinCity(pin);
    const city = (document.getElementById('locCityIn')?.value || '').trim() || 'India';
    state.location = { city, pin };
    saveState();
    openLocationPage(`✅ Location updated to ${city} (PIN ${pin})`);
  }

  function openAuthPage(notice = '', mode = 'login') {
    if (isValidCustomerSession(state.user)) { openDashboard('overview'); return; }
    state.user = null;
    saveState();
    const isSignup = mode === 'signup';
    const html = `
      ${notice ? `<div style="background:#fef9c3;border:1px solid #fde047;color:#854d0e;padding:9px 12px;border-radius:9px;font-size:.8rem;font-weight:600;margin-bottom:12px;">${notice}</div>` : ''}
      ${isSignup ? `
        <form onsubmit="CustomerApp.handleSignup(event)">
          <div class="form-group" style="margin-bottom:10px;"><label class="form-label">Full Name *</label><input id="suName" class="form-input" required placeholder="Enter full name"/></div>
          <div class="form-group" style="margin-bottom:10px;"><label class="form-label">Mobile Number *</label><input id="suPhone" type="tel" class="form-input" required placeholder="10-digit mobile number"/></div>
          <div class="form-group" style="margin-bottom:10px;"><label class="form-label">Email Address *</label><input id="suEmail" type="email" class="form-input" required placeholder="Enter email"/></div>
          <div class="form-group" style="margin-bottom:10px;"><label class="form-label">Password *</label><input id="suPass" type="password" class="form-input" required placeholder="Create password"/></div>
          <label style="display:flex;gap:8px;font-size:.77rem;margin-bottom:12px;"><input type="checkbox" required checked/> I agree to transactional order &amp; booking updates.</label>
          <div id="suAuthErr" style="color:#dc2626;font-size:.8rem;font-weight:600;margin-bottom:10px;display:none;"></div>
          <button type="submit" class="btn-primary-sm" style="width:100%;justify-content:center;padding:11px;">Create Account</button>
        </form>
        <div style="text-align:center;margin-top:14px;font-size:.82rem;color:var(--muted);">
          Already have an account? <button type="button" style="background:none;border:none;color:var(--primary);font-weight:700;cursor:pointer;text-decoration:underline;" onclick="CustomerApp.openAuthPage('','login')">Sign In</button>
        </div>
      ` : `
        <form onsubmit="CustomerApp.handleAuth(event)">
          <div class="form-group" style="margin-bottom:10px;"><label class="form-label">Email or Mobile *</label><input id="caId" class="form-input" required placeholder="Enter email or mobile"/></div>
          <div class="form-group" style="margin-bottom:14px;"><label class="form-label">Password *</label><input id="caPass" type="password" class="form-input" required placeholder="Enter password"/></div>
          <div id="caAuthErr" style="color:#dc2626;font-size:.8rem;font-weight:600;margin-bottom:10px;display:none;"></div>
          <button type="submit" class="btn-primary-sm" style="width:100%;justify-content:center;padding:11px;">Sign In</button>
        </form>
        <div style="text-align:center;margin-top:14px;font-size:.82rem;color:var(--muted);">
          New to E-VAHAN? <button type="button" style="background:none;border:none;color:var(--primary);font-weight:700;cursor:pointer;text-decoration:underline;" onclick="CustomerApp.openAuthPage('','signup')">Create Account</button>
        </div>
      `}
    `;
    openFullView(isSignup ? 'Create Customer Account' : 'Customer Sign In', 'Account', html, '440px');
  }

  async function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('suName').value.trim();
    const phone = document.getElementById('suPhone').value.trim();
    const email = document.getElementById('suEmail').value.trim();
    const password = document.getElementById('suPass').value;
    const errEl = document.getElementById('suAuthErr');
    if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
    if (!window.EVahanAPI) {
      if (errEl) { errEl.textContent = 'Registration service unavailable. Please try again.'; errEl.style.display = 'block'; }
      return;
    }
    try {
      const res = await window.EVahanAPI.register({ name, phone, email, password, role: 'customer' });
      if (res && res.token) {
        window.EVahanAPI.token = res.token;
        localStorage.setItem('evahan_customer_jwt', res.token);
        localStorage.setItem('evahan_jwt', res.token);
      } else {
        const lg = await window.EVahanAPI.login(email || phone, password);
        if (lg && lg.token) localStorage.setItem('evahan_customer_jwt', lg.token);
      }
      state.user = (res && res.user) ? res.user : { name, email, phone };
    } catch (err) {
      if (errEl) { errEl.textContent = err.message || 'Registration failed.'; errEl.style.display = 'block'; }
      return;
    }
    const targetTab = state.pendingDashboardTab || 'overview';
    delete state.pendingDashboardTab;
    saveState();
    openDashboard(targetTab);
  }

  async function handleAuth(e) {
    e.preventDefault();
    const id = document.getElementById('caId').value.trim();
    const password = document.getElementById('caPass').value;
    const errEl = document.getElementById('caAuthErr');
    if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
    if (!window.EVahanAPI) {
      if (errEl) { errEl.textContent = 'Authentication service unavailable. Please try again.'; errEl.style.display = 'block'; }
      return;
    }
    try {
      const res = await window.EVahanAPI.login(id, password);
      if (!res || !res.token || !res.user) {
        throw new Error('Account not registered or invalid credentials.');
      }
      localStorage.setItem('evahan_customer_jwt', res.token);
      state.user = res.user;
    } catch (err) {
      state.user = null;
      saveState();
      if (errEl) { errEl.textContent = err.message || 'Invalid credentials or account not registered. Please Create Account first.'; errEl.style.display = 'block'; }
      return;
    }
    const targetTab = state.pendingDashboardTab || 'overview';
    delete state.pendingDashboardTab;
    saveState();
    openDashboard(targetTab);
  }

  async function openDashboard(tab = 'overview') {
    if (!isValidCustomerSession(state.user)) {
      state.user = null;
      saveState();
      state.pendingDashboardTab = tab;
      openAuthPage('Please register or sign in to access your Customer Dashboard.');
      return;
    }
    if (window.EVahanAPI) {
      const custToken = localStorage.getItem('evahan_customer_jwt') || localStorage.getItem('evahan_jwt');
      if (custToken) window.EVahanAPI.token = custToken;
      try {
        const my = await window.EVahanAPI.request('/marketplace/my-data');
        if (Array.isArray(my?.requests)) {
          my.requests.filter(r => r.type === 'Vehicle Quotation Request').forEach(r => {
            const match = state.quotations.find(q => (q.requestId && q.requestId === r.requestId) || (q.vehicle === (r.model || '') && q.date === (r.createdAt || '').slice(0, 10)));
            if (match) {
              match.requestId = r.requestId;
              match.status = r.status || match.status;
              match.assignedVendor = r.assignedToName || match.assignedVendor || 'Awaiting Admin Assignment';
              match.vendorQuote = r.internalNotes || match.vendorQuote || '';
              match.history = r.history || match.history || [];
            } else {
              state.quotations.unshift({
                id: r.requestId,
                requestId: r.requestId,
                customerName: r.customerName,
                phone: r.customerPhone || '',
                email: r.customerEmail || '',
                city: r.city || '',
                pin: r.pin || '',
                brand: r.brand || '',
                vehicle: r.model || r.brand || 'EV Quotation',
                qty: 1,
                indicativeTotal: 0,
                assignedVendor: r.assignedToName || 'Awaiting Admin Assignment',
                vendorQuote: r.internalNotes || '',
                status: r.status || 'New',
                history: r.history || [],
                date: (r.createdAt || '').slice(0, 10)
              });
            }
          });
          saveState();
        }
      } catch (e) {}
    }
    let svcList = [];
    try { svcList = JSON.parse(localStorage.getItem(SHARED_BOOKINGS_KEY) || '[]'); } catch (e) {}
    const tabs = [
      ['overview', 'Overview', 'fa-th-large'],
      ['profile', 'My Profile', 'fa-user'],
      ['addresses', 'My Addresses', 'fa-map-marker-alt'],
      ['orders', 'Vehicle Orders', 'fa-motorcycle'],
      ['testdrives', 'Test Drives', 'fa-calendar-check'],
      ['quotations', 'Quotations', 'fa-file-invoice'],
      ['spareOrders', 'Spare Orders', 'fa-cogs'],
      ['services', 'Service Bookings', 'fa-tools'],
      ['finance', 'My Vehicle Loans', 'fa-university'],
      ['wishlist', 'Wishlist', 'fa-heart'],
      ['notifications', 'Notifications', 'fa-bell'],
      ['tickets', 'Support Tickets', 'fa-headset']
    ];
    let content = '';
    if (tab === 'overview') {
      const kpis = [
        ['orders', state.vehicleOrders.length, 'Vehicle Orders', 'fa-motorcycle'],
        ['testdrives', state.testDrives.length, 'Test Drives', 'fa-calendar-check'],
        ['quotations', state.quotations.length, 'Quotations', 'fa-file-invoice'],
        ['spareOrders', state.spareOrders.length, 'Spare Orders', 'fa-cogs'],
        ['services', svcList.length, 'Service Bookings', 'fa-tools'],
        ['wishlist', state.wishlist.length, 'Wishlist EVs', 'fa-heart']
      ];
      content = `<h3 style="margin-bottom:14px;color:#064E3B;">Welcome, ${state.user?.name || 'Customer'}</h3>
      <div class="cd-overview-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px;">
        ${kpis.map(([k, cnt, lbl, ic]) => `<div class="dash-kpi" style="cursor:pointer;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:14px;padding:14px;box-shadow:0 2px 6px rgba(0,0,0,0.03);display:flex;flex-direction:column;align-items:flex-start;gap:4px;" onclick="CustomerApp.openDashboard('${k}')"><i class="fas ${ic}" style="color:#10B981;font-size:1rem;"></i><strong style="color:#064E3B;font-size:1.35rem;line-height:1.1;">${cnt}</strong><span style="font-size:.78rem;color:#4B5563;">${lbl}</span></div>`).join('')}
      </div>`;
    } else if (tab === 'profile') {
      content = `<h3 style="margin-bottom:12px;color:var(--primary);">My Profile</h3>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Name</label><input id="dpName" class="form-input" value="${state.user?.name || 'Guest Customer'}"/></div>
          <div class="form-group"><label class="form-label">Email / Mobile</label><input id="dpEmail" class="form-input" value="${state.user?.email || ''}" placeholder="email or mobile"/></div>
        </div>
        <button class="btn-primary-sm" onclick="state.user={...(state.user||{}),name:document.getElementById('dpName').value,email:document.getElementById('dpEmail').value};localStorage.setItem('${CUST_STATE_KEY}',JSON.stringify(state));CustomerApp.openDashboard('profile')">Save Profile</button>`;
    } else if (tab === 'addresses') {
      content = `<h3 style="margin-bottom:12px;color:var(--primary);">My Addresses</h3>` +
        (state.addresses.map((a, idx) => `<div class="dash-row" style="background:white;border-radius:10px;margin-bottom:8px;"><div><strong>${a.label} — ${a.name}</strong><div style="font-size:.76rem;color:var(--muted);">${a.line}, ${a.city} - ${a.pin}</div></div><div style="display:flex;align-items:center;gap:10px;"><span>${a.phone}</span><button class="btn-outline-sm" onclick="CustomerApp.deleteAddress(${idx})">Remove</button></div></div>`).join('') || '<div style="margin-bottom:14px;color:var(--muted);font-size:.86rem;">No saved addresses yet. Add your delivery address below.</div>') +
        `<form onsubmit="CustomerApp.addAddress(event)" style="margin-top:14px;background:white;padding:14px;border-radius:10px;border:1px solid var(--border);">
          <div style="font-weight:700;font-size:.86rem;margin-bottom:10px;color:var(--primary);">Add New Address</div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">Label *</label><input id="adLabel" class="form-input" value="Home" required/></div>
            <div class="form-group"><label class="form-label">Full Name *</label><input id="adName" class="form-input" value="${state.user?.name || ''}" required/></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">Phone *</label><input id="adPhone" class="form-input" value="${state.user?.phone || ''}" required/></div>
            <div class="form-group"><label class="form-label">PIN Code *</label><input id="adPin" class="form-input" maxlength="6" required/></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">City *</label><input id="adCity" class="form-input" required/></div>
            <div class="form-group"><label class="form-label">Street / House / Area *</label><input id="adLine" class="form-input" required/></div>
          </div>
          <button type="submit" class="btn-primary-sm">Save Address</button>
        </form>`;
    } else if (tab === 'orders') {
      content = `<h3 style="margin-bottom:12px;color:var(--primary);">Vehicle Orders</h3>` + (state.vehicleOrders.map((o, idx) => `<div class="dash-row" style="background:white;border-radius:10px;margin-bottom:8px;cursor:pointer;" onclick="CustomerApp.openDashRecordDetail('orders',${idx})"><div><strong>${o.id} — ${o.vehicleName}</strong><div style="font-size:.76rem;color:var(--muted);">${o.variant || ''} • ${o.city || ''} ${o.pin || ''}</div></div><div style="display:flex;align-items:center;gap:8px;"><span>${o.status} • ${o.paymentStatus}</span><span class="badge-green">View</span></div></div>`).join('') || 'No vehicle orders yet.');
    } else if (tab === 'testdrives') {
      content = `<h3 style="margin-bottom:12px;color:var(--primary);">Test Drives</h3>` + (state.testDrives.map((t, idx) => `<div class="dash-row" style="background:white;border-radius:10px;margin-bottom:8px;cursor:pointer;" onclick="CustomerApp.openDashRecordDetail('testdrives',${idx})"><div><strong>${t.id} — ${t.vehicle}</strong><div style="font-size:.76rem;color:var(--muted);">${t.date} • ${t.slot} • ${t.city || ''} ${t.pin || ''}</div></div><div style="display:flex;align-items:center;gap:8px;"><span>${t.status}</span><span class="badge-green">View</span></div></div>`).join('') || 'No test drive bookings yet.');
    } else if (tab === 'quotations') {
      content = `<h3 style="margin-bottom:12px;color:var(--primary);">Quotations</h3>` + (state.quotations.map((q, idx) => `<div class="dash-row" style="background:white;border-radius:10px;margin-bottom:8px;cursor:pointer;" onclick="CustomerApp.openDashRecordDetail('quotations',${idx})"><div><strong>${q.id} — ${q.vehicle} (×${q.qty})</strong><div style="font-size:.76rem;color:var(--muted);">${q.type || 'Individual'} • ${q.city || ''} ${q.pin || ''}</div></div><div style="display:flex;align-items:center;gap:8px;"><span>${q.status}</span><span class="badge-green">View</span></div></div>`).join('') || 'No quotation requests yet.');
    } else if (tab === 'spareOrders') {
      content = `<h3 style="margin-bottom:12px;color:var(--primary);">Spare Orders</h3>` + (state.spareOrders.map((s, idx) => `<div class="dash-row" style="background:white;border-radius:10px;margin-bottom:8px;cursor:pointer;" onclick="CustomerApp.openDashRecordDetail('spareOrders',${idx})"><div><strong>${s.id}</strong><div style="font-size:.76rem;color:var(--muted);">${(s.items || []).length} item(s) • ₹${s.total.toLocaleString('en-IN')}</div></div><div style="display:flex;align-items:center;gap:8px;"><span>${s.status}</span><span class="badge-green">View</span></div></div>`).join('') || 'No spare parts orders yet.');
    } else if (tab === 'services') {
      content = `<h3 style="margin-bottom:12px;color:var(--primary);">Service Bookings</h3>` + (svcList.map((b, idx) => `<div class="dash-row" style="background:white;border-radius:10px;margin-bottom:8px;cursor:pointer;" onclick="CustomerApp.openDashRecordDetail('services',${idx})"><div><strong>${b.id} — ${b.serviceName}</strong><div style="font-size:.76rem;color:var(--muted);">${b.brand || ''} ${b.model || ''} • ${b.preferredDate || ''}</div></div><div style="display:flex;align-items:center;gap:8px;"><span>${b.status}</span><span class="badge-green">View</span></div></div>`).join('') || 'No service bookings yet.');
    } else if (tab === 'finance') {
      let fApps = [], fOffers = [], fKyc = [], fDocs = [], fDisb = [];
      try { fApps = JSON.parse(localStorage.getItem('evahan_finance_applications') || '[]'); } catch(_){}
      try { fOffers = JSON.parse(localStorage.getItem('evahan_finance_offers') || '[]'); } catch(_){}
      try { fKyc = JSON.parse(localStorage.getItem('evahan_finance_kyc') || '[]'); } catch(_){}
      try { fDocs = JSON.parse(localStorage.getItem('evahan_finance_docs') || '[]'); } catch(_){}
      try { fDisb = JSON.parse(localStorage.getItem('evahan_finance_disbursements') || '[]'); } catch(_){}
      content = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;color:var(--primary);">My Finance &amp; Loan Applications</h3>
          <button class="btn-primary-sm" style="background:#10B981;" onclick="CustomerApp.closeFullView();if(window.EVahanFinance?.open8StepWizard)EVahanFinance.open8StepWizard({});">+ Apply for EV Finance</button>
        </div>
        <div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:12px;padding:12px 14px;margin-bottom:14px;font-size:.8rem;color:#064E3B;">
          <strong>Note:</strong> Final loan terms, APR, and KFS are issued directly by the regulated lender.
        </div>
        <h4 style="margin:0 0 8px;font-size:.92rem;">My Finance Applications (${fApps.length})</h4>
        ${fApps.map(a => {
          const k = fKyc.find(x => x.appId === a.appId);
          const d = fDocs.find(x => x.appId === a.appId);
          const db = fDisb.find(x => x.appId === a.appId);
          return `<div style="background:#fff;border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
              <strong>${a.appId} — ${a.vehicleBrand} ${a.vehicleModel}</strong>
              <span class="badge-green">${a.status}</span>
            </div>
            <div style="font-size:.8rem;color:var(--muted);">Loan: <strong>₹${Number(a.loanAmount||0).toLocaleString('en-IN')}</strong> • Tenure: <strong>${a.tenureMonths}M</strong> • Lender: <strong>${a.assignedPartner||'Pending Assignment'}</strong></div>
            <div style="font-size:.76rem;color:var(--muted);margin-top:6px;">KYC: <strong>${k?`PAN ${k.panStatus} / Bank ${k.bankStatus}`:'Pending'}</strong> • Docs: <strong>${d?`Quote ${d.quote}`:'Submitted'}</strong> • Disbursement: <strong>${db?`${db.status} (₹${Number(db.disbursed||0).toLocaleString('en-IN')})`:'Not Initiated'}</strong></div>
          </div>`;
        }).join('') || '<div style="background:#fff;padding:14px;border-radius:10px;border:1px solid var(--border);margin-bottom:14px;color:var(--muted);font-size:.84rem;">No finance applications yet.</div>'}
        <h4 style="margin:14px 0 8px;font-size:.92rem;">Compare Finance Offers (${fOffers.length})</h4>
        ${fOffers.length ? `<div style="overflow-x:auto;background:#fff;border:1px solid var(--border);border-radius:12px;"><table style="width:100%;border-collapse:collapse;font-size:.8rem;"><thead><tr style="background:var(--bg);text-align:left;"><th style="padding:9px;">Partner</th><th style="padding:9px;">Eligible Amt</th><th style="padding:9px;">Rate / APR</th><th style="padding:9px;">EMI</th><th style="padding:9px;">Fee</th><th style="padding:9px;">KFS</th><th style="padding:9px;">Status</th></tr></thead><tbody>${fOffers.map(o=>`<tr><td style="padding:9px;"><strong>${o.partner}</strong></td><td style="padding:9px;">₹${Number(o.eligibleAmt||0).toLocaleString('en-IN')}</td><td style="padding:9px;">${o.rate}% (${o.apr}% APR)</td><td style="padding:9px;">₹${Number(o.emi||0).toLocaleString('en-IN')}</td><td style="padding:9px;">₹${Number(o.fee||0).toLocaleString('en-IN')}</td><td style="padding:9px;">${o.kfs?'Available':'Pending'}</td><td style="padding:9px;"><span class="badge-green">${o.status}</span></td></tr>`).join('')}</tbody></table></div>` : '<div style="background:#fff;padding:14px;border-radius:10px;border:1px solid var(--border);color:var(--muted);font-size:.84rem;">No lender offers available yet.</div>'}
        <div style="margin-top:14px;"><button class="btn-outline-sm" onclick="CustomerApp.openDashboard('tickets')">Raise Finance Support / Complaint</button></div>
      `;
    } else if (tab === 'wishlist') {
      content = `<h3 style="margin-bottom:12px;color:var(--primary);">Wishlist</h3>` + (state.wishlist.map(id => { const v = VEHICLES.find(x => x.id === id); return v ? `<div class="dash-row" style="background:white;border-radius:10px;margin-bottom:8px;"><strong>${v.name}</strong><button class="btn-outline-sm" onclick="CustomerApp.openVehicleDetail('${v.id}')">View</button></div>` : ''; }).join('') || 'Wishlist is empty.');
    } else if (tab === 'notifications') {
      content = `<h3 style="margin-bottom:12px;color:var(--primary);">Notifications</h3>` + state.notifications.map(n => `<div class="dash-row" style="background:white;border-radius:10px;margin-bottom:8px;"><div><strong>${n.title}</strong><div style="font-size:.76rem;color:var(--muted);">${n.msg}</div></div><span style="font-size:.74rem;color:var(--muted);">${n.time}</span></div>`).join('');
    } else if (tab === 'tickets') {
      content = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h3 style="color:var(--primary);">Support Tickets</h3><button class="btn-primary-sm" onclick="CustomerApp.createTicket()">+ New Support Ticket</button></div>` + (state.tickets.map((t, idx) => `<div class="dash-row" style="background:white;border-radius:10px;margin-bottom:8px;cursor:pointer;" onclick="CustomerApp.openDashRecordDetail('tickets',${idx})"><div><strong>${t.id} — ${t.subject}</strong><div style="font-size:.76rem;color:var(--muted);">${t.category || 'General'}</div></div><div style="display:flex;align-items:center;gap:8px;"><span>${t.status}</span><span class="badge-green">View</span></div></div>`).join('') || 'No support tickets.');
    }

    if (!document.getElementById('cdMobileStyles')) {
      const st = document.createElement('style');
      st.id = 'cdMobileStyles';
      st.textContent = `
        .cd-mob-ham, .cd-drawer-backdrop, .cd-drawer-close { display: none; }
        @media (max-width: 768px) {
          .cd-layout { display: block !important; overflow-x: hidden; }
          .cd-mob-ham { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; color: #064E3B; font-size: 24px; background: transparent; border: none; cursor: pointer; padding: 0; margin-bottom: 8px; }
          .cd-sidebar { display: none !important; }
          .cd-sidebar.open { display: flex !important; flex-direction: column; position: fixed; inset: 0 auto 0 0; width: 280px; z-index: 9999; background: #064E3B; padding: 18px; overflow-y: auto; box-shadow: 8px 0 28px rgba(0,0,0,.25); }
          .cd-drawer-backdrop.open { display: block; position: fixed; inset: 0; background: rgba(15,23,42,.5); z-index: 9998; }
          .cd-drawer-close { display: inline-flex; align-items: center; justify-content: center; background: rgba(255,255,255,.15); color: #fff; border: none; width: 30px; height: 30px; border-radius: 50%; cursor: pointer; font-weight: 800; }
          .cd-overview-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `;
      document.head.appendChild(st);
    }
    const html = `
      <div class="cd-layout" style="overflow-x:hidden;">
        <div class="cd-drawer-backdrop" onclick="document.querySelector('.cd-sidebar')?.classList.remove('open');this.classList.remove('open');"></div>
        <aside class="cd-sidebar">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <div class="cd-side-title" style="margin:0;">Customer Dashboard</div>
            <button type="button" class="cd-drawer-close" onclick="document.querySelector('.cd-sidebar')?.classList.remove('open');document.querySelector('.cd-drawer-backdrop')?.classList.remove('open');">&times;</button>
          </div>
          ${tabs.map(([k, l, ic]) => `<button class="cd-nav-btn ${tab === k ? 'active' : ''}" onclick="document.querySelector('.cd-sidebar')?.classList.remove('open');document.querySelector('.cd-drawer-backdrop')?.classList.remove('open');CustomerApp.openDashboard('${k}')"><i class="fas ${ic}" style="width:16px;"></i><span>${l}</span></button>`).join('')}
          <button class="cd-nav-btn" style="color:#fca5a5;margin-top:6px;border-top:1px solid rgba(255,255,255,0.12);padding-top:11px;" onclick="CustomerApp.logout()"><i class="fas fa-sign-out-alt" style="width:16px;"></i><span>Logout</span></button>
        </aside>
        <div class="cd-main">${content}</div>
      </div>
    `;
    if (typeof window !== 'undefined' && window.history && window.history.pushState && !arguments[1]) {
      window.history.pushState({ cdTab: tab }, '', '#account-' + tab);
    }
    openFullView('Customer Dashboard', `Account / ${tab}`, html, '1140px');
    const topHeader = document.getElementById('custFullViewCrumb')?.parentElement?.parentElement;
    document.querySelector('#custFullView .cd-mob-ham')?.remove();
    if (topHeader) {
      const ham = document.createElement('button');
      ham.type = 'button';
      ham.className = 'cd-mob-ham';
      ham.setAttribute('aria-label', 'Menu');
      ham.textContent = '\u2630';
      ham.style.marginBottom = '0';
      ham.style.marginRight = '8px';
      ham.addEventListener('click', () => {
        document.querySelector('.cd-sidebar')?.classList.add('open');
        document.querySelector('.cd-drawer-backdrop')?.classList.add('open');
      });
      topHeader.prepend(ham);
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('popstate', function (ev) {
      if (ev.state && ev.state.cdTab) {
        openDashboard(ev.state.cdTab, true);
      } else if (document.getElementById('fullViewOverlay')) {
        closeFullView();
      }
    });
  }

  function openDashRecordDetail(tab, idx) {
    let svcList = [];
    try { svcList = JSON.parse(localStorage.getItem(SHARED_BOOKINGS_KEY) || '[]'); } catch (e) {}
    const map = {
      orders: { title: 'Vehicle Order Details', label: 'Vehicle Orders', list: state.vehicleOrders },
      testdrives: { title: 'Test Drive Booking Details', label: 'Test Drives', list: state.testDrives },
      quotations: { title: 'Quotation Request Details', label: 'Quotations', list: state.quotations },
      spareOrders: { title: 'Spare Parts Order Details', label: 'Spare Orders', list: state.spareOrders },
      services: { title: 'Service Booking Details', label: 'Service Bookings', list: svcList },
      tickets: { title: 'Support Ticket Details', label: 'Support Tickets', list: state.tickets }
    };
    const cfg = map[tab];
    const item = cfg && cfg.list ? cfg.list[idx] : null;
    if (!item) { openDashboard(tab); return; }
    const skip = new Set(['items', 'history']);
    const currencyKeys = new Set(['total', 'amount', 'codCharge', 'finalAmount', 'grossAmount']);
    const rows = Object.entries(item)
      .filter(([k, v]) => !skip.has(k) && v !== undefined && v !== null && v !== '')
      .map(([k, v]) => {
        const label = k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
        const val = currencyKeys.has(k) && !isNaN(Number(v))
          ? '₹' + Number(v).toLocaleString('en-IN')
          : (typeof v === 'object' ? JSON.stringify(v) : String(v));
        return `<div style="background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:12px;">
          <div style="font-size:.72rem;color:var(--muted);font-weight:600;margin-bottom:3px;">${label}</div>
          <div style="font-size:.9rem;font-weight:700;color:var(--text);word-break:break-word;">${val}</div>
        </div>`;
      }).join('');
    const itemsHtml = Array.isArray(item.items) && item.items.length
      ? `<div style="margin-top:16px;"><h4 style="color:var(--primary);margin-bottom:8px;">Ordered Items</h4>` +
        item.items.map(it => {
          const prod = (typeof SPARE_PARTS !== 'undefined' ? SPARE_PARTS.find(p => p.id === it.id) : null) || {};
          const itName = it.name || it.productName || it.title || prod.name || 'Spare Part';
          const itPrice = Number(it.price ?? it.sellingPrice ?? it.unitPrice ?? it.offerPrice ?? prod.price ?? 0);
          const itQty = Number(it.qty || it.quantity || 1);
          return `<div class="dash-row" style="background:var(--bg);border-radius:8px;margin-bottom:6px;"><strong>${itName} (×${itQty})</strong><span>₹${(itPrice * itQty).toLocaleString('en-IN')}</span></div>`;
        }).join('') +
        `</div>`
      : '';
    const histHtml = Array.isArray(item.history) && item.history.length
      ? `<div style="margin-top:16px;"><h4 style="color:var(--primary);margin-bottom:8px;">Status &amp; Activity History</h4>` +
        item.history.map(h => `<div class="dash-row" style="background:var(--bg);border-radius:8px;margin-bottom:6px;"><strong>${h.actor || 'System'}</strong><span>${h.action || ''}</span></div>`).join('') +
        `</div>`
      : '';
    const canAcceptQuote = tab === 'quotations' && !['Accepted by Customer', 'Completed', 'Cancelled'].includes(item.status);
    const quoteActionsHtml = tab === 'quotations'
      ? `<button class="btn-outline-sm" onclick="window.print()"><i class="fas fa-print"></i> Print / Save PDF</button>` +
        (canAcceptQuote
          ? `<button class="btn-primary-sm" onclick="CustomerApp.decideQuotation(${idx},'Accepted')"><i class="fas fa-check"></i> Accept Quotation</button>
             <button class="btn-outline-sm" style="color:#dc2626;border-color:#fecaca;" onclick="CustomerApp.decideQuotation(${idx},'Rejected')">Reject Quotation</button>`
          : '')
      : '';
    openFullView(cfg.title, `Account / ${cfg.label || tab} / ${item.id || ''}`, `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">${rows}</div>
      ${itemsHtml}
      ${histHtml}
      <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn-primary-sm" onclick="CustomerApp.openDashboard('${tab}')"><i class="fas fa-arrow-left"></i> Back to ${tab}</button>
        ${quoteActionsHtml}
        <button class="btn-outline-sm" onclick="CustomerApp.closeFullView()">Close</button>
      </div>
    `, '960px');
  }

  async function decideQuotation(idx, decision) {
    const qt = state.quotations[idx];
    if (!qt) return;
    if (window.EVahanAPI && qt.requestId) {
      const custToken = localStorage.getItem('evahan_customer_jwt') || localStorage.getItem('evahan_jwt');
      if (custToken) window.EVahanAPI.token = custToken;
      try {
        await window.EVahanAPI.request(`/marketplace/requests/${qt.requestId}/customer-decision`, {
          method: 'PATCH',
          body: JSON.stringify({ decision })
        });
      } catch (err) {
        alert(err.message);
        return;
      }
    }
    qt.status = decision === 'Rejected' ? 'Rejected by Customer' : 'Accepted by Customer';
    qt.history = [...(qt.history || []), { actor: state.user?.name || 'Customer', action: `${decision} Quotation` }];
    saveState();
    showToast(`Quotation ${qt.id} ${decision.toLowerCase()}!`);
    openDashRecordDetail('quotations', idx);
  }

  function createTicket() {
    openFullView('New Support Ticket', 'Account / Support Tickets', `
      <form onsubmit="CustomerApp.submitTicketForm(event)">
        <div class="form-group" style="margin-bottom:12px;"><label class="form-label">Subject *</label><input id="ctSubj" class="form-input" required placeholder="Describe your issue briefly"/></div>
        <div class="form-group" style="margin-bottom:12px;"><label class="form-label">Category</label><select id="ctCat" class="form-select"><option>Vehicle Enquiry</option><option>Order Delay</option><option>Service Issue</option><option>Payment / Refund</option><option>Other</option></select></div>
        <div class="form-group" style="margin-bottom:14px;"><label class="form-label">Details</label><textarea id="ctDesc" class="form-textarea" rows="3" placeholder="Provide additional details..."></textarea></div>
        <div style="display:flex;gap:8px;">
          <button type="submit" class="btn-primary-sm">Submit Ticket</button>
          <button type="button" class="btn-outline-sm" onclick="CustomerApp.openDashboard('tickets')">Cancel</button>
        </div>
      </form>
    `, '640px');
  }

  function submitTicketForm(e) {
    e.preventDefault();
    const sub = document.getElementById('ctSubj').value.trim();
    if (!sub) return;
    const tkt = { id: 'CTK-' + Math.floor(100 + Math.random() * 899), subject: sub, category: document.getElementById('ctCat').value, status: 'Open' };
    state.tickets.unshift(tkt);
    saveState();
    if (window.EVahanAPI) {
      window.EVahanAPI.request('/marketplace/tickets', {
        method: 'POST',
        body: JSON.stringify({ raisedBy: state.user?.name || 'Customer', role: 'Customer', subject: sub, category: tkt.category })
      }).catch(() => {});
    }
    openDashboard('tickets');
  }

  function addAddress(e) {
    e.preventDefault();
    state.addresses.push({
      id: 'ADDR-' + Date.now(),
      label: document.getElementById('adLabel').value.trim(),
      name: document.getElementById('adName').value.trim(),
      phone: document.getElementById('adPhone').value.trim(),
      pin: document.getElementById('adPin').value.trim(),
      city: document.getElementById('adCity').value.trim(),
      line: document.getElementById('adLine').value.trim()
    });
    saveState();
    openDashboard('addresses');
  }

  function deleteAddress(idx) {
    state.addresses.splice(idx, 1);
    saveState();
    openDashboard('addresses');
  }

  function logout() { state.user = null; localStorage.removeItem('evahan_customer_jwt'); saveState(); closeFullView(); }

  // ── 9. FIND THE RIGHT EV + GLOBAL SEARCH + EMI ──
  function runFinder() {
    const cat = document.getElementById('fndCat')?.value || 'All';
    const usage = document.getElementById('fndUsage')?.value || 'All';
    const budget = Number(document.getElementById('fndBudget')?.value || 9999999);
    const minRange = Number(document.getElementById('fndRange')?.value || 0);
    const matches = VEHICLES.filter(v => {
      if (cat !== 'All' && v.category !== cat) return false;
      if (usage !== 'All' && v.usage !== usage) return false;
      if (v.exShowroom > budget) return false;
      if (v.rangeKm < minRange) return false;
      return true;
    });
    renderFeaturedVehicles(matches);
    document.getElementById('featuredSection').scrollIntoView({ behavior: 'smooth' });
  }
  function resetFinder() { renderFeaturedVehicles(VEHICLES); }

  function openEmiCalculator() {
    const html = `
      <div style="display:grid;gap:12px;">
        <div class="form-row cols-3">
          <div class="form-group"><label class="form-label">Vehicle Price (₹)</label><input id="emiP" type="number" value="149000" oninput="CustomerApp.calcEmi()" class="form-input"/></div>
          <div class="form-group"><label class="form-label">Down Payment (₹)</label><input id="emiD" type="number" value="25000" oninput="CustomerApp.calcEmi()" class="form-input"/></div>
          <div class="form-group"><label class="form-label">Tenure (Months)</label><select id="emiN" onchange="CustomerApp.calcEmi()" class="form-select"><option value="12">12</option><option value="24">24</option><option value="36" selected>36</option><option value="48">48</option></select></div>
        </div>
        <div style="background:var(--bg);padding:18px;border-radius:12px;border:1px solid var(--border);text-align:center;">
          <div style="font-size:.8rem;color:var(--muted);">Indicative Monthly EMI (9.5% p.a. — Enquiry Only)</div>
          <div id="emiOut" style="font-size:1.8rem;font-weight:800;color:var(--primary);margin-top:4px;">₹3,972 / mo</div>
        </div>
      </div>
    `;
    openFullView('EV EMI & Finance Calculator', 'EMI Calculator', html, '680px');
    calcEmi();
  }
  function calcEmi() {
    const P = Math.max(0, (Number(document.getElementById('emiP').value) || 0) - (Number(document.getElementById('emiD').value) || 0));
    const r = 0.095 / 12, n = Number(document.getElementById('emiN').value) || 36;
    const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    document.getElementById('emiOut').textContent = '₹' + Math.round(emi).toLocaleString('en-IN') + ' / mo';
  }

  function handleGlobalSearch(q) {
    const box = document.getElementById('globalSearchResults');
    if (!box) return;
    const term = q.trim().toLowerCase();
    if (!term) { box.style.display = 'none'; return; }
    const vHits = VEHICLES.filter(v => `${v.name} ${v.brand} ${v.category}`.toLowerCase().includes(term)).slice(0, 3);
    const pHits = SPARE_PARTS.filter(p => `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(term)).slice(0, 3);
    box.innerHTML = [
      ...pHits.map(p => `<div class="gs-item" onclick="CustomerApp.openSpareDetail('${p.id}');document.getElementById('globalSearchResults').style.display='none'">${p.icon} <strong>${p.name}</strong> <span>(${p.sku})</span></div>`),
      ...vHits.map(v => `<div class="gs-item" onclick="CustomerApp.openVehicleDetail('${v.id}');document.getElementById('globalSearchResults').style.display='none'">${v.icon} <strong>${v.name}</strong> <span>(₹${v.exShowroom.toLocaleString('en-IN')})</span></div>`)
    ].join('') || '<div class="gs-item">No matching EVs or spare parts found</div>';
    box.style.display = 'block';
  }

  function showToast(msg) {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;bottom:22px;right:22px;z-index:9999;background:#14532D;color:white;padding:12px 18px;border-radius:10px;font-size:.83rem;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,0.2);';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function openInfoPage(title, body) {
    openFullView(title, title, `<div style="line-height:1.75;font-size:.92rem;color:var(--text);">${body}</div>`, '800px');
  }

  window.CustomerApp = {
    openFullView, closeFullView, openVehicleListing, renderListingResults, openVehicleDetail, selectVehicleThumb, updateVariantPrice,
    openPurchaseFlow, openBuyNowMenu, buyWithFinance, handleDirectVehicleBooking, submitVehicleOrder, openTestDrivePage, submitTestDrive, openQuotationPage, submitQuotation,
    openSparePartsPage, renderSpareCatalog, openSpareDetail, closeSpareDetail, switchSpareTab, checkPartCompat, addToCart, openCartPage, updateCartQty, checkoutCart, onPaymentMethodChange, openPaymentGateway, selectGatewayTab, confirmGatewayPayment,
    openServiceBookingPage, submitDoorstepService, toggleCompare, clearCompare, openComparePage, toggleWishlist,
    openLocationPage, lookupPinCity, lookupCityPin, saveLocation, openAuthPage, handleAuth, handleSignup, openDashboard, openDashRecordDetail, decideQuotation, addAddress, deleteAddress, createTicket, submitTicketForm, logout,
    runFinder, resetFinder, openEmiCalculator, calcEmi, handleGlobalSearch, openInfoPage
  };

  async function syncCustomerFromMongo() {
    if (!window.EVahanAPI) return;
    try {
      const data = await window.EVahanAPI.request('/marketplace/products');
      if (Array.isArray(data.products) && data.products.length) {
        data.products.forEach(p => {
          if (p.productType === 'vehicle' && !VEHICLES.some(v => v.name === p.name)) {
            const sp = p.specs || {};
            const parsedColors = String(sp.colors || '').split(',').map(s => s.trim()).filter(Boolean);
            const parsedRange = parseInt(String(sp.range || '').replace(/[^\d]/g, ''), 10) || 130;
            const parsedBatt = parseFloat(String(sp.battery || '').replace(/[^\d.]/g, '')) || 3.5;
            const parsedSpeed = parseInt(String(sp.maxSpeed || '').replace(/[^\d]/g, ''), 10) || 85;
            const parsedVars = String(sp.variants || '').split(',').map(s => s.trim()).filter(Boolean);
            const variantList = Array.isArray(sp.variantList) && sp.variantList.length ? sp.variantList : null;
            const allColors = variantList
              ? [...new Set([...variantList.map(x => x.color).filter(Boolean), ...parsedColors])]
              : parsedColors;
            const variants = variantList
              ? variantList.map(x => ({ name: `${x.name} (${x.color})`, price: Number(x.price) || p.sellingPrice, range: parsedRange }))
              : parsedVars.length
                ? parsedVars.map(vn => ({ name: vn, price: p.sellingPrice, range: parsedRange }))
                : [{ name: p.model || 'Standard', price: p.sellingPrice, range: parsedRange }];
            VEHICLES.unshift({
              id: p.productCode || p._id, name: p.name, brand: p.brand || 'EV Brand',
              category: p.category || 'Electric Scooter', usage: p.category?.includes('Cargo') || p.category?.includes('Loader') ? 'Commercial' : 'Personal',
              price: p.sellingPrice, exShowroom: p.sellingPrice, onRoadEst: p.mrp || Math.round(p.sellingPrice * 1.1),
              rangeKm: parsedRange, rangeNote: sp.range || 'Verified Catalog', batteryKwh: parsedBatt, chargingHrs: sp.charging || '4-5 hrs',
              topSpeed: parsedSpeed, motorPower: sp.motor || 'BLDC / PMSM', capacity: sp.capacity || '2 Riders', warranty: p.warranty || '3 Years',
              chargingType: sp.charging || 'Standard EV Charger', colors: allColors.length ? allColors : ['Standard'],
              availability: p.stock > 0 ? 'In Stock' : 'Out of Stock',
              popular: 95, icon: p.category?.includes('Auto') ? '🛺' : '🛵',
              vendorId: p.vendorId, vendorName: p.vendorName,
              variants
            });
          } else if (p.productType === 'spare_part' && !SPARE_PARTS.some(s => s.sku === p.sku)) {
            SPARE_PARTS.unshift({
              id: p.productCode || p._id, sku: p.sku || p.productCode, name: p.name,
              category: p.category || 'Batteries', brand: p.brand || 'Verified',
              price: p.sellingPrice, mrp: p.mrp || p.sellingPrice, stock: p.stock || 10,
              warranty: p.warranty || '12 Months', returns: '7-Day Replacement', vendor: p.vendorName, vendorId: p.vendorId,
              compatibleModels: p.compatibility || ['Universal EV'], specs: p.description || 'Verified Catalog Part', icon: '🔧'
            });
          }
        });
        renderFeaturedVehicles();
        renderSparePartsPreview();
      }
    } catch (e) {}
  }

  async function syncDynamicNavbarCategories() {
    let cats = [];
    try {
      const db = JSON.parse(localStorage.getItem('evahan_admin_db') || 'null');
      if (db) {
        const list = [...(db.primaryCats || []), ...(db.categories || [])];
        cats = list.filter(c => c && c.name && c.active !== false);
      }
    } catch (_) {}
    try {
      const res = await fetch('https://e-vahan.onrender.com/api/categories');
      if (res.ok) {
        const data = await res.json();
        const arr = Array.isArray(data) ? data : (data.categories || []);
        if (arr.length) cats = arr.filter(c => c && c.name && c.active !== false);
      }
    } catch (_) {}
    if (!cats.length) return;
    cats.sort((a, b) => Number(a.displayOrder || 99) - Number(b.displayOrder || 99));

    const navList = document.querySelector('.nav-links');
    const mobDrawer = document.getElementById('mobileDrawer');
    const existing = new Set(Array.from(navList?.querySelectorAll('button,a') || []).map(el => el.textContent.trim().toLowerCase()));
    const quoteItem = Array.from(navList?.children || []).find(li => li.textContent.includes('Get a Quotation'));

    cats.forEach(c => {
      const name = String(c.name).trim();
      if (!name || existing.has(name.toLowerCase())) return;
      existing.add(name.toLowerCase());
      if (navList) {
        const li = document.createElement('li');
        li.className = 'nav-item';
        const btn = document.createElement('button');
        btn.textContent = name;
        btn.onclick = () => openVehicleListing(name);
        li.appendChild(btn);
        if (quoteItem) navList.insertBefore(li, quoteItem);
        else navList.appendChild(li);
      }
      if (mobDrawer) {
        const mobInner = mobDrawer.children[1] || mobDrawer;
        const mBtn = document.createElement('button');
        mBtn.className = 'mob-group-btn';
        mBtn.textContent = name;
        mBtn.onclick = () => { if (typeof closeMobileDrawer === 'function') closeMobileDrawer(); openVehicleListing(name); };
        mobInner.appendChild(mBtn);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderFeaturedVehicles();
    renderSparePartsPreview();
    updateHeaderBadges();
    syncDynamicNavbarCategories();
    setTimeout(syncCustomerFromMongo, 500);
    const q = new URLSearchParams(window.location.search);
    if (q.get('action') === 'compare') openComparePage();
    if (q.get('action') === 'emi') openEmiCalculator();
    if (q.get('filter')) openVehicleListing(q.get('filter'));
  });
})();
