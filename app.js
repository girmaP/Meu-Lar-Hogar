(function(){
const products = window.MEU_LAR_PRODUCTS || [];
const occasions = window.MEU_LAR_OCCASIONS || [];
const personalCats = window.MEU_LAR_PERSONAL_CATS || [];
const wa = window.MEU_LAR_WHATSAPP || '34698123456';
const fmt = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const read = (k, fallback) => {
  try { return JSON.parse(localStorage.getItem(k) || JSON.stringify(fallback)); }
  catch { return fallback; }
};
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const page = document.body.dataset.page;
const params = new URLSearchParams(location.search);
const state = {
  cart: read('meular_cart', []),
  wishlist: read('meular_wishlist', []),
  shop: {
    category: 'all',
    tag: '',
    max: 90,
    sort: 'featured',
    page: 1,
    q: params.get('q') || '',
    onlyWishlist: params.get('wishlist') === '1'
  },
  currentProductImage: 0,
  currentTab: 'descripcion'
};

const productTabContent = {
  descripcion: 'Una pieza pensada para regalar o disfrutar en casa con una estética cálida, serena y muy cuidada. En los artículos personalizados revisamos contigo cada detalle para que el resultado final se sienta realmente especial.',
  envios: 'Recogida en tienda en Ponte Caldelas o gestión del pedido por WhatsApp. Los personalizados suelen prepararse en 3 a 5 días laborables y los packs listos regalo salen con prioridad.',
  cuidados: 'Recomendamos limpieza suave, evitar productos abrasivos y seguir las indicaciones según material. Si tienes dudas sobre textil, cerámica o grabados, te ayudamos antes de comprar.',
  opiniones: '“Precioso, delicado y aún más bonito en persona.” · “Me ayudaron por WhatsApp y acerté con el regalo sin complicarme.” · “La personalización quedó fina y con mucho gusto.”'
};

function getProduct(id){ return products.find(p => p.id === id); }
function money(n){ return fmt.format(Number(n || 0)); }
function cartCount(){ return state.cart.reduce((a,b)=> a + Number(b.qty || 0), 0); }
function wishlistCount(){ return state.wishlist.length; }
function total(){ return state.cart.reduce((a, i)=> a + (((getProduct(i.id) || {}).price || 0) * i.qty), 0); }
function waLink(text){ return `https://wa.me/${wa}?text=${encodeURIComponent(text)}`; }
function slug(text){ return String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }
function logo(path, alt, cls = ''){ return `<img src="${path}" alt="${alt}" class="${cls}">`; }
function save(){
  write('meular_cart', state.cart);
  write('meular_wishlist', state.wishlist);
  syncCounts();
  renderCart();
  renderWishlist();
}
function syncCounts(){
  $$('.js-cart-count').forEach(el => el.textContent = cartCount());
  $$('.js-wish-count').forEach(el => el.textContent = wishlistCount());
  const empty = $('#wishlistEmptyCount');
  if (empty) empty.textContent = wishlistCount();
}
function showToast(text){
  const toast = $('#siteToast');
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 1800);
}
function productOptionsKey(options){ return JSON.stringify(options || {}); }

function toggleWish(id){
  if (state.wishlist.includes(id)) {
    state.wishlist = state.wishlist.filter(x => x !== id);
    showToast('Eliminado de favoritos');
  } else {
    state.wishlist = [...state.wishlist, id];
    showToast('Añadido a favoritos');
  }
  save();
  renderProductLists();
  if (page === 'producto') renderProductPage();
}
function addCart(id, qty = 1, options = {}){
  const key = productOptionsKey(options);
  const found = state.cart.find(item => item.id === id && productOptionsKey(item.options) === key);
  if (found) found.qty += qty;
  else state.cart.push({ id, qty, options });
  save();
  openPanel('#cartDrawer');
  showToast('Añadido al carrito');
}
function changeQty(index, delta){
  const item = state.cart[index];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart.splice(index, 1);
  save();
}
function removeCart(index){ state.cart.splice(index, 1); save(); }

function closePanels(){
  $$('.drawer,.search-panel,.mobile-panel').forEach(el => el.classList.remove('open'));
  document.body.classList.remove('body-lock');
}
function openPanel(selector){
  closePanels();
  const panel = $(selector);
  if (panel) panel.classList.add('open');
  document.body.classList.add('body-lock');
}

function injectChrome(){
  const active = slugName => page === slugName ? 'active' : '';
  document.body.insertAdjacentHTML('afterbegin', `
  <div class="loader" id="siteLoader" aria-hidden="true">
    <div class="loader-box">
      ${logo('public/brand/logo-ml-circular.png','Meu Lar logo oficial')}
      <div class="small">Preparando una experiencia más cálida</div>
    </div>
  </div>
  <header class="site-header" id="siteHeader">
    <div class="container header-shell">
      <a class="logo-link" href="index.html" aria-label="Meu Lar inicio">
        ${logo('public/brand/logo-horizontal-principal.png','Meu Lar decoración y regalos','header-brand-desktop')}
        ${logo('public/brand/logo-horizontal-principal.png','Meu Lar decoración y regalos','header-brand-tablet')}
        ${logo('public/brand/logo-horizontal-principal.png','Meu Lar decoración y regalos','header-brand-compact')}
        ${logo('public/brand/logo-horizontal-principal.png','Meu Lar decoración y regalos','header-brand-mobile')}
      </a>
      <nav class="main-nav">
        <a href="index.html" class="${active('inicio')}">Inicio</a>
        <a href="comprar.html" class="${active('comprar')}">Comprar</a>
        <a href="regalos.html" class="${active('regalos')}">Regalos</a>
        <a href="personalizados.html" class="${active('personalizados')}">Personalizados</a>
        <a href="nosotros.html" class="${active('nosotros')}">Nosotros</a>
        <a href="contacto.html" class="${active('contacto')}">Contacto</a>
      </nav>
      <div class="header-actions">
        <button class="icon-btn js-open-search" aria-label="Buscar"><span>⌕</span></button>
        <button class="icon-btn" id="wishBtn" aria-label="Favoritos">♡<span class="count js-wish-count">0</span></button>
        <button class="icon-btn" id="cartBtn" aria-label="Carrito">👜<span class="count js-cart-count">0</span></button>
        <a class="btn btn-secondary mini-wa" target="_blank" rel="noreferrer" href="${waLink('Hola, necesito ayuda con un regalo de Meu Lar.')}">WhatsApp</a>
        <button class="icon-btn hamburger" id="menuBtn" aria-label="Menú">☰</button>
      </div>
    </div>
  </header>
  <div class="search-panel" id="searchPanel"><div class="overlay"></div><div class="search-sheet">
    <div class="search-top"><h3>Buscar productos</h3><button class="icon-btn js-close" aria-label="Cerrar">✕</button></div>
    <div class="line"></div>
    <form id="searchForm" class="grid" style="gap:14px">
      <input class="input" id="searchInput" placeholder="Busca por nombre, categoría o detalle" value="${state.shop.q.replace(/"/g, '&quot;')}">
      <button class="btn btn-primary">Buscar</button>
    </form>
    <div id="searchResults" class="search-results"></div>
  </div></div>
  <div class="drawer" id="wishlistDrawer"><div class="overlay"></div><div class="drawer-sheet">
    <div class="search-top"><h3>Favoritos</h3><button class="icon-btn js-close" aria-label="Cerrar">✕</button></div>
    <div id="wishlistContent"></div>
  </div></div>
  <div class="drawer" id="cartDrawer"><div class="overlay"></div><div class="drawer-sheet">
    <div class="search-top"><h3>Tu carrito</h3><button class="icon-btn js-close" aria-label="Cerrar">✕</button></div>
    <div id="cartContent"></div>
  </div></div>
  <div class="mobile-panel" id="mobilePanel"><div class="overlay"></div><div class="mobile-sheet">
    <div class="search-top">${logo('public/brand/logo-horizontal-principal.png','Meu Lar tienda hogar Ponte Caldelas')}<button class="icon-btn js-close" aria-label="Cerrar">✕</button></div>
    <div class="line"></div>
    <nav class="grid mobile-nav" style="gap:10px">
      <a href="index.html">Inicio</a>
      <a href="comprar.html">Comprar</a>
      <a href="regalos.html">Regalos</a>
      <a href="personalizados.html">Personalizados</a>
      <a href="nosotros.html">Nosotros</a>
      <a href="contacto.html">Contacto</a>
    </nav>
    <div class="line"></div>
    <a class="btn btn-primary" target="_blank" rel="noreferrer" href="${waLink('Hola, me gustaría recibir ayuda para elegir un regalo de Meu Lar.')}">Hablar por WhatsApp</a>
  </div></div>
  <div class="floating-wa"><a target="_blank" rel="noreferrer" href="${waLink('Hola, ¿me ayudáis con mi regalo?')}">${logo('public/brand/logo-casa-corazon.png','Meu Lar logo oficial')}<div><strong>¿Te ayudamos con tu regalo?</strong><span>Respuesta rápida por WhatsApp</span></div></a></div>
  <div class="site-toast" id="siteToast"></div>
  `);

  if (page === 'producto') {
    document.body.insertAdjacentHTML('beforeend', `<div class="mobile-buybar"><a class="btn btn-secondary" target="_blank" rel="noreferrer" id="mobileWaBar" href="#">WhatsApp</a><button class="btn btn-primary" id="mobileAddBar">Comprar</button></div>`);
  }

  document.body.insertAdjacentHTML('beforeend', `
  <footer class="site-footer">
    <div class="inner footer-grid">
      <div class="footer-brand">
        <img src="public/brand/logo-horizontal-principal.png" alt="Meu Lar tienda hogar Ponte Caldelas">
        <p>Un espacio de decoración, hogar, regalo y personalizados pensado para comprar con calma y regalar con gusto.</p>
        <div class="pill">HOGAR · DECORACIÓN · REGALO</div>
      </div>
      <div class="footer-col"><h4>Explorar</h4><div class="footer-links"><a href="comprar.html">Catálogo general</a><a href="regalos.html">Ideas regalo</a><a href="personalizados.html">Encargos personalizados</a><a href="producto.html?id=pack-boda">Más vendido</a></div></div>
      <div class="footer-col"><h4>Contacto</h4><div class="footer-links"><a href="tel:+34698123456">+34 698 123 456</a><a href="mailto:meularhogar@gmail.com">meularhogar@gmail.com</a><a href="contacto.html">Avda. Pontevedra 7 · Ponte Caldelas</a><a target="_blank" rel="noreferrer" href="${waLink('Hola, necesito información sobre un pedido de Meu Lar.')}">WhatsApp</a></div></div>
      <div class="footer-col newsletter-mini"><img src="public/brand/logo-wordmark.png" alt="Meu Lar logo oficial"><h4>Inspírate con cada temporada</h4><p class="small">Novedades, ideas regalo y lanzamientos con estética cuidada.</p><form data-form class="footer-mini-form"><input class="input" required type="email" placeholder="Tu email"><button class="btn btn-primary">Unirme</button><div class="js-form-msg small"></div></form><div class="payment-row"><span>Visa</span><span>Mastercard</span><span>Bizum</span></div></div>
    </div>
    <div class="inner footer-bottom"><span>© Meu Lar · Ponte Caldelas, Galicia</span><span>Diseño cálido, atención humana y compra sencilla</span></div>
  </footer>`);
}

function initChromeEvents(){
  const header = $('#siteHeader');
  const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 22);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const hideLoader = () => {
    const loader = $('#siteLoader');
    if (!loader) return;
    loader.classList.remove('show');
    loader.setAttribute('aria-hidden', 'true');
  };
  // Fix loader blocking issue: hidden by default; only show briefly if manually enabled.
  requestAnimationFrame(() => setTimeout(hideLoader, 260));
  window.addEventListener('load', hideLoader, { once: true });

  $$('.js-close,.overlay').forEach(el => el.addEventListener('click', closePanels));
  $('#cartBtn')?.addEventListener('click', () => openPanel('#cartDrawer'));
  $('#wishBtn')?.addEventListener('click', () => openPanel('#wishlistDrawer'));
  $('#menuBtn')?.addEventListener('click', () => openPanel('#mobilePanel'));
  $('.js-open-search')?.addEventListener('click', () => {
    openPanel('#searchPanel');
    renderSearchResults($('#searchInput')?.value || '');
    $('#searchInput')?.focus();
  });
  $('#searchForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const q = $('#searchInput').value.trim();
    location.href = `comprar.html?q=${encodeURIComponent(q)}`;
  });
  $('#searchInput')?.addEventListener('input', e => renderSearchResults(e.target.value));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanels(); });
}

function cardMarkup(p, opts = {}){
  const wished = state.wishlist.includes(p.id);
  return `<article class="product-card card fade-up">
    <a class="product-media" href="producto.html?id=${p.id}">
      ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
      <img loading="lazy" src="${p.image}" alt="${p.name} Meu Lar">
    </a>
    <button class="wish-btn ${wished ? 'active' : ''}" data-wish="${p.id}" aria-label="Favorito">♡</button>
    <div class="product-copy">
      <div class="product-meta">${p.category} · ${p.sub || 'colección'}</div>
      <a class="product-name" href="producto.html?id=${p.id}">${p.name}</a>
      <div class="product-bottom">
        <div><strong class="price">${money(p.price)}</strong>${p.oldPrice ? `<span class="old-price">${money(p.oldPrice)}</span>` : ''}</div>
        <button class="btn btn-soft small-btn" data-add="${p.id}">${opts.quickText || 'Añadir'}</button>
      </div>
    </div>
  </article>`;
}

function renderList(selector, items, limit){
  const el = $(selector);
  if (!el) return;
  const list = limit ? items.slice(0, limit) : items;
  el.innerHTML = list.map(p => cardMarkup(p)).join('') || `<div class="card empty-state"><h3>No hay resultados</h3><p>Prueba con otra búsqueda o explora nuestras categorías.</p></div>`;
}
function renderProductLists(){
  if (page === 'inicio') {
    renderList('#favoritesGrid', products.slice(0,4), 4);
    renderList('#newGrid', [...products].sort((a,b)=> (b.oldPrice ? 1 : 0) - (a.oldPrice ? 1 : 0)).slice(0,4), 4);
  }
}

function filterProducts(){
  return products.filter(p => {
    const matchCategory = state.shop.category === 'all' || p.category === state.shop.category;
    const matchTag = !state.shop.tag || p.tags.includes(state.shop.tag);
    const matchPrice = p.price <= state.shop.max;
    const matchWish = !state.shop.onlyWishlist || state.wishlist.includes(p.id);
    const q = state.shop.q.trim().toLowerCase();
    const hay = [p.name, p.category, p.sub, ...(p.tags || [])].join(' ').toLowerCase();
    const matchQuery = !q || hay.includes(q);
    return matchCategory && matchTag && matchPrice && matchWish && matchQuery;
  }).sort((a,b) => {
    if (state.shop.sort === 'price-asc') return a.price - b.price;
    if (state.shop.sort === 'price-desc') return b.price - a.price;
    if (state.shop.sort === 'newest') return b.id.localeCompare(a.id);
    return (b.badge ? 1 : 0) - (a.badge ? 1 : 0);
  });
}

function renderShopPage(){
  if (page !== 'comprar') return;
  $('#shopSearch') && ($('#shopSearch').value = state.shop.q);
  const filtered = filterProducts();
  const perPage = 8;
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  state.shop.page = Math.min(state.shop.page, pages);
  const slice = filtered.slice((state.shop.page - 1) * perPage, state.shop.page * perPage);
  $('#shopGrid').innerHTML = slice.map(p => cardMarkup(p)).join('') || `<div class="card empty-state"><h3>No encontramos piezas con ese filtro</h3><p>Prueba otra categoría, elimina etiquetas o escríbenos por WhatsApp para ayudarte a elegir.</p><a class="btn btn-primary" target="_blank" rel="noreferrer" href="${waLink('Hola, me ayudáis a elegir un producto de Meu Lar?')}">Pedir ayuda</a></div>`;
  $('#resultCount').textContent = `${filtered.length} resultados${state.shop.onlyWishlist ? ' en favoritos' : ''}`;
  $('#rangeValue').textContent = `Hasta ${money(state.shop.max)}`;
  $('#pagination').innerHTML = Array.from({length: pages}, (_, i) => `<button class="page-btn ${i + 1 === state.shop.page ? 'active' : ''}" data-pagebtn="${i + 1}">${i + 1}</button>`).join('');
  $$('.tab').forEach(tab => tab.classList.toggle('active', tab.dataset.category === state.shop.category));
  $$('.tag').forEach(tag => tag.classList.toggle('active', tag.dataset.tag === state.shop.tag));
}

function renderGiftPage(){
  if (page !== 'regalos') return;
  const occEl = $('#giftOccasions');
  if (occEl) occEl.innerHTML = occasions.map(o => `
    <a class="occasion-link card fade-up" href="idea.html?slug=${encodeURIComponent(o.slug || slug(o.title))}">
      <img loading="lazy" src="${o.image}" alt="${o.title} en Meu Lar">
      <div class="occasion-copy">
        <div class="eyebrow">Encuentra la idea</div>
        <h3>${o.title}</h3>
        <p>${o.text}</p>
        <span class="btn btn-soft small-btn">Ver ideas →</span>
      </div>
    </a>`).join('');
  const budgetItems = [
    { title:'Hasta 15 €', text:'Detalles bonitos, velas, flores secas y pequeños regalos con encanto.', tag:'vela' },
    { title:'Hasta 30 €', text:'Tazas, textiles y piezas decorativas con mucha más presencia.', tag:'regalo' },
    { title:'Hasta 50 €', text:'Packs listos regalo y personalizados con mejor presentación.', tag:'pack' }
  ];
  $('#budgetIdeas').innerHTML = budgetItems.map(item => `<div class="budget-card card fade-up"><div class="eyebrow">Ideas por presupuesto</div><h3>${item.title}</h3><p>${item.text}</p><a class="btn btn-primary" href="comprar.html?q=${item.tag}">Descubrir</a></div>`).join('');
  const giftProducts = products.filter(p => ['regalos', 'personalizados', 'tazas'].includes(p.category)).slice(0, 6);
  $('#giftProducts').innerHTML = giftProducts.map(p => cardMarkup(p, { quickText: 'Regalar' })).join('');
}

function renderSearchResults(q){
  const target = $('#searchResults');
  if (!target) return;
  const query = String(q || '').trim().toLowerCase();
  if (!query) {
    target.innerHTML = `<div class="card" style="padding:18px"><p class="small">Busca por producto, categoría o ocasión. Ejemplos: vela, boda, bebé, taza, manta.</p></div>`;
    return;
  }
  const found = products.filter(p => [p.name, p.category, p.sub, ...(p.tags || [])].join(' ').toLowerCase().includes(query)).slice(0, 8);
  target.innerHTML = found.map(p => `<a class="card search-item" href="producto.html?id=${p.id}"><img src="${p.image}" alt="${p.name}"><div><strong>${p.name}</strong><div class="small">${p.category} · ${money(p.price)}</div></div></a>`).join('') || `<div class="card" style="padding:18px"><p>No encontramos resultados para “${q}”.</p></div>`;
}

function renderCart(){
  const el = $('#cartContent');
  if (!el) return;
  if (!state.cart.length) {
    el.innerHTML = `<div class="card empty-state"><h3>Tu carrito está vacío</h3><p>Añade piezas de decoración, aromas o regalos personalizados para verlas aquí.</p><a class="btn btn-primary" href="comprar.html">Ir a comprar</a></div>`;
    return;
  }
  el.innerHTML = `<div class="cart-items">${state.cart.map((item, index) => {
    const p = getProduct(item.id); if (!p) return '';
    const options = Object.entries(item.options || {}).filter(([,v]) => v).map(([k,v]) => `<span>${k}: ${v}</span>`).join(' · ');
    return `<div class="cart-item"><img src="${p.image}" alt="${p.name}"><div><h4>${p.name}</h4><div class="small">${options || p.sub || p.category}</div><strong class="price">${money(p.price)}</strong><div class="qty-row"><button class="qty-mini" data-cartminus="${index}">−</button><span>${item.qty}</span><button class="qty-mini" data-cartplus="${index}">+</button></div></div><button class="icon-btn" data-cartremove="${index}" aria-label="Eliminar">✕</button></div>`;
  }).join('')}</div><div class="line"></div><div class="cart-total"><strong>Subtotal</strong><strong>${money(total())}</strong></div><div style="display:grid;gap:12px;margin-top:16px"><a class="btn btn-primary" target="_blank" rel="noreferrer" href="${waLink(`Hola, quiero confirmar un pedido de Meu Lar por valor de ${money(total())}.`)}">Finalizar por WhatsApp</a><button class="btn btn-secondary js-close">Seguir comprando</button></div>`;
  $$('.js-close', el).forEach(btn => btn.addEventListener('click', closePanels));
}

function renderWishlist(){
  const el = $('#wishlistContent');
  if (!el) return;
  const items = state.wishlist.map(getProduct).filter(Boolean);
  if (!items.length) {
    el.innerHTML = `<div class="card empty-state"><h3>Todavía no has guardado favoritos</h3><p>Marca las piezas que más te gusten para tenerlas a mano y compararlas con calma.</p><a class="btn btn-primary" href="comprar.html">Descubrir productos</a></div>`;
    return;
  }
  el.innerHTML = `<div class="cart-items">${items.map(p => `<div class="cart-item"><img src="${p.image}" alt="${p.name}"><div><h4>${p.name}</h4><div class="small">${p.category}</div><strong class="price">${money(p.price)}</strong><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><a class="btn btn-soft small-btn" href="producto.html?id=${p.id}">Ver producto</a><button class="btn btn-primary small-btn" data-add="${p.id}">Añadir</button></div></div><button class="icon-btn" data-removewish="${p.id}" aria-label="Eliminar">✕</button></div>`).join('')}</div>`;
}

function getSelectedProductOptions(){
  const pick = id => $('#' + id)?.value || '';
  return {
    tamaño: pick('sizeSelect'),
    color: pick('colorSelect'),
    modelo: pick('modelSelect'),
    grabado: pick('engravingSelect'),
    nombre: pick('engravingText'),
    frase: pick('phraseText'),
    fecha: pick('dateText'),
    tipografía: pick('fontSelect'),
    colorDetalle: pick('detailColorSelect'),
    icono: pick('iconSelect'),
    notas: pick('notesText')
  };
}

function bindProductTabs(){
  $$('.tab-link').forEach(btn => btn.addEventListener('click', () => {
    state.currentTab = btn.dataset.tab;
    $$('.tab-link').forEach(b => b.classList.toggle('active', b === btn));
    $('#productTabContent').innerHTML = productTabContent[state.currentTab];
  }));
}
function bindThumbs(product){
  $$('.thumb').forEach(btn => btn.addEventListener('click', () => {
    state.currentProductImage = Number(btn.dataset.index || 0);
    $('#productMain').innerHTML = `<img src="${product.gallery[state.currentProductImage]}" alt="${product.name} Meu Lar">`;
    $$('.thumb').forEach(t => t.classList.toggle('active', t === btn));
  }));
}
function updateLivePreview(){
  const product = getProduct(params.get('id')) || products[0];
  const preview = $('#livePreviewText');
  const sub = $('#livePreviewMeta');
  if (!preview || !product) return;
  const options = getSelectedProductOptions();
  preview.textContent = options.nombre || options.frase || 'Tu personalización aquí';
  sub.textContent = [options.fecha, options.tipografía, options.icono].filter(Boolean).join(' · ') || 'Vista previa orientativa';
  const waBtn = $('#buyWhatsapp');
  const mobileWa = $('#mobileWaBar');
  const text = `Hola, me interesa ${product.name}.
Tamaño: ${options.tamaño || '-'}
Color: ${options.color || '-'}
Modelo: ${options.modelo || '-'}
Grabado: ${options.grabado || '-'}
Nombre: ${options.nombre || '-'}
Frase: ${options.frase || '-'}
Fecha: ${options.fecha || '-'}
Tipografía: ${options.tipografía || '-'}
Color detalle: ${options.colorDetalle || '-'}
Icono: ${options.icono || '-'}
Notas: ${options.notas || '-'};`;
  if (waBtn) waBtn.href = waLink(text);
  if (mobileWa) mobileWa.href = waLink(text);
}

function renderProductPage(){
  if (page !== 'producto') return;
  const product = getProduct(params.get('id')) || products[0];
  if (!product) return;
  document.title = `${product.name} | Meu Lar Hogar`;
  $('#productMain').innerHTML = `<img src="${product.gallery[state.currentProductImage] || product.image}" alt="${product.name} Meu Lar">`;
  $('#productThumbs').innerHTML = product.gallery.map((src, i) => `<button class="thumb card ${i === state.currentProductImage ? 'active' : ''}" data-index="${i}"><img src="${src}" alt="${product.name} vista ${i+1}"></button>`).join('');
  $('#productTitle').textContent = product.name;
  $('#productPrice').textContent = money(product.price);
  $('#productOld').textContent = product.oldPrice ? money(product.oldPrice) : '';
  $('#productDesc').textContent = product.description;
  $('#optionsGrid').innerHTML = `
    <select id="sizeSelect" class="input">${(product.sizes||['Único']).map(v=>`<option>${v}</option>`).join('')}</select>
    <select id="colorSelect" class="input">${(product.colors||['Natural']).map(v=>`<option>${v}</option>`).join('')}</select>
    <select id="modelSelect" class="input">${(product.models||['Único']).map(v=>`<option>${v}</option>`).join('')}</select>
    <select id="engravingSelect" class="input">${(product.engraving||['Sin grabado']).map(v=>`<option>${v}</option>`).join('')}</select>`;
  const productPanel = $('#productPanel');
  const livePreview = `<div class="live-preview card"><div class="eyebrow">Vista previa</div><div id="livePreviewText" class="preview-script">Tu personalización aquí</div><div id="livePreviewMeta" class="small">Vista previa orientativa</div></div>`;
  if (!$('#phraseText')) {
    productPanel.insertAdjacentHTML('beforeend', `
      <div class="line"></div>
      <div class="option-grid product-extra-fields">
        <input id="phraseText" class="input" placeholder="Frase corta">
        <input id="dateText" class="input" placeholder="Fecha especial">
        <select id="fontSelect" class="input"><option>Clásica</option><option>Caligráfica</option><option>Minimal</option></select>
        <select id="detailColorSelect" class="input"><option>Taupe</option><option>Nude</option><option>Marfil</option></select>
        <select id="iconSelect" class="input"><option>Sin icono</option><option>Corazón</option><option>Laurel</option><option>Estrella</option></select>
        <input id="imageUpload" class="input" type="file" accept="image/*">
      </div>
      ${livePreview}`);
  }
  $('#productBenefits').innerHTML = [
    'Más vendido', 'Hecho a mano', 'Edición limitada', 'Entrega estimada 3-5 días', 'Cambios fáciles', 'Atención por WhatsApp'
  ].map(t => `<div class="benefit-mini card">${t}</div>`).join('');
  $('#productFeatures').innerHTML = (product.features || []).concat(['Preparación cuidada', 'Packaging bonito', 'Compra segura']).map(item => `<div class="spec-row">${item}</div>`).join('');
  $('#productTabContent').innerHTML = productTabContent[state.currentTab];
  $('#relatedProducts').innerHTML = products.filter(p => p.id !== product.id).slice(0,4).map(p => cardMarkup(p)).join('');
  $('#reviewsStrip') && ($('#reviewsStrip').innerHTML = [
    'Acabado precioso y muy cuidado.',
    'Llegó listo para regalar y fue un acierto.',
    'La personalización quedó delicada y elegante.'
  ].map(t => `<div class="review-box card">“${t}”</div>`).join(''));

  bindThumbs(product);
  bindProductTabs();
  const qtyInput = $('#qtyValue');
  $$('.qty-btn').forEach(btn => btn.addEventListener('click', () => {
    const next = Number(qtyInput.value) + (btn.dataset.qty === 'plus' ? 1 : -1);
    qtyInput.value = Math.max(1, next);
  }));
  $('#addProduct')?.addEventListener('click', () => addCart(product.id, Number(qtyInput.value || 1), getSelectedProductOptions()));
  $('#mobileAddBar')?.addEventListener('click', () => addCart(product.id, Number(qtyInput.value || 1), getSelectedProductOptions()));
  ['sizeSelect','colorSelect','modelSelect','engravingSelect','engravingText','phraseText','dateText','fontSelect','detailColorSelect','iconSelect','notesText'].forEach(id => {
    $('#' + id)?.addEventListener('input', updateLivePreview);
    $('#' + id)?.addEventListener('change', updateLivePreview);
  });
  updateLivePreview();
}

function renderPersonalizadosPage(){
  if (page !== 'personalizados') return;
  $('#personalCats').innerHTML = personalCats.map(([title, image]) => `<article class="category-card card fade-up"><img loading="lazy" src="${image}" alt="${title} personalizados Meu Lar"><div class="overlay"><div class="eyebrow">Hecho a medida</div><h3>${title}</h3><a class="btn btn-soft small-btn" href="comprar.html?q=${encodeURIComponent(title)}">Ver opciones</a></div></article>`).join('');
  const insp = [...new Set(products.map(p => p.image).concat(products.flatMap(p => p.gallery || []).slice(0,6)))].slice(0,9);
  $('#inspGrid').innerHTML = insp.map(src => `<div class="card fade-up"><img loading="lazy" src="${src}" alt="Inspiración personalizada Meu Lar"></div>`).join('');
  const form = $('form[data-form]');
  const updateWa = () => {
    const data = ['nombre','email','telefono','tipo','evento','fecha','presupuesto','grabado','mensaje'].reduce((acc, id)=> ({...acc, [id]: $('#' + id)?.value || ''}), {});
    const msg = `Hola, quiero encargar un personalizado en Meu Lar.
Nombre: ${data.nombre}
Email: ${data.email}
Teléfono: ${data.telefono}
Tipo de producto: ${data.tipo}
Evento: ${data.evento}
Fecha de entrega: ${data.fecha}
Presupuesto: ${data.presupuesto}
Texto a grabar: ${data.grabado}
Mensaje extra: ${data.mensaje}`;
    $('#personalWa').href = waLink(msg);
  };
  form?.addEventListener('input', updateWa);
  updateWa();
}


function renderIdeaPage(){
  if (page !== 'idea') return;
  const slugParam = params.get('slug') || '';
  const occasion = occasions.find(o => (o.slug || slug(o.title)) === slugParam) || occasions[0];
  if (!occasion) return;
  document.title = `${occasion.title} | Meu Lar Hogar`;
  $('#ideaTitle').textContent = occasion.title;
  $('#ideaEyebrow').textContent = 'Ideas regalo por ocasión';
  $('#ideaText').textContent = occasion.text + ' Te recomendamos combinar piezas decorativas, aromas suaves y un toque personalizado para que el detalle se sienta todavía más especial.';
  $('#ideaImage').src = occasion.image;
  $('#ideaImage').alt = occasion.title + ' Meu Lar';
  $('#ideaShopLink').href = `comprar.html?q=${encodeURIComponent(occasion.tag || '')}`;
  $('#ideaWaLink').href = waLink(`Hola, quiero que me ayudéis con ideas de ${occasion.title.toLowerCase()} en Meu Lar.`);
  const items = products.filter(p => (p.tags||[]).includes(occasion.tag) || p.category === 'regalos' || p.category === 'personalizados').slice(0,6);
  $('#ideaProducts').innerHTML = items.map(p => cardMarkup(p, {quickText:'Añadir'})).join('');
}

function enhanceForms(){
  $$('form[data-form]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    const required = $$('[required]', form);
    const ok = required.every(input => String(input.value || '').trim());
    const msg = $('.js-form-msg', form);
    if (!ok) {
      if (msg) msg.textContent = 'Por favor, revisa los campos obligatorios.';
      return;
    }
    if (msg) msg.textContent = 'Gracias. Hemos recibido tu solicitud y te responderemos pronto.';
    form.reset();
  }));
}

function bindGlobalDelegation(){
  document.addEventListener('click', e => {
    const wish = e.target.closest('[data-wish]');
    if (wish) { e.preventDefault(); toggleWish(wish.dataset.wish); return; }
    const add = e.target.closest('[data-add]');
    if (add) { e.preventDefault(); addCart(add.dataset.add); return; }
    const rmWish = e.target.closest('[data-removewish]');
    if (rmWish) { e.preventDefault(); toggleWish(rmWish.dataset.removewish); return; }
    const pbtn = e.target.closest('[data-pagebtn]');
    if (pbtn) { state.shop.page = Number(pbtn.dataset.pagebtn); renderShopPage(); reveal();
initHeroVideo(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const minus = e.target.closest('[data-cartminus]');
    if (minus) { changeQty(Number(minus.dataset.cartminus), -1); return; }
    const plus = e.target.closest('[data-cartplus]');
    if (plus) { changeQty(Number(plus.dataset.cartplus), 1); return; }
    const rmCart = e.target.closest('[data-cartremove]');
    if (rmCart) { removeCart(Number(rmCart.dataset.cartremove)); return; }
  });
}

function initShopFilters(){
  if (page !== 'comprar') return;
  $$('.tab').forEach(tab => tab.addEventListener('click', () => { state.shop.category = tab.dataset.category; state.shop.page = 1; renderShopPage(); reveal();
initHeroVideo(); }));
  $$('.tag').forEach(tag => tag.addEventListener('click', e => { e.preventDefault(); state.shop.tag = tag.dataset.tag; state.shop.page = 1; renderShopPage(); reveal();
initHeroVideo(); }));
  $('#priceRange')?.addEventListener('input', e => { state.shop.max = Number(e.target.value); state.shop.page = 1; renderShopPage(); reveal();
initHeroVideo(); });
  $('#sortSelect')?.addEventListener('change', e => { state.shop.sort = e.target.value; renderShopPage(); reveal();
initHeroVideo(); });
  $('#shopSearch')?.addEventListener('input', e => { state.shop.q = e.target.value; state.shop.page = 1; renderShopPage(); reveal();
initHeroVideo(); });
}


function initHeroVideo(){
  const videos = $$('.hero-video-stage .hero-video');
  if (!videos.length) return;
  const dots = $$('.slider-dots span');
  let current = 0;
  let timer = null;

  const clearAll = () => videos.forEach(v => {
    v.pause();
    v.classList.remove('active');
    v.removeEventListener('ended', onEnded);
  });

  const scheduleFallback = (video) => {
    clearTimeout(timer);
    const wait = Math.max(3000, ((video.duration && Number.isFinite(video.duration)) ? video.duration * 1000 : 6000) + 250);
    timer = setTimeout(() => activate((current + 1) % videos.length), wait);
  };

  function onEnded(){ activate((current + 1) % videos.length); }

  function activate(next){
    clearAll();
    const video = videos[next];
    if (!video) return;
    video.classList.add('active');
    dots.forEach((d,i)=> d.classList.toggle('active', i === next));
    current = next;
    try { video.currentTime = 0; } catch(e) {}
    video.addEventListener('ended', onEnded, { once:true });
    const playPromise = video.play();
    if (playPromise && playPromise.catch) playPromise.catch(()=>{});
    scheduleFallback(video);
  }

  videos.forEach(v => {
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.autoplay = false;
    v.loop = false;
  });
  activate(0);
}

function reveal(){
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('in');
  }), { threshold: 0.14 });
  $$('.fade-up').forEach(el => observer.observe(el));
}

injectChrome();
initChromeEvents();
renderProductLists();
renderShopPage();
renderGiftPage();
renderProductPage();
renderPersonalizadosPage();
renderIdeaPage();
renderCart();
renderWishlist();
syncCounts();
enhanceForms();
bindGlobalDelegation();
initShopFilters();
reveal();
initHeroVideo();
if (state.shop.onlyWishlist) openPanel('#wishlistDrawer');
})();
