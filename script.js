/* ============================================================
   SKYWING — JavaScript
   ============================================================ */
 
/* ===================== STATE ===================== */
const state = {
  pax: { adt: 1, chd: 0, inf: 0 },
  origin:      { code: 'BOG', name: 'Bogotá, Colombia' },
  destination: { code: 'MIA', name: 'Miami, Estados Unidos' },
  tripType: 'one',
};
 
/* ===================== INIT ===================== */
document.addEventListener('DOMContentLoaded', () => {
  setDefaultDates();
  bindNavLinks();
  bindSearchTabs();
  bindTripRadios();
  bindPaxButtons();
  bindSwapButton();
  bindSearchButton();
  bindReturnDateSync();
  bindScrollShadow();
  bindDestinationCards();
  bindPromoClose();
});
 
/* ===================== DATES ===================== */
function setDefaultDates() {
  const today = new Date().toISOString().split('T')[0];
  const depInput = document.getElementById('dep-date');
  const retInput = document.getElementById('ret-date');
  if (depInput) { depInput.value = today; depInput.min = today; }
  if (retInput) { retInput.min = today; }
}
 
function bindReturnDateSync() {
  const depInput = document.getElementById('dep-date');
  const retInput = document.getElementById('ret-date');
  if (!depInput || !retInput) return;
  depInput.addEventListener('change', () => {
    retInput.min = depInput.value;
    if (retInput.value && retInput.value < depInput.value) {
      retInput.value = '';
    }
  });
}
 
/* ===================== NAV ===================== */
function bindNavLinks() {
  document.querySelectorAll('.navbar__links .nav-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.navbar__links .nav-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
    });
  });
}
 
/* ===================== MOBILE NAV ===================== */
function toggleMobileNav() {
  const nav = document.getElementById('mobile-nav');
  const ham = document.getElementById('hamburger');
  const isOpen = nav.classList.contains('open');
  nav.classList.toggle('open');
  ham.classList.toggle('open');
}
 
/* ===================== SEARCH TABS ===================== */
function bindSearchTabs() {
  document.querySelectorAll('.s-tab').forEach(tab => {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.s-tab').forEach(t => t.classList.remove('active'));
      this.classList.add('active');
    });
  });
}
 
/* ===================== TRIP TYPE RADIOS ===================== */
function bindTripRadios() {
  document.querySelectorAll('input[name="trip"]').forEach(radio => {
    radio.addEventListener('change', function () {
      state.tripType = this.value;
      document.querySelectorAll('.radio-label').forEach(l => l.classList.remove('active'));
      this.closest('.radio-label').classList.add('active');
 
      const retField = document.getElementById('ret-field');
      if (retField) {
        retField.style.opacity  = this.value === 'one' ? '0.4' : '1';
        retField.style.pointerEvents = this.value === 'one' ? 'none' : 'auto';
      }
    });
  });
}
 
/* ===================== PAX COUNTER ===================== */
function bindPaxButtons() {
  document.querySelectorAll('[data-pax]').forEach(btn => {
    btn.addEventListener('click', function () {
      const type  = this.dataset.pax;
      const delta = parseInt(this.dataset.delta, 10);
      const min   = type === 'adt' ? 1 : 0;
      state.pax[type] = Math.max(min, state.pax[type] + delta);
      // Infants cannot exceed adults
      if (state.pax.inf > state.pax.adt) state.pax.inf = state.pax.adt;
      updatePaxDisplay();
    });
  });
}
 
function updatePaxDisplay() {
  Object.keys(state.pax).forEach(type => {
    const el = document.getElementById(`pax-${type}`);
    if (el) el.textContent = state.pax[type];
  });
  // Disable minus buttons at minimum
  const adtMinus = document.querySelector('[data-pax="adt"][data-delta="-1"]');
  const chdMinus = document.querySelector('[data-pax="chd"][data-delta="-1"]');
  const infMinus = document.querySelector('[data-pax="inf"][data-delta="-1"]');
  if (adtMinus) adtMinus.disabled = state.pax.adt <= 1;
  if (chdMinus) chdMinus.disabled = state.pax.chd <= 0;
  if (infMinus) infMinus.disabled = state.pax.inf <= 0;
}
 
/* ===================== CITY SWAP ===================== */
function bindSwapButton() {
  const btn = document.getElementById('swap-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    [state.origin, state.destination] = [state.destination, state.origin];
    updateCityDisplay();
  });
}
 
function updateCityDisplay() {
  const origCode = document.getElementById('orig-code');
  const origName = document.getElementById('orig-name');
  const destCode = document.getElementById('dest-code');
  const destName = document.getElementById('dest-name');
  if (origCode) origCode.textContent = state.origin.code;
  if (origName) origName.textContent = state.origin.name;
  if (destCode) destCode.textContent = state.destination.code;
  if (destName) destName.textContent = state.destination.name;
}
 
/* ===================== DESTINATION CARDS ===================== */
function bindDestinationCards() {
  document.querySelectorAll('[data-dest-code]').forEach(card => {
    card.addEventListener('click', function () {
      state.destination.code = this.dataset.destCode;
      state.destination.name = this.dataset.destName;
      updateCityDisplay();
      document.querySelector('.search-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
}
 
/* ===================== SEARCH ===================== */
function bindSearchButton() {
  const btn = document.getElementById('btn-search');
  if (!btn) return;
  btn.addEventListener('click', doSearch);
}
 
function doSearch() {
  const depDate = document.getElementById('dep-date')?.value;
  const retDate = document.getElementById('ret-date')?.value;
  const cabin   = document.getElementById('cabin-select')?.value || 'eco';
  const total   = state.pax.adt + state.pax.chd + state.pax.inf;
 
  if (!depDate) {
    showToast('Por favor selecciona una fecha de salida.', 'warning');
    return;
  }
 
  const cabinMap = { eco: 'Económica', biz: 'Business', first: 'Primera Clase' };
  const lines = [
    `✈  ${state.origin.code} → ${state.destination.code}`,
    `📅  Salida: ${formatDate(depDate)}`,
    retDate ? `📅  Regreso: ${formatDate(retDate)}` : null,
    `👤  Pasajeros: ${total} (${state.pax.adt} adulto(s), ${state.pax.chd} niño(s), ${state.pax.inf} infante(s))`,
    `💺  Cabina: ${cabinMap[cabin] || cabin}`,
  ].filter(Boolean).join('\n');
 
  showModal('Buscando tu vuelo', lines);
}
 
/* ===================== SCROLL SHADOW ===================== */
function bindScrollShadow() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  });
}
 
/* ===================== PROMO CLOSE ===================== */
function bindPromoClose() {
  const btn = document.getElementById('promo-close');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const bar = document.querySelector('.promo-bar');
    if (bar) bar.style.display = 'none';
  });
}
 
/* ===================== HELPERS ===================== */
function formatDate(str) {
  if (!str) return '';
  const [y, m, d] = str.split('-');
  const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  return `${parseInt(d)} ${months[parseInt(m) - 1]} ${y}`;
}
 
/* Mini modal */
function showModal(title, body) {
  const existing = document.getElementById('sw-modal');
  if (existing) existing.remove();
 
  const el = document.createElement('div');
  el.id = 'sw-modal';
  el.style.cssText = `
    position: fixed; inset: 0; z-index: 9999;
    background: rgba(11,31,74,0.6);
    display: flex; align-items: center; justify-content: center;
    padding: 24px;
    animation: fadeUp 0.2s ease;
  `;
  el.innerHTML = `
    <div style="background:white; border-radius:16px; padding:32px; max-width:400px; width:100%;
         box-shadow:0 24px 64px rgba(0,0,0,0.2); font-family:'Plus Jakarta Sans',sans-serif;">
      <h3 style="font-size:18px; font-weight:800; color:#0B1F4A; margin-bottom:16px;">${title}</h3>
      <pre style="font-size:13px; color:#4A4846; line-height:1.8; white-space:pre-wrap; font-family:inherit;">${body}</pre>
      <p style="font-size:11px; color:#8A8880; margin-top:16px; padding-top:14px;
         border-top:1px solid #F2F1EE;">
        Integra tu motor de reservas en <code>doSearch()</code> dentro de script.js
      </p>
      <button onclick="document.getElementById('sw-modal').remove()"
        style="margin-top:16px; width:100%; padding:12px; background:#0B1F4A; color:white;
               border:none; border-radius:8px; font-size:14px; font-weight:700;
               cursor:pointer; font-family:inherit;">
        Cerrar
      </button>
    </div>
  `;
  el.addEventListener('click', e => { if (e.target === el) el.remove(); });
  document.body.appendChild(el);
}
 
/* Toast notification */
function showToast(msg, type = 'info') {
  const colors = { info: '#0B1F4A', warning: '#C9972B', error: '#c0392b' };
  const existing = document.getElementById('sw-toast');
  if (existing) existing.remove();
 
  const el = document.createElement('div');
  el.id = 'sw-toast';
  el.style.cssText = `
    position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
    background: ${colors[type]}; color: white;
    padding: 12px 24px; border-radius: 100px;
    font-size: 13px; font-weight: 600;
    font-family: 'Plus Jakarta Sans', sans-serif;
    box-shadow: 0 8px 32px rgba(0,0,0,0.2);
    z-index: 9999;
    animation: fadeUp 0.25s ease;
  `;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}