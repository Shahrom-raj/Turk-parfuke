/* Türk Stili — App logic */

// ===== Storage helpers =====
function getCart() {
  try {
    return JSON.parse(localStorage.getItem('ts_cart') || '[]');
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem('ts_cart', JSON.stringify(cart));
  updateCartCount();
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('ts_user') || 'null');
  } catch {
    return null;
  }
}

function saveUser(user) {
  localStorage.setItem('ts_user', JSON.stringify(user));
}

function getOrders() {
  try {
    return JSON.parse(localStorage.getItem('ts_orders') || '[]');
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem('ts_orders', JSON.stringify(orders));
}

// ===== Cart =====
function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const el = document.getElementById('cartCount');
  if (el) el.textContent = count;
}

function addToCart(productId, qty = 1) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(i => i.id === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: productId, qty });
  }
  saveCart(cart);
  showToast(`«${product.title}» добавлен в корзину`);
}

function removeFromCart(productId) {
  let cart = getCart().filter(i => i.id !== productId);
  saveCart(cart);
}

function setCartQty(productId, qty) {
  const cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  if (qty <= 0) {
    removeFromCart(productId);
  } else {
    item.qty = qty;
    saveCart(cart);
  }
}

function getCartTotal() {
  const cart = getCart();
  return cart.reduce((sum, item) => {
    const p = PRODUCTS.find(pr => pr.id === item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
}

// ===== Toast =====
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ===== Header =====
function initHeader() {
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const searchToggle = document.getElementById('searchToggle');
  const searchBar = document.getElementById('searchBar');
  const searchInput = document.getElementById('searchInput');

  if (burger && nav) {
    burger.addEventListener('click', () => nav.classList.toggle('open'));
  }

  if (searchToggle && searchBar) {
    searchToggle.addEventListener('click', () => {
      searchBar.classList.toggle('open');
      if (searchBar.classList.contains('open') && searchInput) {
        searchInput.focus();
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = searchInput.value.trim();
        if (q) {
          window.location.href = `catalog.html?q=${encodeURIComponent(q)}`;
        }
      }
    });
  }

  // Highlight active nav
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// ===== Product cards =====
function formatPrice(n) {
  return new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
}

function productCardHTML(p) {
  return `
    <article class="product-card" data-id="${p.id}">
      <div class="product-image">
        ${p.emoji}
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
      </div>
      <div class="product-body">
        <span class="product-cat">${p.categoryLabel}</span>
        <h3 class="product-title"><a href="product.html?id=${p.id}">${p.title}</a></h3>
        <div class="product-price">
          ${formatPrice(p.price)}
          ${p.oldPrice ? `<span class="old">${formatPrice(p.oldPrice)}</span>` : ''}
        </div>
        <div class="product-actions">
          <button class="btn btn-primary btn-sm" onclick="addToCart(${p.id})">В корзину</button>
          <a href="product.html?id=${p.id}" class="btn btn-outline btn-sm">Подробнее</a>
        </div>
      </div>
    </article>
  `;
}

function renderFeaturedProducts() {
  const el = document.getElementById('featuredProducts');
  if (!el) return;
  const featured = PRODUCTS.filter(p => p.badge === 'Хит' || p.badge === 'Новинка').slice(0, 8);
  el.innerHTML = featured.map(productCardHTML).join('');
}

// ===== Catalog =====
function getUrlParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function renderCatalog() {
  const grid = document.getElementById('catalogGrid');
  const countEl = document.getElementById('resultsCount');
  if (!grid) return;

  let list = [...PRODUCTS];
  const cat = getUrlParam('cat');
  const q = getUrlParam('q');
  const sort = document.getElementById('sortSelect')?.value || 'default';

  // Category filter
  if (cat && cat !== 'all') {
    list = list.filter(p => p.category === cat);
  }

  // Search
  if (q) {
    const lower = q.toLowerCase();
    list = list.filter(p =>
      p.title.toLowerCase().includes(lower) ||
      p.desc.toLowerCase().includes(lower) ||
      p.tags.some(t => t.includes(lower)) ||
      p.categoryLabel.toLowerCase().includes(lower)
    );
  }

  // Checkbox filters
  const checkedCats = [...document.querySelectorAll('.filter-cat:checked')].map(c => c.value);
  if (checkedCats.length) {
    list = list.filter(p => checkedCats.includes(p.category));
  }

  // Sort
  if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  else if (sort === 'name') list.sort((a, b) => a.title.localeCompare(b.title, 'ru'));

  if (countEl) {
    countEl.textContent = `Найдено: ${list.length}`;
  }

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="emoji">🔍</div>
        <h3>Ничего не найдено</h3>
        <p>Попробуйте изменить фильтры или поисковый запрос</p>
      </div>
    `;
  } else {
    grid.innerHTML = list.map(productCardHTML).join('');
  }

  // Update page title if category
  const titleEl = document.getElementById('catalogTitle');
  if (titleEl) {
    if (q) {
      titleEl.textContent = `Поиск: «${q}»`;
    } else if (cat) {
      const c = CATEGORIES.find(x => x.id === cat);
      titleEl.textContent = c ? c.label : 'Каталог';
    } else {
      titleEl.textContent = 'Каталог';
    }
  }

  // Check category radio/checkbox
  if (cat) {
    const radio = document.querySelector(`.filter-cat[value="${cat}"]`);
    if (radio) radio.checked = true;
  }
}

function initCatalogFilters() {
  document.querySelectorAll('.filter-cat').forEach(el => {
    el.addEventListener('change', renderCatalog);
  });
  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', renderCatalog);
  }
}

// ===== Product page =====
function renderProductPage() {
  const id = parseInt(getUrlParam('id'), 10);
  const product = PRODUCTS.find(p => p.id === id);
  const container = document.getElementById('productDetail');
  if (!container) return;

  if (!product) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="emoji">😕</div>
        <h3>Товар не найден</h3>
        <a href="catalog.html" class="btn btn-primary" style="margin-top:16px">В каталог</a>
      </div>
    `;
    return;
  }

  document.title = `${product.title} — Türk Stili`;

  container.innerHTML = `
    <div class="product-gallery">${product.emoji}</div>
    <div class="product-info">
      <span class="product-cat">${product.categoryLabel}</span>
      <h1>${product.title}</h1>
      <div class="price">
        ${formatPrice(product.price)}
        ${product.oldPrice ? `<span class="old" style="font-size:18px;color:var(--muted);text-decoration:line-through;margin-left:12px">${formatPrice(product.oldPrice)}</span>` : ''}
      </div>
      <p class="desc">${product.desc}</p>
      <div class="product-meta">
        ${product.tags.map(t => `<span class="meta-tag">#${t}</span>`).join('')}
      </div>
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <button class="btn btn-primary" onclick="addToCart(${product.id})">Добавить в корзину</button>
        <a href="catalog.html?cat=${product.category}" class="btn btn-outline">Ещё из категории</a>
      </div>
    </div>
  `;
}

// ===== Cart page =====
function renderCartPage() {
  const itemsEl = document.getElementById('cartItems');
  const summaryEl = document.getElementById('cartSummary');
  if (!itemsEl) return;

  const cart = getCart();

  if (cart.length === 0) {
    itemsEl.innerHTML = `
      <div class="empty-state">
        <div class="emoji">🛒</div>
        <h3>Корзина пуста</h3>
        <p>Добавьте товары из каталога</p>
        <a href="catalog.html" class="btn btn-primary" style="margin-top:16px">Перейти в каталог</a>
      </div>
    `;
    if (summaryEl) summaryEl.style.display = 'none';
    return;
  }

  if (summaryEl) summaryEl.style.display = 'block';

  itemsEl.innerHTML = cart.map(item => {
    const p = PRODUCTS.find(pr => pr.id === item.id);
    if (!p) return '';
    return `
      <div class="cart-item" data-id="${p.id}">
        <div class="cart-item-img">${p.emoji}</div>
        <div>
          <div class="cart-item-title">${p.title}</div>
          <div class="cart-item-meta">${p.categoryLabel}</div>
          <div class="qty-control">
            <button onclick="changeQty(${p.id}, -1)">−</button>
            <span>${item.qty}</span>
            <button onclick="changeQty(${p.id}, 1)">+</button>
            <button onclick="removeFromCart(${p.id}); renderCartPage();" style="margin-left:12px;color:var(--danger);font-size:13px">Удалить</button>
          </div>
        </div>
        <div class="cart-item-price">${formatPrice(p.price * item.qty)}</div>
      </div>
    `;
  }).join('');

  const total = getCartTotal();
  const totalEl = document.getElementById('cartTotal');
  const subEl = document.getElementById('cartSubtotal');
  if (totalEl) totalEl.textContent = formatPrice(total);
  if (subEl) subEl.textContent = formatPrice(total);
}

function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  setCartQty(id, item.qty + delta);
  renderCartPage();
}

function checkout() {
  const user = getUser();
  if (!user) {
    showToast('Войдите или зарегистрируйтесь для оформления');
    setTimeout(() => window.location.href = 'login.html?redirect=cart.html', 1200);
    return;
  }

  const cart = getCart();
  if (cart.length === 0) return;

  const order = {
    id: Date.now(),
    date: new Date().toISOString(),
    items: cart.map(item => {
      const p = PRODUCTS.find(pr => pr.id === item.id);
      return { id: item.id, title: p?.title, price: p?.price, qty: item.qty, emoji: p?.emoji };
    }),
    total: getCartTotal(),
    status: 'Оформлен'
  };

  const orders = getOrders();
  orders.unshift(order);
  saveOrders(orders);
  saveCart([]);
  showToast('Заказ оформлен! Спасибо 🎉');
  setTimeout(() => window.location.href = 'profile.html?tab=orders', 1000);
}

// ===== Auth =====
function register(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const password = document.getElementById('regPassword').value;
  const errorEl = document.getElementById('regError');

  if (!name || !email || !password) {
    errorEl.textContent = 'Заполните все поля';
    errorEl.classList.add('show');
    return;
  }
  if (password.length < 6) {
    errorEl.textContent = 'Пароль должен быть не короче 6 символов';
    errorEl.classList.add('show');
    return;
  }

  // Simple "users" storage
  let users = [];
  try { users = JSON.parse(localStorage.getItem('ts_users') || '[]'); } catch {}

  if (users.find(u => u.email === email)) {
    errorEl.textContent = 'Пользователь с таким email уже существует';
    errorEl.classList.add('show');
    return;
  }

  const user = { id: Date.now(), name, email, password, createdAt: new Date().toISOString() };
  users.push(user);
  localStorage.setItem('ts_users', JSON.stringify(users));
  saveUser({ id: user.id, name: user.name, email: user.email });
  showToast('Регистрация успешна!');
  setTimeout(() => window.location.href = 'profile.html', 800);
}

function login(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  const errorEl = document.getElementById('loginError');

  let users = [];
  try { users = JSON.parse(localStorage.getItem('ts_users') || '[]'); } catch {}

  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    errorEl.textContent = 'Неверный email или пароль';
    errorEl.classList.add('show');
    return;
  }

  saveUser({ id: user.id, name: user.name, email: user.email });
  showToast(`С возвращением, ${user.name}!`);
  const redirect = getUrlParam('redirect') || 'profile.html';
  setTimeout(() => window.location.href = redirect, 800);
}

function logout() {
  localStorage.removeItem('ts_user');
  showToast('Вы вышли из аккаунта');
  setTimeout(() => window.location.href = 'index.html', 600);
}

// ===== Profile =====
function renderProfile() {
  const user = getUser();
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  const nameEl = document.getElementById('profileName');
  const emailEl = document.getElementById('profileEmail');
  const avatarEl = document.getElementById('profileAvatar');
  if (nameEl) nameEl.textContent = user.name;
  if (emailEl) emailEl.textContent = user.email;
  if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();

  const tab = getUrlParam('tab') || 'info';
  document.querySelectorAll('.profile-menu a').forEach(a => {
    a.classList.toggle('active', a.dataset.tab === tab);
  });

  const content = document.getElementById('profileContent');
  if (!content) return;

  if (tab === 'orders') {
    const orders = getOrders();
    if (orders.length === 0) {
      content.innerHTML = `
        <h2>Мои заказы</h2>
        <div class="empty-state">
          <div class="emoji">📦</div>
          <h3>Заказов пока нет</h3>
          <a href="catalog.html" class="btn btn-primary" style="margin-top:12px">В каталог</a>
        </div>
      `;
    } else {
      content.innerHTML = `
        <h2>Мои заказы</h2>
        ${orders.map(o => `
          <div style="border:1px solid var(--border);border-radius:var(--radius-sm);padding:16px;margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px;flex-wrap:wrap;gap:8px">
              <strong>Заказ #${o.id}</strong>
              <span style="color:var(--muted);font-size:13px">${new Date(o.date).toLocaleString('ru-RU')}</span>
            </div>
            <div style="font-size:14px;color:var(--ink-soft);margin-bottom:8px">
              ${o.items.map(i => `${i.emoji} ${i.title} × ${i.qty}`).join(', ')}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="font-weight:700;color:var(--burgundy)">${formatPrice(o.total)}</span>
              <span style="font-size:13px;background:var(--cream-dark);padding:4px 10px;border-radius:99px">${o.status}</span>
            </div>
          </div>
        `).join('')}
      `;
    }
  } else if (tab === 'settings') {
    content.innerHTML = `
      <h2>Настройки</h2>
      <form id="settingsForm" onsubmit="saveSettings(event)">
        <div class="form-group">
          <label>Имя</label>
          <input type="text" id="setName" value="${user.name}" required />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="setEmail" value="${user.email}" required />
        </div>
        <button type="submit" class="btn btn-primary">Сохранить</button>
      </form>
    `;
  } else {
    content.innerHTML = `
      <h2>Личные данные</h2>
      <div class="form-group">
        <label>Имя</label>
        <input type="text" value="${user.name}" readonly />
      </div>
      <div class="form-group">
        <label>Email</label>
        <input type="email" value="${user.email}" readonly />
      </div>
      <p style="font-size:13px;color:var(--muted);margin-top:12px">
        Дата регистрации: ${user.createdAt ? new Date(user.createdAt).toLocaleDateString('ru-RU') : '—'}
      </p>
      <a href="profile.html?tab=settings" class="btn btn-outline" style="margin-top:16px">Редактировать</a>
    `;
  }
}

function saveSettings(e) {
  e.preventDefault();
  const user = getUser();
  if (!user) return;
  const name = document.getElementById('setName').value.trim();
  const email = document.getElementById('setEmail').value.trim().toLowerCase();
  user.name = name;
  user.email = email;
  saveUser(user);

  // update in users list
  let users = [];
  try { users = JSON.parse(localStorage.getItem('ts_users') || '[]'); } catch {}
  const idx = users.findIndex(u => u.id === user.id);
  if (idx >= 0) {
    users[idx].name = name;
    users[idx].email = email;
    localStorage.setItem('ts_users', JSON.stringify(users));
  }
  showToast('Данные сохранены');
  setTimeout(() => window.location.href = 'profile.html', 600);
}
