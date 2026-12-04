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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'API request failed');
      return data;
    },

    async checkHealth() {
      try {
        const res = await fetch(this.baseUrl + '/health');
        const data = await res.json();
        this.connected = Boolean(data && data.ok && data.database === 'MongoDB Connected');
        this.renderStatusPill(data.database || 'API Online');
      } catch (e) {
        this.connected = false;
        this.renderStatusPill('Offline (Local Mode)');
      }
    },

    renderStatusPill(label) {
      let pill = document.getElementById('evahanApiPill');
      if (!pill) {
        pill = document.createElement('button');
        pill.id = 'evahanApiPill';
        pill.title = 'Click to configure Backend API URL (MongoDB)';
        pill.style.cssText = 'position:fixed;bottom:14px;left:14px;z-index:9990;padding:6px 12px;border-radius:50px;border:1px solid #cbd5e1;background:rgba(255,255,255,0.95);font-family:Inter,sans-serif;font-size:11px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.12);display:flex;align-items:center;gap:6px;';
        pill.onclick = () => {
          const next = prompt('Enter E-VAHAN Backend API URL (e.g. http://localhost:5000/api or https://your-api.onrender.com/api):', this.baseUrl);
          if (next) {
            localStorage.setItem('evahan_api_url', next.trim());
            this.baseUrl = next.trim();
            this.checkHealth();
          }
        };
        document.body.appendChild(pill);
      }
      const dotColor = this.connected ? '#16A34A' : '#d97706';
      pill.innerHTML = `<span style="width:8px;height:8px;border-radius:50%;background:${dotColor};display:inline-block;"></span><span>DB: ${label}</span>`;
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
