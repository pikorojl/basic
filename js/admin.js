/* ════════════════════════════════════════
   DanielVFSite — admin.js
   Lógica del Panel de Administración
   ════════════════════════════════════════ */

// ── Estado ────────────────────────────────
let products = [];
let brands   = [];
let config   = {};
let tblCat   = 'todos';
let tblQuery = '';
let deleteTarget = null;
let deleteType   = null;

const DEFAULT_PASSWORD = 'admin2024';

// ── Init ──────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initLogin();
  initNav();
  initProductForm();
  initBrandForm();
  initDeleteModal();
  initTableSearch();
  initTableCatFilter();
  initConfigPage();
  document.getElementById('logoutBtn').addEventListener('click', logout);
});

// ── Login ─────────────────────────────────
function initLogin() {
  const btn   = document.getElementById('loginBtn');
  const input = document.getElementById('loginPass');
  const err   = document.getElementById('loginErr');
  const logo  = document.getElementById('loginLogo');

  if (logo && typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.nombre) {
    logo.innerHTML = `${SITE_CONFIG.nombre}<span>.</span>`;
  }

  const doLogin = () => {
    const pass     = localStorage.getItem('dvf_password') || DEFAULT_PASSWORD;
    if (input.value === pass) {
      document.getElementById('loginScreen').style.display = 'none';
      document.getElementById('adminApp').style.display    = 'block';
      loadData();
    } else {
      err.style.display = 'block';
      input.value = '';
      input.focus();
      setTimeout(() => err.style.display='none', 3000);
    }
  };
  btn.addEventListener('click', doLogin);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
}

function logout() {
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('adminApp').style.display    = 'none';
  document.getElementById('loginPass').value = '';
}

// ── Carga de datos ────────────────────────
function loadData() {
  const storedP = localStorage.getItem('dvf_products');
  products = storedP ? JSON.parse(storedP) : (typeof SEED_PRODUCTS !== 'undefined' ? [...SEED_PRODUCTS] : []);
  if (!storedP && products.length) localStorage.setItem('dvf_products', JSON.stringify(products));

  const storedB = localStorage.getItem('dvf_brands');
  brands = storedB ? JSON.parse(storedB) : (typeof SEED_BRANDS !== 'undefined' ? [...SEED_BRANDS] : []);

  // Migración: agregar campos nuevos si no existen
  if (storedB && typeof SEED_BRANDS !== 'undefined') {
    let migrated = false;
    brands = brands.map(b => {
      if (!('imagen' in b) || !('heroImagen' in b) || !('descripcion' in b)) {
        const seed = SEED_BRANDS.find(s => s.nombre === b.nombre);
        migrated = true;
        return { imagen:'', heroImagen:'', descripcion:'', ...b, ...(seed ? { descripcion: seed.descripcion } : {}) };
      }
      return b;
    });
    if (migrated) localStorage.setItem('dvf_brands', JSON.stringify(brands));
  }
  if (!storedB && brands.length) localStorage.setItem('dvf_brands', JSON.stringify(brands));

  const storedC = localStorage.getItem('dvf_config');
  config = storedC ? JSON.parse(storedC) : (typeof SITE_CONFIG !== 'undefined' ? {...SITE_CONFIG} : {});

  // Migración config: agregar campos nuevos
  if (storedC && typeof SITE_CONFIG !== 'undefined') {
    let cfgMig = false;
    const defaults = {
      catRelojesImg:'', catPerfumesImg:'', catRelojesTexto:'', catPerfumesTexto:'',
      heroSlides:[], splitSegundoVisible: false,
      nosotrosEtiqueta:'', nosotrosTitulo:'', nosotrosDesc1:'', nosotrosDesc2:'', nosotrosImagen:''
    };
    Object.keys(defaults).forEach(k => {
      if (!(k in config)) {
        config[k] = SITE_CONFIG[k] !== undefined ? SITE_CONFIG[k] : defaults[k];
        cfgMig = true;
      }
    });
    if (cfgMig) localStorage.setItem('dvf_config', JSON.stringify(config));
  }

  if (!storedC && config.nombre) localStorage.setItem('dvf_config', JSON.stringify(config));

  updateDashboard();
  renderProductsTable();
  renderBrandsGrid();
  loadConfigForm();
}


function saveProducts() { localStorage.setItem('dvf_products', JSON.stringify(products)); }
function saveBrands()   { localStorage.setItem('dvf_brands',   JSON.stringify(brands));   }
function saveConfigData(){ localStorage.setItem('dvf_config',   JSON.stringify(config));   }

// ── Navegación sidebar ────────────────────
function initNav() {
  document.querySelectorAll('[data-page]').forEach(link => {
    link.addEventListener('click', () => goPage(link.dataset.page));
  });
}
function goPage(page) {
  document.querySelectorAll('.admin-page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('[data-page]').forEach(l => l.classList.remove('active'));
  const pg = document.getElementById('page-' + page);
  if (pg) pg.classList.add('active');
  document.querySelectorAll(`[data-page="${page}"]`).forEach(l => l.classList.add('active'));
}

// ── Dashboard ─────────────────────────────
function updateDashboard() {
  document.getElementById('dsTotal').textContent    = products.length;
  document.getElementById('dsRelojes').textContent  = products.filter(p=>p.categoria==='relojes').length;
  document.getElementById('dsPerfumes').textContent = products.filter(p=>p.categoria==='perfumes').length;
  document.getElementById('dsMarcas').textContent   = brands.length;
}

// ── Tabla de productos ────────────────────
function initTableSearch() {
  document.getElementById('tblSearch').addEventListener('input', function() {
    tblQuery = this.value.toLowerCase().trim();
    renderProductsTable();
  });
}
function initTableCatFilter() {
  document.querySelectorAll('[data-tblcat]').forEach(btn => {
    btn.addEventListener('click', () => {
      tblCat = btn.dataset.tblcat;
      renderProductsTable();
    });
  });
}

function renderProductsTable() {
  const tbody  = document.getElementById('productsTableBody');
  let filtered = products.filter(p => {
    const matchCat = tblCat === 'todos' || p.categoria === tblCat;
    const matchQ   = !tblQuery || [p.nombre, p.marca, p.subcategoria].some(v => v && v.toLowerCase().includes(tblQuery));
    return matchCat && matchQ;
  });

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text2);padding:40px">No se encontraron productos</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(p => `
    <tr>
      <td><img class="tbl-img" src="${p.imagen}" alt="${p.nombre}" onerror="this.src='https://placehold.co/80x80/131313/c8a96e?text=img'"></td>
      <td class="tbl-name">${p.nombre}</td>
      <td>${p.marca}</td>
      <td><span class="tbl-cat ${p.categoria}">${p.categoria === 'relojes' ? '⌚ Reloj' : '💧 Perfume'}</span></td>
      <td style="color:var(--gold)">${p.precio || '—'}</td>
      <td style="text-align:center">${p.trending ? '⭐' : '—'}</td>
      <td>
        <div class="tbl-actions">
          <button class="tbl-action edit" title="Editar" onclick="editProduct('${p.id}')"><i class="fas fa-edit"></i></button>
          <button class="tbl-action del"  title="Eliminar" onclick="confirmDelete('product','${p.id}','${p.nombre}')"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
}

// ── Formulario de producto ────────────────
function initProductForm() {
  document.getElementById('btnNewProduct').addEventListener('click', openNewProduct);
  document.getElementById('productFormClose').addEventListener('click',  closeProductForm);
  document.getElementById('productFormCancel').addEventListener('click', closeProductForm);
  document.getElementById('productForm').addEventListener('submit', saveProduct);

  // Preview de imagen
  document.getElementById('pImgFile').addEventListener('change', function() {
    const file = this.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => showImgPreview(e.target.result);
    reader.readAsDataURL(file);
  });
  document.getElementById('pImgUrl').addEventListener('input', function() {
    if (this.value) showImgPreview(this.value);
  });
}

function showImgPreview(src) {
  const img  = document.getElementById('imgPreview');
  const txt  = document.getElementById('imgPreviewText');
  img.src    = src;
  img.style.display = 'block';
  txt.style.display = 'none';
}

function openNewProduct() {
  document.getElementById('productFormTitle').textContent = 'Nuevo Producto';
  document.getElementById('productForm').reset();
  document.getElementById('pId').value = '';
  document.getElementById('imgPreview').style.display = 'none';
  document.getElementById('imgPreviewText').style.display = 'block';
  updateBrandDatalist();
  openFModal('productFormModal');
  goPage('products');
}

function editProduct(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  document.getElementById('productFormTitle').textContent = 'Editar Producto';
  document.getElementById('pId').value        = p.id;
  document.getElementById('pNombre').value    = p.nombre   || '';
  document.getElementById('pMarca').value     = p.marca    || '';
  document.getElementById('pCategoria').value = p.categoria|| '';
  document.getElementById('pSubcat').value    = p.subcategoria || '';
  document.getElementById('pPrecio').value    = p.precio   || '';
  document.getElementById('pBadge').value     = p.badge    || '';
  document.getElementById('pDesc').value      = p.descripcion || '';
  document.getElementById('pImgUrl').value    = p.imagen   || '';
  document.getElementById('pTrending').checked = !!p.trending;
  document.getElementById('pNuevo').checked    = !!p.nuevo;
  if (p.imagen) showImgPreview(p.imagen);
  updateBrandDatalist();
  openFModal('productFormModal');
}

function saveProduct(e) {
  e.preventDefault();
  const id     = document.getElementById('pId').value;
  const imgFile = document.getElementById('pImgFile').files[0];
  const imgUrl  = document.getElementById('pImgUrl').value.trim();

  const buildProduct = (imageSrc) => {
    const data = {
      id:           id || 'p' + Date.now(),
      nombre:       document.getElementById('pNombre').value.trim(),
      marca:        document.getElementById('pMarca').value.trim(),
      categoria:    document.getElementById('pCategoria').value,
      subcategoria: document.getElementById('pSubcat').value.trim(),
      precio:       document.getElementById('pPrecio').value.trim(),
      badge:        document.getElementById('pBadge').value.trim(),
      descripcion:  document.getElementById('pDesc').value.trim(),
      imagen:       imageSrc || imgUrl || `https://placehold.co/500x500/131313/c8a96e?text=${encodeURIComponent(document.getElementById('pNombre').value.trim())}`,
      trending:     document.getElementById('pTrending').checked,
      nuevo:        document.getElementById('pNuevo').checked
    };
    if (id) {
      const idx = products.findIndex(x => x.id === id);
      if (idx >= 0) products[idx] = data;
    } else {
      products.push(data);
    }
    saveProducts();
    updateDashboard();
    renderProductsTable();
    closeFModal('productFormModal');
    showToast(id ? '✓ Producto actualizado' : '✓ Producto agregado');
  };

  if (imgFile) {
    const reader = new FileReader();
    reader.onload = e => buildProduct(e.target.result);
    reader.readAsDataURL(imgFile);
  } else {
    buildProduct(null);
  }
}

function closeProductForm() { closeFModal('productFormModal'); }

function updateBrandDatalist() {
  const dl = document.getElementById('brandList');
  dl.innerHTML = brands.map(b => `<option value="${b.nombre}">`).join('');
}

// ── Marcas ────────────────────────────────
function renderBrandsGrid() {
  const grid = document.getElementById('brandsGrid');
  if (!brands.length) {
    grid.innerHTML = `<p style="color:var(--text2);grid-column:1/-1">No hay marcas registradas.</p>`;
    return;
  }
  grid.innerHTML = brands.map(b => {
    const imgStyle = b.imagen
      ? `background-image:url('${b.imagen}');background-size:cover;background-position:center`
      : `background:var(--card2)`;
    const catIcon  = b.categoria === 'relojes' ? '⌚' : b.categoria === 'perfumes' ? '💧' : '⌚💧';
    return `
    <div style="background:var(--card);border:1px solid var(--border);overflow:hidden;position:relative">
      <div style="height:100px;${imgStyle};opacity:.6"></div>
      <div style="padding:14px 16px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
          <div>
            <div style="color:var(--white);font-weight:500;font-size:1rem">${b.nombre}</div>
            <div style="font-size:.68rem;color:var(--gold);margin-top:3px;text-transform:uppercase;letter-spacing:.15em">${catIcon} ${b.categoria}</div>
            ${b.descripcion ? `<div style="font-size:.72rem;color:var(--text2);margin-top:6px;line-height:1.4">${b.descripcion.substring(0,60)}${b.descripcion.length>60?'…':''}</div>` : ''}
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0">
            <button class="tbl-action edit" title="Editar" onclick="editBrand('${b.id}')"><i class="fas fa-edit"></i></button>
            <button class="tbl-action del"  title="Eliminar" onclick="confirmDelete('brand','${b.id}','${b.nombre}')"><i class="fas fa-trash"></i></button>
          </div>
        </div>
        <div style="margin-top:8px;font-size:.65rem;color:var(--text2)">
          ${b.imagen ? '<span style="color:#4caf50">✓ Imagen tarjeta</span>' : '<span style="color:#888">Sin imagen tarjeta</span>'}
          &nbsp;·&nbsp;
          ${b.heroImagen ? '<span style="color:#4caf50">✓ Imagen hero</span>' : '<span style="color:#888">Sin imagen hero</span>'}
        </div>
      </div>
    </div>`;
  }).join('');
}

function initBrandForm() {
  document.getElementById('btnNewBrand').addEventListener('click', openNewBrand);
  document.getElementById('brandFormClose').addEventListener('click',  closeBrandForm);
  document.getElementById('brandFormCancel').addEventListener('click', closeBrandForm);
  document.getElementById('brandForm').addEventListener('submit', saveBrand);
  // Preview imagen tarjeta
  document.getElementById('bImgFile')?.addEventListener('change', function() {
    if(!this.files[0]) return;
    const r=new FileReader(); r.onload=e=>showBrandPreview(e.target.result); r.readAsDataURL(this.files[0]);
  });
  document.getElementById('bImgUrl')?.addEventListener('input', function() {
    if(this.value) showBrandPreview(this.value);
  });
}
function showBrandPreview(src) {
  const img=document.getElementById('bImgPreview'); const txt=document.getElementById('bImgPreviewTxt');
  if(img){ img.src=src; img.style.display='block'; }
  if(txt) txt.style.display='none';
}
function openNewBrand() {
  document.getElementById('brandFormTitle').textContent = 'Nueva Marca';
  document.getElementById('brandForm').reset();
  document.getElementById('bId').value = '';
  const img=document.getElementById('bImgPreview'); if(img) img.style.display='none';
  const txt=document.getElementById('bImgPreviewTxt'); if(txt) txt.style.display='block';
  openFModal('brandFormModal');
}
function editBrand(id) {
  const b = brands.find(x => x.id === id);
  if (!b) return;
  document.getElementById('brandFormTitle').textContent = 'Editar Marca';
  document.getElementById('bId').value        = b.id;
  document.getElementById('bNombre').value    = b.nombre    || '';
  document.getElementById('bCategoria').value = b.categoria || '';
  if(document.getElementById('bDesc'))    document.getElementById('bDesc').value    = b.descripcion || '';
  if(document.getElementById('bImgUrl'))  document.getElementById('bImgUrl').value  = b.imagen      || '';
  if(document.getElementById('bHeroUrl')) document.getElementById('bHeroUrl').value = b.heroImagen  || '';
  if(b.imagen) showBrandPreview(b.imagen);
  openFModal('brandFormModal');
}
function saveBrand(e) {
  e.preventDefault();
  const id = document.getElementById('bId').value;
  const imgFile  = document.getElementById('bImgFile')?.files[0];
  const imgUrl   = document.getElementById('bImgUrl')?.value.trim();
  const heroFile = document.getElementById('bHeroFile')?.files[0];
  const heroUrl  = document.getElementById('bHeroUrl')?.value.trim();

  const build = (imageSrc, heroSrc) => {
    const data = {
      id:          id || 'b' + Date.now(),
      nombre:      document.getElementById('bNombre').value.trim(),
      categoria:   document.getElementById('bCategoria').value,
      descripcion: document.getElementById('bDesc')?.value.trim() || '',
      imagen:      imageSrc || imgUrl || '',
      heroImagen:  heroSrc  || heroUrl || ''
    };
    if (id) { const idx=brands.findIndex(x=>x.id===id); if(idx>=0) brands[idx]=data; }
    else brands.push(data);
    saveBrands(); renderBrandsGrid(); updateDashboard();
    closeFModal('brandFormModal');
    showToast(id ? '✓ Marca actualizada' : '✓ Marca agregada');
  };

  const read = (file, cb) => { const r=new FileReader(); r.onload=e=>cb(e.target.result); r.readAsDataURL(file); };
  if (imgFile && heroFile) { read(imgFile, i => read(heroFile, h => build(i, h))); }
  else if (imgFile)   { read(imgFile,  i => build(i, null)); }
  else if (heroFile)  { read(heroFile, h => build(null, h)); }
  else build(null, null);
}
function closeBrandForm() { closeFModal('brandFormModal'); }

// ── Eliminar ──────────────────────────────
function initDeleteModal() {
  document.getElementById('deleteCancelBtn').addEventListener('click',  () => closeFModal('deleteModal'));
  document.getElementById('deleteConfirmBtn').addEventListener('click', doDelete);
}
function confirmDelete(type, id, name) {
  deleteTarget = id;
  deleteType   = type;
  document.getElementById('deleteModalText').textContent = `¿Seguro que deseas eliminar "${name}"? Esta acción no se puede deshacer.`;
  openFModal('deleteModal');
}
function doDelete() {
  if (deleteType === 'product') {
    products = products.filter(p => p.id !== deleteTarget);
    saveProducts(); renderProductsTable();
  } else {
    brands = brands.filter(b => b.id !== deleteTarget);
    saveBrands(); renderBrandsGrid();
  }
  updateDashboard();
  closeFModal('deleteModal');
  showToast('✓ Eliminado correctamente');
}

// ── Configuración ─────────────────────────
function loadConfigForm() {
  const nf = (id, val) => { const el=document.getElementById(id); if(el) el.value=val||''; };
  const ck = (id, val) => { const el=document.getElementById(id); if(el) el.checked=(val===true||val==='true'); };
  nf('cfgNombre',  config.nombre);
  nf('cfgSlogan',  config.slogan);
  nf('cfgDir',     config.direccion);
  nf('cfgMarquee', config.marqueeMarcas);
  nf('cfgWa',      config.whatsapp);
  nf('cfgEmail',   config.email);
  nf('cfgIG',      config.instagram);
  nf('cfgFB',      config.facebook);
  // Paneles split
  nf('cfgCatRTxt', config.catRelojesTexto  || 'RELOJES');
  nf('cfgCatPTxt', config.catPerfumesTexto || 'PERFUMES');
  nf('cfgCat3Txt', config.cat3Texto);
  nf('cfgCat4Txt', config.cat4Texto);
  nf('cfgCatRUrl', config.catRelojesImg);
  nf('cfgCatPUrl', config.catPerfumesImg);
  nf('cfgCat3Url', config.cat3Img);
  nf('cfgCat4Url', config.cat4Img);
  ck('cfgSplitSegundo', config.splitSegundoVisible);
  ck('cfgSplitPanel3',  config.splitPanel3Visible);
  ck('cfgSplitPanel4',  config.splitPanel4Visible);
  // Nosotros
  nf('cfgNosEtq',    config.nosotrosEtiqueta);
  nf('cfgNosTit',    config.nosotrosTitulo);
  nf('cfgNosDesc1',  config.nosotrosDesc1);
  nf('cfgNosDesc2',  config.nosotrosDesc2);
  nf('cfgNosImgUrl', config.nosotrosImagen);
  // Categorías, menú y hero slides
  loadCategoriasAdmin();
  loadNavConfig();
  loadHeroSlides();
}

// ── Menú de Navegación ─────────────────────
function loadNavConfig() {
  const cbCat = document.getElementById('cfgNavCat');
  if (cbCat) cbCat.checked = config.navShowCatalogo !== false; // default true

  const container = document.getElementById('navCatsAdmin');
  if (!container) return;

  const cats = config.categorias || [
    {id:'relojes',nombre:'Relojes',icono:'fa-clock'},
    {id:'perfumes',nombre:'Perfumes',icono:'fa-spray-can'},
    {id:'cat3',nombre:'',icono:'fa-tag'},
    {id:'cat4',nombre:'',icono:'fa-tag'}
  ];
  const activeNavs = config.navCategorias || ['relojes', 'perfumes'];

  container.innerHTML = cats.map(c => `
    <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
      <input type="checkbox" class="nav-cat-cb" value="${c.id}" ${activeNavs.includes(c.id) ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--gold)">
      <span style="font-size:.85rem">${escHtml(c.nombre || `(Categoría: ${c.id})`)}</span>
    </label>
  `).join('');
}

function saveNavConfig() {
  config.navShowCatalogo = document.getElementById('cfgNavCat')?.checked !== false; // default true
  
  const selectedCats = [];
  document.querySelectorAll('.nav-cat-cb:checked').forEach(cb => {
    selectedCats.push(cb.value);
  });
  config.navCategorias = selectedCats;
  
  saveConfigData();
  showToast('✓ Configuración del menú guardada');
}

// ── Categorías ─────────────────────────────
function escHtml(str) { return String(str).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function loadCategoriasAdmin() {
  const container = document.getElementById('categoriasAdmin');
  if (!container) return;
  const cats = config.categorias || [
    {id:'relojes',nombre:'Relojes',icono:'fa-clock'},
    {id:'perfumes',nombre:'Perfumes',icono:'fa-spray-can'},
    {id:'cat3',nombre:'',icono:'fa-tag'},
    {id:'cat4',nombre:'',icono:'fa-tag'}
  ];
  container.innerHTML = cats.map((c,i) => `
    <div style="background:var(--card2);border:1px solid var(--border);padding:16px">
      <p style="font-size:.72rem;color:var(--gold);font-weight:600;text-transform:uppercase;letter-spacing:.1em;margin-bottom:12px">Categoría ${i+1}${i<2?' (requerida)':' (opcional)'}</p>
      <div class="form-g"><label>Nombre</label>
        <input type="text" id="catNom_${i}" value="${escHtml(c.nombre||'')}" placeholder="Ej: Relojes"></div>
      <div class="form-g"><label>ID interno</label>
        <input type="text" id="catId_${i}" value="${escHtml(c.id||'cat'+(i+1))}" style="color:var(--text2);font-size:.78rem" ${i<2?'readonly':''}></div>
    </div>`).join('');
  refreshPanelCatSelects(cats);
}

function refreshPanelCatSelects(cats) {
  const selMap = [
    ['cfgP1Cat', config.catRelojesCategoria  || 'relojes' ],
    ['cfgP2Cat', config.catPerfumesCategoria || 'perfumes'],
    ['cfgP3Cat', config.cat3Categoria        || 'cat3'    ],
    ['cfgP4Cat', config.cat4Categoria        || 'cat4'    ]
  ];
  selMap.forEach(([selId, val]) => {
    const sel = document.getElementById(selId);
    if (!sel) return;
    sel.innerHTML = cats.filter(c=>c.nombre).map(c=>`<option value="${c.id}"${c.id===val?' selected':''}>${c.nombre}</option>`).join('');
  });
  // Actualizar select de producto y marca
  ['pCategoria','bCategoria'].forEach(selId => {
    const sel = document.getElementById(selId);
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = '<option value="">— Selecciona —</option>' +
      cats.filter(c=>c.nombre).map(c=>`<option value="${c.id}"${c.id===cur?' selected':''}>${c.nombre}</option>`).join('');
  });
}

function saveCategorias() {
  const cats = [0,1,2,3].map(i => ({
    id:     document.getElementById(`catId_${i}`)?.value.trim() || `cat${i+1}`,
    nombre: document.getElementById(`catNom_${i}`)?.value.trim() || '',
    icono: (config.categorias?.[i]?.icono) || 'fa-tag'
  }));
  config.categorias = cats;
  saveConfigData();
  showToast('✓ Categorías guardadas');
  loadCategoriasAdmin();
}



// ── Hero Slides ───────────────────────────
function loadHeroSlides() {
  const container = document.getElementById('heroSlidesAdmin');
  if (!container) return;
  const slides = config.heroSlides || (typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG.heroSlides : []) || [];
  const labels = ['Slide 1 — Imagen', 'Slide 2 — Imagen', 'Slide 3 — Video', 'Slide 4 — Video'];
  const tipos  = ['imagen','imagen','video','video'];

  container.innerHTML = slides.map((s, i) => `
    <div style="background:var(--card2);border:1px solid var(--border);padding:18px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <p style="font-size:.78rem;color:var(--gold);font-weight:600;text-transform:uppercase;letter-spacing:.12em;margin:0">
          ${labels[i] || `Slide ${i+1}`}
        </p>
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:.82rem">
          <input type="checkbox" id="hsVisible_${i}" ${s.visible !== false ? 'checked' : ''}
            style="width:16px;height:16px;accent-color:var(--gold);cursor:pointer">
          <span style="color:${s.visible !== false ? 'var(--gold)' : 'var(--text2)'}" id="hsVisibleLabel_${i}">
            ${s.visible !== false ? 'Visible' : 'Oculto'}
          </span>
        </label>
      </div>
      <div class="config-form">
        <div class="form-g">
          <label>Tipo de contenido</label>
          <select id="hsTipo_${i}" onchange="toggleSlideType(${i})">
            <option value="imagen" ${s.tipo==='imagen'?'selected':''}>📷 Imagen</option>
            <option value="video"  ${s.tipo==='video' ?'selected':''}>🎬 Video MP4</option>
          </select>
        </div>
        <div class="form-g" id="hsImgGrp_${i}" style="${s.tipo==='video'?'display:none':''}">
          <label>Imagen (sube desde tu PC o pega URL)</label>
          <input type="file" id="hsFile_${i}" accept="image/*"
            style="background:var(--bg2);border:1px solid var(--border);padding:7px;color:var(--text2);width:100%;font-size:.76rem;margin-bottom:6px">
          <input type="url"  id="hsUrl_${i}"  value="${s.tipo==='imagen' ? (s.src||'') : ''}"
            placeholder="https://... (URL de imagen)"
            style="background:var(--bg2);border:1px solid var(--border);color:var(--text);padding:8px 12px;font-size:.8rem;width:100%;outline:none">
        </div>
        <div class="form-g" id="hsVidGrp_${i}" style="${s.tipo==='imagen'?'display:none':''}">
          <label>Video MP4 (sube desde tu PC o pega URL)</label>
          <input type="file" id="hsVidFile_${i}" accept="video/mp4,video/*"
            style="background:var(--bg2);border:1px solid var(--border);padding:7px;color:var(--text2);width:100%;font-size:.76rem;margin-bottom:6px">
          <input type="url"  id="hsVidUrl_${i}" value="${s.tipo==='video' ? (s.src||'') : ''}"
            placeholder="https://...video.mp4"
            style="background:var(--bg2);border:1px solid var(--border);color:var(--text);padding:8px 12px;font-size:.8rem;width:100%;outline:none">
          ${s.src && s.tipo==='video' ? `<p style="font-size:.68rem;color:#4caf50;margin-top:4px">✓ Video actual guardado</p>` : ''}
        </div>
        <div class="form-g"><label>Etiqueta pequeña (ej: Colección 2025)</label>
          <input type="text" id="hsEtq_${i}" value="${escHtml(s.etiqueta||'')}" placeholder="Colección 2025"></div>
        <div class="form-g"><label>Título principal (admite &lt;em&gt;texto en cursiva&lt;/em&gt;)</label>
          <input type="text" id="hsTit_${i}" value="${escHtml(s.titulo||'')}" placeholder="Precisión &amp; Elegancia"></div>
        <div class="form-g"><label>Descripción</label>
          <textarea id="hsDesc_${i}" style="min-height:55px">${escHtml(s.descripcion||'')}</textarea></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div class="form-g"><label>Texto del botón</label>
            <input type="text" id="hsBtn_${i}" value="${escHtml(s.btnTexto||'')}" placeholder="Ver Relojes"></div>
          <div class="form-g"><label>Categoría del botón</label>
            <select id="hsBtnCat_${i}">
              <option value="" ${!s.btnCat?'selected':''}>— Ninguna —</option>
              <option value="relojes"  ${s.btnCat==='relojes' ?'selected':''}>⌚ Relojes</option>
              <option value="perfumes" ${s.btnCat==='perfumes'?'selected':''}>💧 Perfumes</option>
            </select>
          </div>
        </div>
      </div>
    </div>`).join('');
}

function toggleSlideType(i) {
  const tipo = document.getElementById(`hsTipo_${i}`)?.value;
  document.getElementById(`hsImgGrp_${i}`).style.display = tipo==='imagen' ? '' : 'none';
  document.getElementById(`hsVidGrp_${i}`).style.display = tipo==='video'  ? '' : 'none';
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function saveHeroSlides() {
  const slides = config.heroSlides || [];
  const count  = slides.length;
  if (!count) { showToast('✗ No hay slides configurados','error'); return; }

  let pending = 0;
  let results = [...slides];

  const finish = () => {
    if (pending > 0) return;
    config.heroSlides = results;
    saveConfigData();
    showToast('✓ Slides del hero guardados');
  };

  slides.forEach((s, i) => {
    const tipo     = document.getElementById(`hsTipo_${i}`)?.value || s.tipo;
    const etiqueta = document.getElementById(`hsEtq_${i}`)?.value.trim() || '';
    const titulo   = document.getElementById(`hsTit_${i}`)?.value.trim() || '';
    const descripcion = document.getElementById(`hsDesc_${i}`)?.value.trim() || '';
    const btnTexto = document.getElementById(`hsBtn_${i}`)?.value.trim() || '';
    const btnCat   = document.getElementById(`hsBtnCat_${i}`)?.value || '';

    const urlField = tipo === 'video'
      ? document.getElementById(`hsVidUrl_${i}`)?.value.trim()
      : document.getElementById(`hsUrl_${i}`)?.value.trim();
    const fileInput = tipo === 'video'
      ? document.getElementById(`hsVidFile_${i}`)
      : document.getElementById(`hsFile_${i}`);
    const file = fileInput?.files[0];

    const base = { ...s, id: s.id || `h00${i+1}`, tipo, etiqueta, titulo, descripcion, btnTexto, btnCat,
      visible: document.getElementById(`hsVisible_${i}`)?.checked !== false };


    if (file) {
      pending++;
      const r = new FileReader();
      r.onload = e => {
        results[i] = { ...base, src: e.target.result };
        pending--;
        finish();
      };
      r.readAsDataURL(file);
    } else {
      results[i] = { ...base, src: urlField || s.src || '' };
    }
  });

  finish(); // en caso de que no haya archivos
}
function initConfigPage() {}

function saveConfig() {
  config.nombre    = document.getElementById('cfgNombre').value.trim();
  config.slogan    = document.getElementById('cfgSlogan').value.trim();
  config.direccion = document.getElementById('cfgDir').value.trim();
  config.marqueeMarcas = document.getElementById('cfgMarquee')?.value || '';
  config.whatsapp  = document.getElementById('cfgWa').value.trim();
  config.email     = document.getElementById('cfgEmail').value.trim();
  config.instagram = document.getElementById('cfgIG').value.trim();
  config.facebook  = document.getElementById('cfgFB').value.trim();
  config.catRelojesTexto  = document.getElementById('cfgCatRTxt')?.value.trim() || 'RELOJES';
  config.catPerfumesTexto = document.getElementById('cfgCatPTxt')?.value.trim() || 'PERFUMES';
  config.cat3Texto        = document.getElementById('cfgCat3Txt')?.value.trim() || '';
  config.cat4Texto        = document.getElementById('cfgCat4Txt')?.value.trim() || '';
  config.catRelojesCategoria  = document.getElementById('cfgP1Cat')?.value || 'relojes';
  config.catPerfumesCategoria = document.getElementById('cfgP2Cat')?.value || 'perfumes';
  config.cat3Categoria        = document.getElementById('cfgP3Cat')?.value || 'cat3';
  config.cat4Categoria        = document.getElementById('cfgP4Cat')?.value || 'cat4';
  // Paneles visibles
  config.splitSegundoVisible = document.getElementById('cfgSplitSegundo')?.checked || false;
  config.splitPanel3Visible  = document.getElementById('cfgSplitPanel3')?.checked  || false;
  config.splitPanel4Visible  = document.getElementById('cfgSplitPanel4')?.checked  || false;
  // Nosotros
  config.nosotrosEtiqueta = document.getElementById('cfgNosEtq')?.value.trim() || '';
  config.nosotrosTitulo   = document.getElementById('cfgNosTit')?.value.trim() || '';
  config.nosotrosDesc1    = document.getElementById('cfgNosDesc1')?.value.trim() || '';
  config.nosotrosDesc2    = document.getElementById('cfgNosDesc2')?.value.trim() || '';
  // Imagen nosotros
  const nosFile = document.getElementById('cfgNosImgFile')?.files[0];
  const nosUrl  = document.getElementById('cfgNosImgUrl')?.value.trim();
  if (nosFile) {
    const r = new FileReader();
    r.onload = e => { config.nosotrosImagen = e.target.result; };
    r.readAsDataURL(nosFile);
  } else if (nosUrl) {
    config.nosotrosImagen = nosUrl;
  }

  // Imagen split Relojes
  const rFile = document.getElementById('cfgCatRFile')?.files[0];
  const rUrl  = document.getElementById('cfgCatRUrl')?.value.trim();
  const pFile = document.getElementById('cfgCatPFile')?.files[0];
  const pUrl  = document.getElementById('cfgCatPUrl')?.value.trim();

  const finish = () => { saveConfigData(); showToast('✓ Configuración guardada'); };

  if (rFile || pFile) {
    const readFile = (file, cb) => { const r=new FileReader(); r.onload=e=>cb(e.target.result); r.readAsDataURL(file); };
    const done = {r:!rFile, p:!pFile};
    if (rFile) readFile(rFile, src => { config.catRelojesImg=src; done.r=true; if(done.r&&done.p) finish(); });
    else if (rUrl) { config.catRelojesImg=rUrl; done.r=true; }
    if (pFile) readFile(pFile, src => { config.catPerfumesImg=src; done.p=true; if(done.r&&done.p) finish(); });
    else if (pUrl) { config.catPerfumesImg=pUrl; done.p=true; }
    if (done.r && done.p) finish();
  } else {
    if (rUrl) config.catRelojesImg  = rUrl;
    if (pUrl) config.catPerfumesImg = pUrl;
    finish();
  }
}
function changePassword() {
  const old   = document.getElementById('cfgPassOld').value;
  const nw    = document.getElementById('cfgPassNew').value;
  const conf  = document.getElementById('cfgPassConfirm').value;
  const saved = localStorage.getItem('dvf_password') || DEFAULT_PASSWORD;
  if (old !== saved)   { showToast('✗ Contraseña actual incorrecta','error'); return; }
  if (nw !== conf)     { showToast('✗ Las contraseñas no coinciden','error'); return; }
  if (nw.length < 6)   { showToast('✗ Mínimo 6 caracteres','error'); return; }
  localStorage.setItem('dvf_password', nw);
  document.getElementById('cfgPassOld').value = '';
  document.getElementById('cfgPassNew').value = '';
  document.getElementById('cfgPassConfirm').value = '';
  showToast('✓ Contraseña cambiada correctamente');
}

// ── Exportar datos ────────────────────────
function exportData() {
  const js = `// ============================================================
//  DATOS DE PRODUCTOS — DanielVFSite
//  Exportado el: ${new Date().toLocaleString('es')}
//  Para agregar/editar productos usa el Panel de Administración
// ============================================================

const SEED_PRODUCTS = ${JSON.stringify(products, null, 2)};

const SEED_BRANDS = ${JSON.stringify(brands, null, 2)};

const SITE_CONFIG = ${JSON.stringify(config, null, 2)};
`;
  const blob = new Blob([js], { type: 'text/javascript' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = 'products.js';
  a.click();
  showToast('✓ Archivo products.js descargado');
}

function resetData() {
  if (!confirm('¿Seguro? Esto eliminará todos los cambios y restaurará los datos originales.')) return;
  localStorage.removeItem('dvf_products');
  localStorage.removeItem('dvf_brands');
  localStorage.removeItem('dvf_config');
  loadData();
  showToast('✓ Datos restaurados al original');
}

// ── Modal helpers ─────────────────────────
function openFModal(id)  { document.getElementById(id)?.classList.add('open');    document.body.style.overflow='hidden'; }
function closeFModal(id) { document.getElementById(id)?.classList.remove('open'); document.body.style.overflow=''; }
document.addEventListener('click', e => {
  ['productFormModal','brandFormModal','deleteModal'].forEach(id => {
    if (e.target.id === id) closeFModal(id);
  });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') ['productFormModal','brandFormModal','deleteModal'].forEach(closeFModal);
});

// ── Toast ─────────────────────────────────
function showToast(msg, type='') {
  const t = document.getElementById('toast');
  t.textContent  = msg;
  t.className    = 'toast' + (type ? ' ' + type : '');
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}
