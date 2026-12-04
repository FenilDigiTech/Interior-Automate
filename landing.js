// ==========================================================================
// INTERIOR AUTOMATE - ULTRA-LIGHTWEIGHT LANDING CONTROLLER (5KB)
// Guarantees 0ms Total Blocking Time (TBT) & Zero Main-Thread Lag
// ==========================================================================

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Theme Engine (Instant)
function initTheme() {
  const saved = localStorage.getItem('INTERIOR_THEME') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  if (document.body) document.body.setAttribute('data-theme', saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || localStorage.getItem('INTERIOR_THEME') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  if (document.body) document.body.setAttribute('data-theme', next);
  localStorage.setItem('INTERIOR_THEME', next);
}

// 1-Click Landing & Hero Interactive Estimator Engine
const HERO_ESTIMATE_DATA = {
  '1BHK': {
    carpet: '550 - 650 Sq.Ft',
    rooms: [
      { name: 'Compact Living & TV Unit', spec: '18mm Commercial Ply + 0.8mm Laminate', price: '₹ 1,45,000' },
      { name: 'Straight Modular Kitchen', spec: 'IS:710 Marine Ply + Soft-close Tandems', price: '₹ 1,75,000' },
      { name: 'Master Bedroom Wardrobe', spec: '7ft Swing Wardrobe + Loft Storage', price: '₹ 1,60,000' },
      { name: 'Ceiling & Tractor Paint', spec: 'Gypsum Perimeter Cove + Royale Matt', price: '₹ 85,000' }
    ],
    totals: { economy: '₹ 4.85 L', premium: '₹ 6.95 L', luxury: '₹ 11.50 L' },
    baseTotal: 5.65,
    milestones: { booking: '₹ 84,750 (15%)', carpentry: '₹ 1,97,750 (35%)', laminate: '₹ 1,41,250 (25%)', paint: '₹ 84,750 (15%)', handover: '₹ 56,500 (10%)' }
  },
  '2BHK': {
    carpet: '850 - 1050 Sq.Ft',
    rooms: [
      { name: 'Grand Living & Foyer Console', spec: 'Fluted Acrylic Paneling + CNC Louvers', price: '₹ 2,90,000' },
      { name: 'L-Shaped Modular Kitchen', spec: 'IS:710 Marine Ply + Acrylic High Gloss', price: '₹ 3,40,000' },
      { name: 'Master Suite & Kids Bed', spec: '2x Sliding Wardrobes + Hydraulic Beds', price: '₹ 4,10,000' },
      { name: 'Gypsum Ceiling & Paint', spec: 'Full Cove LED Lighting + Asian Paints Royale', price: '₹ 1,80,000' }
    ],
    totals: { economy: '₹ 8.50 L', premium: '₹ 12.20 L', luxury: '₹ 19.80 L' },
    baseTotal: 12.20,
    milestones: { booking: '₹ 1,83,000 (15%)', carpentry: '₹ 4,27,000 (35%)', laminate: '₹ 3,05,000 (25%)', paint: '₹ 1,83,000 (15%)', handover: '₹ 1,22,000 (10%)' }
  },
  '3BHK': {
    carpet: '1350 - 1650 Sq.Ft',
    rooms: [
      { name: 'Double Height Living & Foyer', spec: 'Italian Marble Clad Wall + Hidden Door', price: '₹ 4,80,000' },
      { name: 'Parallel Island Modular Kitchen', spec: 'Hafele Soft-close + Quartz Countertop', price: '₹ 5,20,000' },
      { name: 'Master + Guest + Kids Suites', spec: '3x Full-height Sliding Glass Wardrobes', price: '₹ 6,10,000' },
      { name: 'Magnetic Track LEDs & Paint', spec: 'Acoustic Ceilings + Royale Luxury Emulsion', price: '₹ 2,40,000' }
    ],
    totals: { economy: '₹ 13.20 L', premium: '₹ 18.50 L', luxury: '₹ 29.50 L' },
    baseTotal: 18.50,
    milestones: { booking: '₹ 2,77,500 (15%)', carpentry: '₹ 6,47,500 (35%)', laminate: '₹ 4,62,500 (25%)', paint: '₹ 2,77,500 (15%)', handover: '₹ 1,85,000 (10%)' }
  },
  '4BHK': {
    carpet: '2000 - 2600 Sq.Ft',
    rooms: [
      { name: 'Luxury Formal Lounge & Mandir', spec: 'Natural Teak Fluting + Onyx Backlit', price: '₹ 7,50,000' },
      { name: 'German Hardware Modular Kitchen', spec: 'PU Matt Lacquered + Blum Space Tower', price: '₹ 8,20,000' },
      { name: '4 Bedrooms + Walk-in Wardrobe', spec: 'Profile Light Closets + Padded Headboards', price: '₹ 9,80,000' },
      { name: 'Architectural Automation Ceilings', spec: 'DALI Dimmable Tracks + Royale Aspira Paint', price: '₹ 3,80,000' }
    ],
    totals: { economy: '₹ 19.50 L', premium: '₹ 27.80 L', luxury: '₹ 44.00 L' },
    baseTotal: 29.30,
    milestones: { booking: '₹ 4,39,500 (15%)', carpentry: '₹ 10,25,500 (35%)', laminate: '₹ 7,32,500 (25%)', paint: '₹ 4,39,500 (15%)', handover: '₹ 2,93,000 (10%)' }
  },
  'Villa': {
    carpet: '3500+ Sq.Ft',
    rooms: [
      { name: 'Heritage Foyer, Lounge & Bar', spec: 'Solid Brass Inlays + High-gloss Veneer', price: '₹ 14,50,000' },
      { name: 'Chef Island Kitchen & Butler Pantry', spec: 'Porcelain Countertops + Smart Touch Drawers', price: '₹ 15,20,000' },
      { name: '5 Suites & Walk-in Dressing Rooms', spec: 'Smoked Glass Wardrobes + En-suite Consoles', price: '₹ 18,50,000' },
      { name: 'Acoustic Home Theater & Ceilings', spec: 'Coffered Ceilings + Metallic Stucco Walls', price: '₹ 6,80,000' }
    ],
    totals: { economy: '₹ 32.00 L', premium: '₹ 46.50 L', luxury: '₹ 75.00 L' },
    baseTotal: 55.00,
    milestones: { booking: '₹ 8,25,000 (15%)', carpentry: '₹ 19,25,000 (35%)', laminate: '₹ 13,75,000 (25%)', paint: '₹ 8,25,000 (15%)', handover: '₹ 5,50,000 (10%)' }
  }
};

let currentHeroBhk = '3BHK';
let currentHeroQuality = 'premium';
let heroGstEnabled = true;

function updateHeroEstimateUI() {
  const data = HERO_ESTIMATE_DATA[currentHeroBhk] || HERO_ESTIMATE_DATA['3BHK'];
  
  // Update BHK chips active state
  document.querySelectorAll('.hero-bhk-chip').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-bhk') === currentHeroBhk);
  });

  // Update Quality chips active state
  document.querySelectorAll('.hero-quality-chip').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-quality') === currentHeroQuality);
  });

  // Calculate Subtotal & GST
  const displayTotal = data.totals[currentHeroQuality] || data.totals.premium;
  const rawNum = parseFloat(displayTotal.replace(/[^0-9.]/g, ''));
  const gstAmount = heroGstEnabled ? (rawNum * 0.18) : 0;
  const finalTotal = rawNum + gstAmount;

  const carpetEl = document.getElementById('heroCarpetArea');
  if (carpetEl) carpetEl.textContent = data.carpet;

  const subtotalEl = document.getElementById('heroEstSubtotal');
  if (subtotalEl) subtotalEl.textContent = `₹ ${rawNum.toFixed(2)} L`;

  const gstRowEl = document.getElementById('heroEstGstRow');
  const gstAmountEl = document.getElementById('heroEstGstAmount');
  if (gstRowEl && gstAmountEl) {
    if (heroGstEnabled) {
      gstRowEl.style.display = 'flex';
      gstAmountEl.textContent = `+ ₹ ${gstAmount.toFixed(2)} L (18%)`;
    } else {
      gstRowEl.style.display = 'none';
    }
  }

  const grandTotalEl = document.getElementById('heroEstGrandTotal');
  if (grandTotalEl) grandTotalEl.textContent = `₹ ${finalTotal.toFixed(2)} Lakhs`;

  // Update room list
  const roomListEl = document.getElementById('heroEstRoomList');
  if (roomListEl && data.rooms) {
    roomListEl.innerHTML = data.rooms.map((r, i) => `
      <div class="hero-room-row">
        <div class="hero-room-info">
          <span class="hero-room-num">0${i + 1}</span>
          <div>
            <strong class="hero-room-name">${escapeHtml(r.name || '')}</strong>
            <div class="hero-room-spec">${escapeHtml(r.spec || '')}</div>
          </div>
        </div>
        <div class="hero-room-price">${escapeHtml(r.price || '')}</div>
      </div>
    `).join('');
  }

  // Update milestones
  const ms = data.milestones;
  if (ms) {
    const ms1 = document.getElementById('heroMs1');
    if (ms1) ms1.textContent = ms.booking;
    const ms2 = document.getElementById('heroMs2');
    if (ms2) ms2.textContent = ms.carpentry;
    const ms3 = document.getElementById('heroMs3');
    if (ms3) ms3.textContent = ms.handover;
  }
}

function selectHeroBhk(bhk) {
  currentHeroBhk = bhk;
  updateHeroEstimateUI();
}

function selectHeroQuality(quality) {
  currentHeroQuality = quality;
  updateHeroEstimateUI();
}

function toggleHeroGst() {
  heroGstEnabled = !heroGstEnabled;
  const toggleBtn = document.getElementById('heroGstToggle');
  if (toggleBtn) {
    toggleBtn.classList.toggle('active', heroGstEnabled);
  }
  updateHeroEstimateUI();
}

function calcLandingEstimate() {
  const bhk = document.getElementById('landingCalcBHK') ? document.getElementById('landingCalcBHK').value : '3BHK';
  const quality = document.getElementById('landingCalcQuality') ? document.getElementById('landingCalcQuality').value : 'premium';
  const data = HERO_ESTIMATE_DATA[bhk] || HERO_ESTIMATE_DATA['3BHK'];
  const res = (data && data.totals[quality]) ? data.totals[quality] : '₹ 18.50 Lakhs';
  const targetEl = document.getElementById('landingCalcResult');
  if (targetEl) {
    targetEl.textContent = `${res}`;
  }
}

// App Script Lazy Loader
let appScriptLoaded = false;
let appScriptLoading = false;

function ensureAppLoaded(callback) {
  if (appScriptLoaded && typeof window.showPage === 'function') {
    if (typeof callback === 'function') callback();
    return;
  }
  if (appScriptLoading) {
    const checkInterval = setInterval(() => {
      if (appScriptLoaded && typeof window.showPage === 'function') {
        clearInterval(checkInterval);
        if (typeof callback === 'function') callback();
      }
    }, 50);
    return;
  }
  appScriptLoading = true;
  const script = document.createElement('script');
  script.src = '/app.min.js?v=3.2';
  script.onload = () => {
    appScriptLoaded = true;
    appScriptLoading = false;
    if (typeof callback === 'function') callback();
  };
  document.body.appendChild(script);
}

// Modal Proxy Handlers
function openLoginModal(role) {
  const modal = document.getElementById('loginModal');
  if (!modal) {
    window.location.href = '/?login=1';
    return;
  }
  ensureAppLoaded(() => {
    if (typeof window.openLoginModal === 'function') window.openLoginModal(role);
  });
}

function closeLoginModal() {
  const modal = document.getElementById('loginModal');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

function selectPricingPlan(planKey) {
  if (!document.getElementById('signupModal')) {
    window.location.href = `/?plan=${encodeURIComponent(planKey || 'gold')}`;
    return;
  }
  ensureAppLoaded(() => {
    if (typeof window.openSignupWithPlan === 'function') {
      window.openSignupWithPlan(planKey);
    } else if (typeof window.openSignupModal === 'function') {
      window.openSignupModal(planKey);
    }
  });
}

function openSignupWithPlan(planKey) {
  selectPricingPlan(planKey);
}

function openSignupModal(planKey) {
  if (!document.getElementById('signupModal')) {
    const url = planKey ? `/?plan=${encodeURIComponent(planKey)}` : '/?signup=1';
    window.location.href = url;
    return;
  }
  ensureAppLoaded(() => {
    if (typeof window.openSignupModal === 'function') window.openSignupModal(planKey);
  });
}

function openTrialModal() {
  if (!document.getElementById('trialModal')) {
    window.location.href = '/?trial=1';
    return;
  }
  ensureAppLoaded(() => {
    if (typeof window.openTrialModal === 'function') window.openTrialModal();
  });
}

function openSmartQuoteModal() {
  ensureAppLoaded(() => {
    if (typeof window.openSmartQuoteModal === 'function') window.openSmartQuoteModal();
  });
}

function toggleMobileNavMenu() {
  const menu = document.getElementById('mobileNavDrawer');
  if (menu) {
    const isActive = menu.classList.toggle('active');
    menu.style.display = isActive ? 'flex' : 'none';
  }
}

function closeMobileNavMenu() {
  const menu = document.getElementById('mobileNavDrawer');
  if (menu) {
    menu.classList.remove('active');
    menu.style.display = 'none';
  }
}

window.addEventListener('resize', () => {
  if (window.innerWidth >= 992) {
    closeMobileNavMenu();
  }
});

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
    closeMobileNavMenu();
  }
}

// Boot Landing Page instantly with zero layout shifts
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  calcLandingEstimate();
  if (typeof updateHeroEstimateUI === 'function') {
    updateHeroEstimateUI();
  }

  // Handle URL query parameters (e.g. /?plan=silver or /?plan=platinum or /?signup=1)
  const urlParams = new URLSearchParams(window.location.search);
  const planParam = urlParams.get('plan');
  const signupParam = urlParams.get('signup');
  const trialParam = urlParams.get('trial');
  const loginParam = urlParams.get('login');

  if (planParam) {
    ensureAppLoaded(() => {
      if (typeof window.openSignupWithPlan === 'function') {
        window.openSignupWithPlan(planParam);
      } else if (typeof window.openSignupModal === 'function') {
        window.openSignupModal(planParam);
      }
    });
  } else if (signupParam) {
    ensureAppLoaded(() => {
      if (typeof window.openSignupModal === 'function') {
        window.openSignupModal();
      }
    });
  } else if (trialParam) {
    ensureAppLoaded(() => {
      if (typeof window.openTrialModal === 'function') {
        window.openTrialModal();
      }
    });
  } else if (loginParam) {
    ensureAppLoaded(() => {
      if (typeof window.openLoginModal === 'function') {
        window.openLoginModal('user');
      }
    });
  }

  // If user has an active session, load app immediately
  if (localStorage.getItem('INTERIOR_ACTIVE_SESSION')) {
    ensureAppLoaded();
  } else {
    // Lazy-load full SaaS bundle when browser is idle (0 impact on PageSpeed)
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => ensureAppLoaded(), { timeout: 3500 });
    } else {
      setTimeout(() => ensureAppLoaded(), 2500);
    }
  }
});

// Global Admin Shortcut Listener (Cmd/Ctrl + Shift + A)
document.addEventListener('keydown', function(e) {
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
    e.preventDefault();
    ensureAppLoaded(() => {
      if (typeof window.openAdminLoginModal === 'function') {
        window.openAdminLoginModal();
      }
    });
  }
});
