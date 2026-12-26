// Navigasi mobile
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle?.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
mainNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));

// Filter katalog
const cards = [...document.querySelectorAll('.product-card')];
const filters = [...document.querySelectorAll('.filter')];
const count = document.getElementById('resultCount');
let activeFilter = 'all';
function applyFilter() {
  let visible = 0;
  cards.forEach(card => {
    const filterGroups = {
      'sepakbola-futsal': ['sepakbola', 'futsal'],
      'badminton-tenismeja': ['badminton', 'tenismeja']
    };
    const show = activeFilter === 'all' ||
      (filterGroups[activeFilter] ? filterGroups[activeFilter].includes(card.dataset.category) : card.dataset.category === activeFilter);
    card.hidden = !show;
    if (show) visible++;
  });
  if (count) count.textContent = `${visible} DESAIN`;
}
filters.forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  filters.forEach(item => item.classList.toggle('active', item === button));
  applyFilter();
}));
document.querySelectorAll('[data-jump-filter]').forEach(link => link.addEventListener('click', () => {
  activeFilter = link.dataset.jumpFilter;
  filters.forEach(item => item.classList.toggle('active', item.dataset.filter === activeFilter));
  applyFilter();
}));

// Urutkan katalog berdasarkan nama
const sortSelect = document.getElementById('sortSelect');
const grid = document.getElementById('productGrid');
sortSelect?.addEventListener('change', () => {
  if (sortSelect.value === 'az') {
    cards.sort((a,b) => a.dataset.name.localeCompare(b.dataset.name, 'id'));
    cards.forEach(card => grid.appendChild(card));
  } else {
    // Urutan default mengikuti urutan kartu di HTML.
    cards.sort((a,b) => Number(a.dataset.originalIndex) - Number(b.dataset.originalIndex));
    cards.forEach(card => grid.appendChild(card));
  }
});
cards.forEach((card,index) => card.dataset.originalIndex = String(index));

// Pilihan desain, bahan, ukuran dan WhatsApp
const orderDialog = document.getElementById('orderDialog');
const orderForm = document.getElementById('orderForm');
const fabric = document.getElementById('fabric');
const qty = document.getElementById('qty');
for (let i = 1; i <= 1000; i++) qty.add(new Option(`${i} pcs`, String(i)));
let selectedProduct = '';
function openOrder(card) {
  selectedProduct = card.dataset.name;
  const code = card.querySelector('.product-info small')?.textContent.trim();
  document.getElementById('selectedDesign').textContent = selectedProduct + (code ? ' · ' + code : '');
  orderForm.reset();
  orderDialog.showModal();
}
document.querySelectorAll('.product-card').forEach(card => {
  card.querySelectorAll('[data-product], .product-image img, .product-info').forEach(el => {
    el.addEventListener('click', () => openOrder(card));
  });
});
document.getElementById('closeOrder').addEventListener('click', () => orderDialog.close());
orderDialog.addEventListener('click', e => { if (e.target === orderDialog) {
  const r = orderDialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) orderDialog.close();
}});
orderForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!orderForm.reportValidity()) return;
  const wa = new FormData(orderForm).get('wa');
  const group = fabric.selectedOptions[0].parentElement.label;
  const message = `Halo DPK APPAREL, saya tertarik memesan jersey.\n\nDesain: ${selectedProduct}\nBahan: ${fabric.value} (${group})\nJumlah pesanan: ${qty.value} pcs\n\nMohon informasi pemesanan. Terima kasih.`;
  window.open(`https://wa.me/${wa}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
});

// Tahun footer
document.getElementById('year').textContent = new Date().getFullYear();

// Penghitung pengunjung lama dipertahankan.
(() => {
  const display = document.getElementById('visitorCount');
  if (!display) return;
  const endpoint = 'https://counterapi.com/api/dpkapparel/view/website';
  const storageKey = 'dpk_visitor_counted_at';
  const oneDay = 24 * 60 * 60 * 1000;
  async function updateVisitorCount() {
    try {
      let shouldCount = true;
      try {
        const last = Number(localStorage.getItem(storageKey) || 0);
        shouldCount = !last || Date.now() - last >= oneDay;
      } catch (_) {}
      const response = await fetch(shouldCount ? endpoint : `${endpoint}?readOnly=true`, {cache:'no-store'});
      if (!response.ok) throw new Error(`Counter API ${response.status}`);
      const data = await response.json();
      if (typeof data.value !== 'number') throw new Error('Invalid counter response');
      display.textContent = new Intl.NumberFormat('id-ID').format(data.value);
      if (shouldCount) { try { localStorage.setItem(storageKey, String(Date.now())); } catch (_) {} }
    } catch (error) {
      display.textContent = '—';
      console.warn('Penghitung pengunjung belum dapat dimuat:', error);
    }
  }
  updateVisitorCount();
})();

// Slider bahan premium dan super premium: tombol panah serta indikator posisi.
function setupMaterialSlider(sliderId, previousId, nextId, progressSelector) {
  const slider = document.getElementById(sliderId);
  const previous = document.getElementById(previousId);
  const next = document.getElementById(nextId);
  const progress = slider?.parentElement.querySelector(progressSelector);
  if (!slider) return;
  function move(direction) {
    const card = slider.querySelector('.premium-card');
    const gap = window.innerWidth <= 760 ? 14 : 21;
    const step = card ? card.getBoundingClientRect().width + gap : slider.clientWidth;
    slider.scrollBy({left: direction * step, behavior: 'smooth'});
  }
  previous?.addEventListener('click', () => move(-1));
  next?.addEventListener('click', () => move(1));
  slider.addEventListener('scroll', () => {
    const max = slider.scrollWidth - slider.clientWidth;
    const ratio = max > 0 ? slider.scrollLeft / max : 0;
    if (progress) progress.style.width = `${25 + ratio * 75}%`;
  }, {passive:true});
}
setupMaterialSlider('premiumSlider', 'premiumPrev', 'premiumNext', '.premium-progress i');
setupMaterialSlider('superPremiumSlider', 'superPremiumPrev', 'superPremiumNext', '.premium-progress i');
