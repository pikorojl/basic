/* ════════════════════════════════════════
   DanielVFSite — brand.js
   Lógica de la página de marca
   ════════════════════════════════════════ */

let allProducts = [];
let allBrands   = [];
let siteConfig  = {};
let currentBrand = '';
let currentCat   = '';

document.addEventListener('DOMContentLoaded', () => {
  loadData();
  initNavbar();
  initHamburger();
  initModal();
  initScrollReveal();
  document.getElementById('yr').textContent = new Date().getFullYear();
});

// ── Carga ─────────────────────────────────
function loadData() {
  const sp = localStorage.getItem('dvf_products');
  allProducts = sp ? JSON.parse(sp) : (typeof SEED_PRODUCTS !== 'undefined' ? SEED_PRODUCTS : []);

  const sb = localStorage.getItem('dvf_brands');
  allBrands = sb ? JSON.parse(sb) : (typeof SEED_BRANDS !== 'undefined' ? SEED_BRANDS : []);

  const sc = localStorage.getItem('dvf_config');
  siteConfig = sc ? JSON.parse(sc) : (typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG : {});

  // Leer parámetros de la URL
  const params  = new URLSearchParams(window.location.search);
  currentBrand  = decodeURIComponent(params.get('brand') || '');
  currentCat    = params.get('cat') || '';

  applyConfig();
  renderBrandPage();
}

// ── Config ────────────────────────────────
function applyConfig() {
  const c = siteConfig;
  if (!c) return;
  const wa = `https://wa.me/${(c.whatsapp||'').replace(/\D/g,'')}`;
  const el = id => document.getElementById(id);
  if (el('footerSlogan')) el('footerSlogan').textContent = c.slogan || '';
  if (el('waFloat'))      el('waFloat').href = wa;
  if (el('modalWA'))      el('modalWA').href = wa;
}

// ── Renderizar página de marca ────────────
function renderBrandPage() {
  if (!currentBrand) { window.location.href = 'index.html'; return; }

  // Buscar datos de la marca
  const brandData = allBrands.find(b => b.nombre === currentBrand);

  // Hero
  const heroBg   = document.getElementById('brandHeroBg');
  const heroName  = document.getElementById('brandHeroName');
  const heroDesc  = document.getElementById('brandHeroDesc');
  const catLabel  = document.getElementById('brandCatLabel');

  if (heroName) heroName.textContent = currentBrand;
  if (catLabel) {
    const catText = currentCat === 'relojes' ? 'Colección de Relojes' : 'Colección de Perfumes';
    catLabel.innerHTML = `<span style="width:30px;height:1px;background:var(--gold);display:inline-block"></span> ${catText}`;
  }
  if (heroDesc && brandData?.descripcion) heroDesc.textContent = brandData.descripcion;

  // Imagen hero de marca
  const heroImg = brandData?.heroImagen || brandData?.imagen || (currentCat === 'relojes' ? 'images/hero-relojes.jpg' : 'images/hero-perfumes.jpg');
  if (heroBg) heroBg.style.backgroundImage = `url('${heroImg}')`;

  // Título del documento
  document.title = `${currentBrand} | DanielVFSite`;

  // Subtítulo y label productos
  const plbl = document.getElementById('brandProductsLabel');
  const pttl = document.getElementById('brandProductsTitle');
  if (plbl) plbl.textContent = currentCat === 'relojes' ? 'Colección de Relojes' : 'Colección de Perfumes';
  if (pttl) pttl.textContent = `${currentBrand}`;

  // Filtrar y renderizar productos
  const products = allProducts.filter(p =>
    p.marca === currentBrand && (!currentCat || p.categoria === currentCat)
  );

  const cnt = document.getElementById('brandCount');
  if (cnt) cnt.textContent = `${products.length} producto${products.length !== 1 ? 's' : ''}`;

  const grid = document.getElementById('brandProductsGrid');
  if (!grid) return;

  if (!products.length) {
    grid.innerHTML = `<div class="no-results"><i class="fas fa-box-open"></i><p>No hay productos registrados para esta marca aún.</p></div>`;
    return;
  }

  grid.innerHTML = products.map((p, i) => `
    <div class="product-card scroll-reveal" data-id="${p.id}" style="animation-delay:${(i%4)*80}ms">
      <div class="card-img-wrap">
        <img src="${p.imagen}" alt="${p.nombre}" loading="lazy"
             onerror="this.src='https://placehold.co/500x500/131313/c8a96e?text=${encodeURIComponent(p.nombre)}'">
        ${p.badge ? `<div class="card-badge">${p.badge}</div>` : ''}
        ${p.nuevo  ? `<div class="card-new">Nuevo</div>` : ''}
        <div class="card-overlay">
          <button class="overlay-btn" onclick="openModal('${p.id}');event.stopPropagation()">Ver Detalles</button>
        </div>
      </div>
      <div class="card-body">
        <div class="card-brand">${p.marca}</div>
        <div class="card-name">${p.nombre}</div>
        <div class="card-sub">${p.subcategoria||''}</div>
        <div class="card-footer">
          <div class="card-price">${p.precio||''}</div>
          <span class="card-action">Ver más →</span>
        </div>
      </div>
    </div>
  `).join('');

  // Click en tarjeta
  grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', () => openModal(card.dataset.id));
  });

  initScrollReveal();
}

// ── Modal ─────────────────────────────────
function initModal() {
  document.getElementById('modalClose')?.addEventListener('click', closeModal);
  document.getElementById('productModal')?.addEventListener('click', e => { if(e.target.id==='productModal') closeModal(); });
  document.addEventListener('keydown', e => { if(e.key==='Escape') closeModal(); });
}

function openModal(id) {
  const p = allProducts.find(x => x.id === id);
  if (!p) return;
  const el = eid => document.getElementById(eid);
  el('modalImg').src = p.imagen;
  el('modalImg').onerror = function(){ this.src=`https://placehold.co/500x500/131313/c8a96e?text=${encodeURIComponent(p.nombre)}`; };
  el('modalBrand').textContent = p.marca;
  el('modalName').textContent  = p.nombre;
  el('modalSub').textContent   = p.subcategoria||'';
  el('modalDesc').textContent  = p.descripcion||'';
  el('modalPrice').textContent = p.precio||'';
  const wa  = (siteConfig.whatsapp||'').replace(/\D/g,'');
  const msg = encodeURIComponent(`Hola, me interesa: ${p.nombre} (${p.marca}) — Precio: ${p.precio}`);
  const mwa = el('modalWA');
  if (mwa) mwa.href = wa ? `https://wa.me/${wa}?text=${msg}` : '#';
  el('productModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('productModal')?.classList.remove('open');
  document.body.style.overflow = '';
}

// ── Navbar scroll ─────────────────────────
function initNavbar() {
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 60));
}

// ── Hamburger ─────────────────────────────
function initHamburger() {
  const btn = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  btn?.addEventListener('click', () => {
    btn.classList.toggle('active'); menu.classList.toggle('open');
    document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
  });
  menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    btn.classList.remove('active'); menu.classList.remove('open'); document.body.style.overflow='';
  }));
}

// ── Scroll reveal ─────────────────────────
function initScrollReveal() {
  const items = document.querySelectorAll('.scroll-reveal:not(.revealed)');
  if (!items.length) return;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('revealed'); io.unobserve(e.target); } });
    }, {threshold:0.07});
    items.forEach(el => io.observe(el));
  } else { items.forEach(el => el.classList.add('revealed')); }
  setTimeout(() => document.querySelectorAll('.scroll-reveal:not(.revealed)').forEach(el=>el.classList.add('revealed')), 1200);
}
