/* ════════════════════════════════════════
   DanielVFSite — main.js  (versión 2)
   ════════════════════════════════════════ */

let allProducts = [];
let allBrands   = [];
let siteConfig  = {};

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  loadData();
  initNavbar();
  initHamburger();
  initHeroSlider();
  initSplit();
  initModal();
  handleNavCatLinks();
  initScrollReveal();
  document.getElementById('yr').textContent = new Date().getFullYear();
});

// ── Carga de datos ────────────────────────
function loadData() {
  const sp = localStorage.getItem('dvf_products');
  allProducts = sp ? JSON.parse(sp) : (typeof SEED_PRODUCTS !== 'undefined' ? SEED_PRODUCTS : []);
  if (!sp && allProducts.length) localStorage.setItem('dvf_products', JSON.stringify(allProducts));

  const sb = localStorage.getItem('dvf_brands');
  allBrands = sb ? JSON.parse(sb) : (typeof SEED_BRANDS !== 'undefined' ? SEED_BRANDS : []);

  // Migración: si las marcas guardadas no tienen los campos nuevos, actualizarlos desde SEED_BRANDS
  if (sb && typeof SEED_BRANDS !== 'undefined') {
    let migrated = false;
    allBrands = allBrands.map(b => {
      if (!('imagen' in b) || !('heroImagen' in b) || !('descripcion' in b)) {
        const seed = SEED_BRANDS.find(s => s.nombre === b.nombre);
        migrated = true;
        return { imagen:'', heroImagen:'', descripcion:'', ...b, ...(seed ? { descripcion: seed.descripcion } : {}) };
      }
      return b;
    });
    if (migrated) localStorage.setItem('dvf_brands', JSON.stringify(allBrands));
  }
  if (!sb && allBrands.length) localStorage.setItem('dvf_brands', JSON.stringify(allBrands));

  const sc = localStorage.getItem('dvf_config');
  siteConfig = sc ? JSON.parse(sc) : (typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG : {});

  // Migración config: agregar campos nuevos
  if (sc && typeof SITE_CONFIG !== 'undefined') {
    let cfgMigrated = false;
    const newFields = {
      catRelojesImg:'', catPerfumesImg:'', catRelojesTexto:'', catPerfumesTexto:'',
      heroSlides:[], splitSegundoVisible: false,
      nosotrosEtiqueta:'', nosotrosTitulo:'', nosotrosDesc1:'', nosotrosDesc2:'', nosotrosImagen:''
    };
    Object.keys(newFields).forEach(k => {
      if (!(k in siteConfig)) {
        siteConfig[k] = SITE_CONFIG[k] !== undefined ? SITE_CONFIG[k] : newFields[k];
        cfgMigrated = true;
      }
    });
    if (cfgMigrated) localStorage.setItem('dvf_config', JSON.stringify(siteConfig));
  }
  if (!sc && siteConfig.nombre) localStorage.setItem('dvf_config', JSON.stringify(siteConfig));

  applyConfig();
  buildMarquee();
  applySplitImages();
  applySplitVisibility();
  applyNosotros();
  updateStats();
}


// ── Config ────────────────────────────
function applyConfig() {
  const c = siteConfig;
  if (!c) return;

  // ── Nombre del sitio ──────────────────
  const nombre = c.nombre || 'basic';
  document.title = `${nombre} | Relojes de Lujo`;
  // Nav logo (index.html)
  const navLogo = document.getElementById('navLogo');
  if (navLogo) navLogo.innerHTML = `${nombre}<span>.</span>`;
  // Footer logo (index.html)
  const ftLogo = document.getElementById('footerLogo');
  if (ftLogo) ftLogo.innerHTML = `${nombre}<span>.</span>`;
  // Preloader
  const preLogo = document.getElementById('preLogo');
  if (preLogo) preLogo.innerHTML = `${nombre}<span style="color:#c8a96e">.</span>`;

  // ── Contacto & redes ────────────────
  const wa = `https://wa.me/${(c.whatsapp||'').replace(/\D/g,'')}`;
  const set = (id, val) => { const el=document.getElementById(id); if(el) el.textContent=val; };
  const setHref = (id, val) => { const el=document.getElementById(id); if(el) el.href=val; };
  set('ctWa', c.whatsapp ? `+${c.whatsapp}` : '');
  set('ctEmail', c.email||'');
  set('ctDir', c.direccion||'');
  set('footerSlogan', c.slogan||'');
  setHref('waFloat', wa);
  ['linkIG','ftIG'].forEach(id => { const el=document.getElementById(id); if(el&&c.instagram) el.href=c.instagram; });
  ['linkFB','ftFB'].forEach(id => { const el=document.getElementById(id); if(el&&c.facebook)  el.href=c.facebook; });
  ['linkWA2','ftWA'].forEach(id => { const el=document.getElementById(id); if(el) el.href=wa; });
  const mwa = document.getElementById('modalWA'); if(mwa) mwa.href=wa;

  // ── Textos del split ────────────────
  const splitMap = [
    [1, c.catRelojesTexto], [2, c.catPerfumesTexto],
    [3, c.cat3Texto],        [4, c.cat4Texto]
  ];
  splitMap.forEach(([i, txt]) => {
    if (txt) { const el=document.getElementById(`splitTitle${i}`); if(el) el.textContent=txt; }
  });

  buildNavigation();
}

// ── Navegación Dinámica ────────────────
function buildNavigation() {
  const c = siteConfig;
  const navLinks = document.getElementById('navLinks');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!navLinks && !mobileMenu) return;

  const isBrandPage = window.location.pathname.includes('brand.html');
  const prefix = isBrandPage ? 'index.html' : '';
  
  let desktopHTML = '';
  let mobileHTML = '';

  // 1. Catálogo (Link principal)
  if (c.navShowCatalogo !== false) { // Default true
    desktopHTML += `<li><a href="${prefix}#catalogo">Catálogo</a></li>`;
    mobileHTML += `<a href="${prefix}#catalogo" class="mm-link">Catálogo</a>`;
  }

  // 2. Sublinks de categorías
  if (Array.isArray(c.navCategorias) && Array.isArray(c.categorias)) {
    c.navCategorias.forEach(catId => {
      const catObj = c.categorias.find(x => x.id === catId);
      if (catObj && catObj.nombre) {
        desktopHTML += `<li><a href="${prefix}#catalogo" data-cat="${catObj.id}">${catObj.nombre}</a></li>`;
        mobileHTML += `<a href="${prefix}#catalogo" class="mm-link" data-cat="${catObj.id}">${catObj.nombre}</a>`;
      }
    });
  }

  // 3. Nosotros y Contacto (Siempre visibles por defecto)
  desktopHTML += `
    <li><a href="${prefix}#nosotros">Nosotros</a></li>
    <li><a href="${prefix}#contacto">Contacto</a></li>
  `;
  mobileHTML += `
    <a href="${prefix}#nosotros" class="mm-link">Nosotros</a>
    <a href="${prefix}#contacto" class="mm-link">Contacto</a>
  `;

  if (navLinks) navLinks.innerHTML = desktopHTML;
  if (mobileMenu) mobileMenu.innerHTML = mobileHTML;

  // Re-enlazar eventos a los nuevos links generados dinámicamente
  document.querySelectorAll('a[href^="#"], a[href^="index.html#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      if (this.classList.contains('nav-logo')) return;
      const href = this.getAttribute('href');
      // Si estamos en brand y el link va al index, lo dejamos navegar normalmente
      if (isBrandPage && href.startsWith('index.html')) return;
      
      const targetId = href.split('#')[1];
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({ behavior: 'smooth' });
        // Si tiene data-cat, abrir esa categoría
        const cat = this.getAttribute('data-cat');
        if (cat && typeof showBrands === 'function') {
          setTimeout(() => showBrands(cat), 400); // Pequeño delay para que scrollee un poco primero
        }
      }
      
      // Cerrar menú móvil si está abierto
      const mm = document.getElementById('mobileMenu');
      const hamb = document.getElementById('hamburger');
      if (mm && mm.classList.contains('active')) {
        mm.classList.remove('active');
        if (hamb) hamb.classList.remove('active');
      }
    });
  });
}

// ── Visibilidad paneles del split ───────────
function applySplitVisibility() {
  const section = document.getElementById('splitSection');
  if (!section) return;
  const c = siteConfig;
  const isOn = v => v === true || v === 'true';
  const p2 = isOn(c.splitSegundoVisible);
  const p3 = isOn(c.splitPanel3Visible);
  const p4 = isOn(c.splitPanel4Visible);
  // Mostrar/ocultar paneles DOM
  const show = (id, vis) => { const el=document.getElementById(id); if(el) el.style.display = vis?'':'none'; };
  show('splitPanel2', p2);
  show('splitPanel3', p3);
  show('splitPanel4', p4);
  // Aplicar clase de modo
  section.className = section.className.replace(/\bmode-\d\b/g,'').trim();
  const count = 1 + (p2?1:0) + (p3?1:0) + (p4?1:0);
  section.classList.add(`mode-${count}`);
}

// ── Sección Nosotros ──────────────────
function applyNosotros() {
  const c = siteConfig;
  const setTxt = (id, val) => { const el=document.getElementById(id); if(el && val) el.textContent = val; };
  setTxt('nosotrosLabel', c.nosotrosEtiqueta);
  if (c.nosotrosTitulo) {
    const el = document.getElementById('nosotrosTitulo');
    if (el) el.innerHTML = c.nosotrosTitulo;
  }
  setTxt('nosotrosDesc1', c.nosotrosDesc1);
  setTxt('nosotrosDesc2', c.nosotrosDesc2);
  if (c.nosotrosImagen) {
    const img = document.getElementById('nosotrosImg');
    if (img) img.src = c.nosotrosImagen;
  }
}

// ── Imágenes del split ─────────────────
function applySplitImages() {
  const c = siteConfig;
  const imgs = [
    [1, c.catRelojesImg], [2, c.catPerfumesImg],
    [3, c.cat3Img],        [4, c.cat4Img]
  ];
  imgs.forEach(([i, src]) => {
    if (src) {
      const el = document.getElementById(`splitBg${i}`);
      if (el) el.style.backgroundImage = `url('${src}')`;
    }
  });
}

// ── Marquee ───────────────────────────────
function buildMarquee() {
  const track = document.getElementById('marqueeTrack');
  if (!track) return;
  
  let names = [];
  if (siteConfig.marqueeMarcas && siteConfig.marqueeMarcas.trim() !== '') {
    names = siteConfig.marqueeMarcas.split(',').map(s => s.trim()).filter(s => s);
  } else {
    names = allBrands.map(b => b.nombre);
  }
  
  // Si no hay marcas, ocultar la sección
  const sec = document.getElementById('marcas');
  if (!names.length) {
    if (sec) sec.style.display = 'none';
    return;
  }
  if (sec) sec.style.display = '';

  const doubled = [...names, ...names, ...names]; // triplicar para asegurar el loop
  track.innerHTML = doubled.map(n =>
    `<div class="brand-item"><span class="brand-name">${n}</span><span class="brand-sep">·</span></div>`
  ).join('');
}

// ── Split diagonal ────────────────────────
function initSplit() {
  const section = document.getElementById('splitSection');
  if (!section) return;

  // Mapeo panel → categoría
  const c = siteConfig;
  const catMap = [
    { id:'splitPanel1', cat: c.catRelojesCategoria || 'relojes' },
    { id:'splitPanel2', cat: c.catPerfumesCategoria|| 'perfumes'},
    { id:'splitPanel3', cat: c.cat3Categoria       || 'cat3'   },
    { id:'splitPanel4', cat: c.cat4Categoria       || 'cat4'   }
  ];

  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  catMap.forEach(({ id, cat }, idx) => {
    const panel = document.getElementById(id);
    if (!panel) return;
    const n = idx + 1;

    // Click → mostrar marcas
    panel.addEventListener('click', () => {
      if (!panel.classList.contains('hp-active')) {
        showBrands(cat);
      }
    });

    // Hover (desktop)
    if (!isTouch) {
      panel.addEventListener('mouseenter', () => {
        section.className = section.className.replace(/\bhp\d\b/g,'').trim();
        section.classList.add(`hp${n}`);
      });
      panel.addEventListener('mouseleave', () => {
        section.className = section.className.replace(/\bhp\d\b/g,'').trim();
      });
    } else {
      // Touch → primer toque activa efecto, segundo toque navega
      panel.addEventListener('touchstart', () => {
        const alreadyActive = section.classList.contains(`hp${n}`);
        section.className = section.className.replace(/\bhp\d\b/g,'').trim();
        if (!alreadyActive) {
          section.classList.add(`hp${n}`);
          panel.classList.add('hp-active');
          if (navigator.vibrate) navigator.vibrate(8);
        } else {
          panel.classList.remove('hp-active');
          showBrands(cat);
        }
      }, { passive: true });
    }
  });

  document.getElementById('backToSplit')?.addEventListener('click', hideBrands);
}

function showBrands(cat) {
  const sec  = document.getElementById('brandSection');
  const grid = document.getElementById('brandGrid');
  const lbl  = document.getElementById('brandSectionLabel');
  const ttl  = document.getElementById('brandSectionTitle');
  if (!sec || !grid) return;

  // Buscar nombre de la categoría en la configuración dinámica
  const cats = siteConfig.categorias || [
    {id:'relojes', nombre:'Relojes'}, {id:'perfumes', nombre:'Perfumes'}
  ];
  const catObj = cats.find(c => c.id === cat);
  const catName = catObj ? catObj.nombre : cat;

  const catBrands = allBrands.filter(b => b.categoria === cat || b.categoria === 'ambas');
  const brandsWithProds = [...new Set(allProducts.filter(p => p.categoria === cat).map(p => p.marca))];
  const display = catBrands.length ? catBrands : brandsWithProds.map(n => ({ id:n, nombre:n, categoria:cat }));

  if (lbl) lbl.textContent = `Colección de ${catName}`;
  if (ttl) ttl.textContent = `Marcas de ${catName}`;

  grid.innerHTML = display.map(b => {
    const bg = b.imagen
      ? `background-image:url('${b.imagen}')`
      : `background-color:#1a1a1a`;
    return `
      <div class="brand-card" onclick="goToBrand('${encodeURIComponent(b.nombre)}','${cat}')">
        <div class="brand-card-bg" style="${bg}"></div>
        <div class="brand-card-overlay"></div>
        <div class="brand-card-body">
          <div class="brand-card-cat">${catName}</div>
          <div class="brand-card-name">${b.nombre}</div>
          <div class="brand-card-cta">Ver colección <i class="fas fa-arrow-right"></i></div>
        </div>
      </div>`;
  }).join('');

  sec.classList.add('visible');
  // Esperar que el elemento sea visible antes de hacer scroll
  requestAnimationFrame(() => {
    setTimeout(() => sec.scrollIntoView({ behavior:'smooth', block:'start' }), 100);
  });
}


function hideBrands() {
  const sec = document.getElementById('brandSection');
  if (sec) sec.classList.remove('visible');
  document.getElementById('splitSection')?.scrollIntoView({ behavior:'smooth', block:'start' });
}

function goToBrand(brand, cat) {
  window.location.href = `brand.html?brand=${brand}&cat=${cat}`;
}

// ── Nav links hacia catálogo ──────────────
function handleNavCatLinks() {
  document.querySelectorAll('[data-cat]').forEach(link => {
    link.addEventListener('click', () => {
      const cat = link.dataset.cat;
      if (cat) setTimeout(() => showBrands(cat), 350);
    });
  });
}

// ── Hero Slider ───────────────────────────
function buildHeroSlides() {
  const wrapper = document.getElementById('heroWrapper');
  if (!wrapper) return;
  const allSlides = (siteConfig.heroSlides && siteConfig.heroSlides.length)
    ? siteConfig.heroSlides
    : (typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.heroSlides ? SITE_CONFIG.heroSlides : []);

  // Solo mostrar los slides marcados como visibles (visible !== false)
  const slides = allSlides.filter(s => s.visible !== false);

  if (!slides.length) return;


  wrapper.innerHTML = slides.map(s => {
    // Fondo: imagen o video
    let bgHtml = '';
    if (s.tipo === 'video' && s.src) {
      bgHtml = `<video class="hero-video" autoplay muted loop playsinline>
        <source src="${s.src}" type="video/mp4">
      </video>`;
    } else {
      const imgSrc = s.src || '';
      const bgStyle = imgSrc
        ? `background-image:url('${imgSrc}');background-color:#0f0f0f`
        : `background:linear-gradient(135deg,#0c0c0c 0%,#1a1510 100%)`;
      bgHtml = `<div class="hero-bg" style="${bgStyle}"></div>`;
    }

    // Botón
    const btnHtml = s.btnTexto
      ? `<div class="hero-btns">
           <a href="#catalogo" class="btn${s.btnCat ? '' : ' btn-solid'}" ${s.btnCat ? `data-cat="${s.btnCat}"` : ''}>
             <span>${s.btnTexto}</span> <i class="fas fa-arrow-right"></i>
           </a>
         </div>`
      : '';

    return `
      <div class="swiper-slide hero-slide">
        ${bgHtml}
        <div class="hero-overlay"></div>
        <div class="hero-content">
          ${s.etiqueta ? `<div class="hero-label">${s.etiqueta}</div>` : ''}
          <h1 class="hero-title">${s.titulo || ''}</h1>
          ${s.descripcion ? `<p class="hero-desc">${s.descripcion}</p>` : ''}
          ${btnHtml}
        </div>
      </div>`;
  }).join('');
}

function initHeroSlider() {
  buildHeroSlides(); // Construir slides primero
  const swiper = new Swiper('.swiper-hero', {
    loop: true,
    autoplay: { delay: 7000, disableOnInteraction: false },
    speed: 1200,
    effect: 'fade',
    pagination: { el: '.swiper-pagination', clickable: true },
    on: {
      // Pausa videos al cambiar slide
      slideChangeTransitionStart() {
        document.querySelectorAll('.hero-video').forEach(v => { try { v.pause(); } catch(e){} });
      },
      // Reanuda video en el slide activo
      slideChangeTransitionEnd() {
        const activeSlide = this.slides[this.activeIndex];
        const vid = activeSlide?.querySelector('.hero-video');
        if (vid) vid.play().catch(() => {});
      }
    }
  });
  // Enlazar data-cat de botones en slides dinámicos
  document.querySelectorAll('.swiper-hero [data-cat]').forEach(link => {
    link.addEventListener('click', () => {
      const cat = link.dataset.cat;
      if (cat) setTimeout(() => showBrands(cat), 350);
    });
  });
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
    btn.classList.toggle('active');
    menu.classList.toggle('open');
    document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
  });
  menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    btn.classList.remove('active'); menu.classList.remove('open'); document.body.style.overflow='';
  }));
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
  document.getElementById('modalImg').src = p.imagen;
  document.getElementById('modalImg').onerror = function(){ this.src=`https://placehold.co/500x500/131313/c8a96e?text=${encodeURIComponent(p.nombre)}`; };
  document.getElementById('modalBrand').textContent = p.marca;
  document.getElementById('modalName').textContent  = p.nombre;
  document.getElementById('modalSub').textContent   = p.subcategoria||'';
  document.getElementById('modalDesc').textContent  = p.descripcion||'';
  document.getElementById('modalPrice').textContent = p.precio||'';
  const wa  = (siteConfig.whatsapp||'').replace(/\D/g,'');
  const msg = encodeURIComponent(`Hola, me interesa: ${p.nombre} (${p.marca}) — Precio: ${p.precio}`);
  const mwa = document.getElementById('modalWA');
  if (mwa) mwa.href = wa ? `https://wa.me/${wa}?text=${msg}` : '#';
  document.getElementById('productModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('productModal')?.classList.remove('open');
  document.body.style.overflow = '';
}

// ── Scroll reveal ─────────────────────────
function initScrollReveal() {
  const run = () => {
    const items = document.querySelectorAll('.scroll-reveal:not(.revealed)');
    if (!items.length) return;
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('revealed'); io.unobserve(e.target); } });
      }, {threshold:0.07, rootMargin:'0px 0px -30px 0px'});
      items.forEach(el => io.observe(el));
    } else {
      items.forEach(el => el.classList.add('revealed'));
    }
    setTimeout(() => document.querySelectorAll('.scroll-reveal:not(.revealed)').forEach(el=>el.classList.add('revealed')), 1200);
  };
  run();
}

// ── Preloader ─────────────────────────────
function initPreloader() {
  const hide = () => {
    const pre = document.getElementById('preloader');
    if (pre) { pre.style.opacity='0'; pre.style.transition='opacity .6s'; setTimeout(()=>{ if(pre.parentNode) pre.remove(); },700); }
  };
  if (document.readyState==='complete') setTimeout(hide,1500);
  else { window.addEventListener('load',()=>setTimeout(hide,1200)); setTimeout(hide,2500); }
}

// ── Estadísticas ──────────────────────────
function updateStats() {
  const bc = new Set(allProducts.map(p=>p.marca)).size;
  setTimeout(()=>{ animateCount('statProds',allProducts.length); animateCount('statBrands',bc); },300);
}
function animateCount(id,target) {
  const el=document.getElementById(id); if(!el) return;
  let n=0; const step=Math.ceil(target/40);
  const t=setInterval(()=>{ n=Math.min(n+step,target); el.textContent=n; if(n>=target) clearInterval(t); },40);
}

// ── Formulario de contacto ────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('contactForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const msg = document.getElementById('formMsg');
    msg.className='form-msg success';
    msg.textContent='✓ Mensaje enviado. ¡Nos pondremos en contacto pronto!';
    e.target.reset();
    setTimeout(()=>{ msg.className='form-msg'; },5000);
  });
});
