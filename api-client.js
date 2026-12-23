(function () {
  const DEFAULT_API = window.location.port === '5000'
    ? '/api'
    : (localStorage.getItem('evahan_api_url') || 'https://e-vahan.onrender.com/api');

  const EVahanAPI = {
    baseUrl: DEFAULT_API,
    connected: false,
    token: localStorage.getItem('evahan_jwt') || '',

    headers() {
      const h = { 'Content-Type': 'application/json' };
      if (this.token) h['Authorization'] = 'Bearer ' + this.token;
      return h;
    },

    async request(path, options = {}) {
      const res = await fetch(this.baseUrl + path, {
        ...options,
        headers: { ...this.headers(), ...(options.headers || {}) }
      });
      this.connected = true;
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'API request failed');
      return data;
    },

    async checkHealth() {
      try {
        const res = await fetch(this.baseUrl + '/health');
        const data = await res.json();
        this.connected = Boolean(data && data.ok && data.database === 'MongoDB Connected');
      } catch (e) {
        this.connected = false;
      }
    },

    renderStatusPill() {
      const pill = document.getElementById('evahanApiPill');
      if (pill) pill.remove();
    },

    async login(identifier, password) {
      const data = await this.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password })
      });
      if (data.token) {
        this.token = data.token;
        localStorage.setItem('evahan_jwt', data.token);
      }
      if (data.user) {
        localStorage.setItem('evahan_user', JSON.stringify(data.user));
      }
      return data;
    },

    async register(payload) {
      return this.request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },

    async createServiceBooking(payload) {
      return this.request('/marketplace/service-bookings', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },

    async createCustomerRequest(payload) {
      return this.request('/marketplace/requests', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }
  };

  function makePartnerClient(basePath, expectedRole, tokenKey, userKey, appsKey) {
    return {
      KEYS: { tokenKey, userKey, appsKey, expectedRole },
      async register(payload) {
        return EVahanAPI.request(`${basePath}/register`, {
          method: 'POST',
          body: JSON.stringify({ ...payload, role: expectedRole, partnerType: expectedRole })
        });
      },
      async login(credentials) {
        const res = await EVahanAPI.request(`${basePath}/login`, {
          method: 'POST',
          body: JSON.stringify({ ...credentials, role: expectedRole })
        });
        if (res?.user?.role && res.user.role !== expectedRole) {
          throw new Error(`Access denied: account role is ${res.user.role}, expected ${expectedRole}`);
        }
        if (res?.token) localStorage.setItem(tokenKey, res.token);
        if (res?.user) localStorage.setItem(userKey, JSON.stringify(res.user));
        return res;
      },
      getSession() {
        try {
          const u = JSON.parse(localStorage.getItem(userKey) || 'null');
          return u && u.role === expectedRole ? u : null;
        } catch (_) { return null; }
      },
      logout() {
        localStorage.removeItem(tokenKey);
        localStorage.removeItem(userKey);
      }
    };
  }

  EVahanAPI.vehicleVendor = makePartnerClient('/api/v1/vehicle-vendors', 'vehicle_vendor', 'evahan_vehicle_vendor_token', 'evahan_vehicle_vendor_user', 'evahan_vehicle_vendor_apps');
  EVahanAPI.spareVendor = makePartnerClient('/api/v1/spare-vendors', 'spare_parts_vendor', 'evahan_spare_vendor_token', 'evahan_spare_vendor_user', 'evahan_spare_vendor_apps');
  EVahanAPI.servicePartner = makePartnerClient('/api/v1/service-partners', 'service_partner', 'evahan_service_partner_token', 'evahan_service_partner_user', 'evahan_service_partner_apps');

  window.EVahanAPI = EVahanAPI;

  const BANK_PREFIX_MAP = {
    SBIN: 'State Bank of India',
    HDFC: 'HDFC Bank',
    ICIC: 'ICICI Bank',
    UTIB: 'Axis Bank',
    AXIS: 'Axis Bank',
    KKBK: 'Kotak Mahindra Bank',
    PUNB: 'Punjab National Bank',
    BARB: 'Bank of Baroda',
    CNRB: 'Canara Bank',
    UBIN: 'Union Bank of India',
    IDFB: 'IDFC First Bank',
    YESB: 'Yes Bank',
    IOBA: 'Indian Overseas Bank',
    IDIB: 'Indian Bank',
    BKID: 'Bank of India',
    CBIN: 'Central Bank of India',
    INDB: 'IndusInd Bank',
    FDRL: 'Federal Bank'
  };

  window.lookupIFSC = async function (ifscEl, bankEl, branchEl, statusEl) {
    if (!ifscEl) return;
    const code = String(ifscEl.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    ifscEl.value = code;
    if (code.length < 11) {
      if (statusEl) statusEl.textContent = 'Enter 11-character IFSC code (e.g. SBIN0001234)';
      return;
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(code)) {
      if (statusEl) statusEl.innerHTML = '<span style="color:#dc2626;">Invalid IFSC format (Example: HDFC0000148)</span>';
      return;
    }
    if (statusEl) statusEl.innerHTML = '<span style="color:#0284c7;">Fetching bank & branch details...</span>';
    try {
      const res = await fetch(`https://ifsc.razorpay.com/${code}`);
      if (res.ok) {
        const data = await res.json();
        if (bankEl && data.BANK) bankEl.value = data.BANK;
        if (branchEl && data.BRANCH) branchEl.value = data.CITY ? `${data.BRANCH}, ${data.CITY}` : data.BRANCH;
        if (statusEl) statusEl.innerHTML = `<span style="color:#16A34A;font-weight:600;">✓ ${data.BANK} — ${data.BRANCH}</span>`;
        return;
      }
    } catch (e) {}

    const prefix = code.slice(0, 4);
    const fallbackBank = BANK_PREFIX_MAP[prefix] || `${prefix} Bank`;
    if (bankEl) bankEl.value = fallbackBank;
    if (branchEl) branchEl.value = `Branch ${code.slice(5)}`;
    if (statusEl) statusEl.innerHTML = `<span style="color:#16A34A;font-weight:600;">✓ ${fallbackBank} (Code ${code})</span>`;
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => EVahanAPI.checkHealth());
  } else {
    EVahanAPI.checkHealth();
  }
})();
