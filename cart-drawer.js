document.addEventListener('DOMContentLoaded', () => {
  /* ================= STATE & LOCAL STORAGE ================= */
  // Default mock cart state matching reference image if empty
  const defaultCart = [
    {
      id: 'asgaard-sofa',
      title: 'Asgaard sofa',
      price: 250000,
      quantity: 1,
      image: './images/product-main.jpg'
    },
    {
      id: 'cosialiving-wood',
      title: 'Cosialiving Wood',
      price: 270000,
      quantity: 1,
      image: './images/cart-product2.jpg'
    }
  ];

  let cart = JSON.parse(localStorage.getItem('furniro_cart')) || defaultCart;

  /* ================= DOM ELEMENTS ================= */
  const cartDrawer = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartIconBtn = document.getElementById('cart-icon-btn');
  const cartCloseBtn = document.getElementById('cart-close-btn');
  const cartBody = document.getElementById('cart-body');
  const cartSubtotalVal = document.getElementById('cart-subtotal-val');
  const cartCountBadge = document.getElementById('cart-count');
  const cartFooter = document.getElementById('cart-footer');

  /* ================= TOAST HELPER ================= */
  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${message}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  /* ================= FORMAT CURRENCY ================= */
  function formatCurrency(amount) {
    return 'Rs. ' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /* ================= CART MANAGEMENT FUNCTIONS ================= */
  function saveCart() {
    localStorage.setItem('furniro_cart', JSON.stringify(cart));
    updateCartUI();
  }

  function calculateSubtotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  function calculateTotalCount() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  function updateCartUI() {
    // Update Badge
    const totalCount = calculateTotalCount();
    if (cartCountBadge) {
      cartCountBadge.textContent = totalCount;
    }

    // Render Items
    if (!cartBody) return;

    if (cart.length === 0) {
      cartBody.innerHTML = `
        <div class="empty-cart-view">
          <i class="fa-solid fa-cart-flatbed"></i>
          <p>Your cart is empty.</p>
          <a href="shop.html" class="btn-continue-shop">Continue Shopping</a>
        </div>
      `;
      if (cartFooter) cartFooter.style.display = 'none';
      return;
    }

    if (cartFooter) cartFooter.style.display = 'flex';

    cartBody.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item-img">
          <img src="${item.image}" alt="${item.title}" onerror="this.src='./images/product-main.jpg'" />
        </div>
        <div class="cart-item-details">
          <h4 class="cart-item-title">${item.title}</h4>
          <div class="cart-item-calculation">
            <span class="cart-item-qty">${item.quantity}</span>
            <span class="cart-item-times">X</span>
            <span class="cart-item-price">${formatCurrency(item.price)}</span>
          </div>
          <div class="cart-item-stepper">
            <button class="btn-qty-minus" data-id="${item.id}" aria-label="Decrease item count">-</button>
            <span>${item.quantity}</span>
            <button class="btn-qty-plus" data-id="${item.id}" aria-label="Increase item count">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove item">
          <i class="fa-solid fa-circle-xmark"></i>
        </button>
      </div>
    `).join('');

    // Update Subtotal
    if (cartSubtotalVal) {
      cartSubtotalVal.textContent = formatCurrency(calculateSubtotal());
    }

    attachCartItemEvents();
  }

  function attachCartItemEvents() {
    // Remove Item
    document.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const item = cart.find(i => i.id === id);
        cart = cart.filter(i => i.id !== id);
        saveCart();
        if (item) showToast(`${item.title} removed from cart.`);
      });
    });

    // Increase Quantity
    document.querySelectorAll('.btn-qty-plus').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const item = cart.find(i => i.id === id);
        if (item) {
          item.quantity++;
          saveCart();
        }
      });
    });

    // Decrease Quantity
    document.querySelectorAll('.btn-qty-minus').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const item = cart.find(i => i.id === id);
        if (item) {
          if (item.quantity > 1) {
            item.quantity--;
          } else {
            cart = cart.filter(i => i.id !== id);
            showToast(`${item.title} removed from cart.`);
          }
          saveCart();
        }
      });
    });
  }

  /* ================= OPEN / CLOSE CART DRAWER ================= */
  window.openCart = function() {
    if (cartDrawer && cartOverlay) {
      cartDrawer.classList.add('active');
      cartOverlay.classList.add('active');
      cartDrawer.setAttribute('aria-hidden', 'false');
      cartOverlay.setAttribute('aria-hidden', 'false');
      document.body.classList.add('cart-open');
    }
  };

  window.closeCart = function() {
    if (cartDrawer && cartOverlay) {
      cartDrawer.classList.remove('active');
      cartOverlay.classList.remove('active');
      cartDrawer.setAttribute('aria-hidden', 'true');
      cartOverlay.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('cart-open');
    }
  };

  if (cartIconBtn) cartIconBtn.addEventListener('click', openCart);
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  // Close Cart on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cartDrawer && cartDrawer.classList.contains('active')) {
      closeCart();
    }
  });

  /* ================= ADD TO CART CONNECTION ================= */
  // Product Detail Page Main "Add To Cart"
  const addToCartBtn = document.getElementById('add-to-cart-btn');
  const qtyVal = document.getElementById('qty-val');

  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
      const selectedQty = qtyVal ? parseInt(qtyVal.textContent) || 1 : 1;
      const existingItem = cart.find(i => i.id === 'asgaard-sofa');

      if (existingItem) {
        existingItem.quantity += selectedQty;
      } else {
        cart.push({
          id: 'asgaard-sofa',
          title: 'Asgaard sofa',
          price: 250000,
          quantity: selectedQty,
          image: './images/product-main.jpg'
        });
      }

      saveCart();
      showToast(`${selectedQty} x Asgaard sofa added to cart!`);
      openCart();
    });
  }

  // Related Product Card Buttons
  document.querySelectorAll('.card-add-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const title = btn.getAttribute('data-title');
      const price = parseFloat(btn.getAttribute('data-price'));
      const img = btn.getAttribute('data-img');

      const existingItem = cart.find(i => i.id === id);
      if (existingItem) {
        existingItem.quantity++;
      } else {
        cart.push({ id, title, price, quantity: 1, image: img });
      }

      saveCart();
      showToast(`${title} added to cart!`);
      openCart();
    });
  });

  /* ================= DETAIL PAGE QUANTITY SELECTOR ================= */
  const qtyMinus = document.getElementById('qty-minus');
  const qtyPlus = document.getElementById('qty-plus');
  let detailQty = 1;

  if (qtyMinus && qtyPlus && qtyVal) {
    qtyMinus.addEventListener('click', () => {
      if (detailQty > 1) {
        detailQty--;
        qtyVal.textContent = detailQty;
      }
    });

    qtyPlus.addEventListener('click', () => {
      detailQty++;
      qtyVal.textContent = detailQty;
    });
  }

  /* ================= MOBILE NAVBAR TOGGLE ================= */
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  function toggleMenu() {
    const isExpanded = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', !isExpanded);
    navMenu.classList.toggle('active');
  }

  if (hamburger) {
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu();
    });
  }

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu && navMenu.classList.contains('active')) {
        toggleMenu();
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (navMenu && navMenu.classList.contains('active') && !navMenu.contains(e.target) && !hamburger.contains(e.target)) {
      toggleMenu();
    }
  });

  /* ================= GALLERY & TABS INTERACTION ================= */
  const mainImg = document.getElementById('main-product-img');
  const thumbBtns = document.querySelectorAll('.thumb-btn');

  thumbBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      thumbBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const newSrc = btn.getAttribute('data-img');
      if (mainImg && newSrc) {
        mainImg.src = newSrc;
      }
    });
  });

  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      tabPanels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const targetId = btn.getAttribute('aria-controls');
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) targetPanel.classList.add('active');
    });
  });

  /* ================= INITIAL RENDER ================= */
  updateCartUI();
});