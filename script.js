// North Star Bakery - Interactive Features, Validation & Storage

const BAKERY_PRODUCTS = [
  {
    id: 'sourdough',
    name: 'Country Sourdough Boule',
    category: 'breads',
    price: 8.50,
    description: 'Naturally leavened 24-hour ferment with a caramelized crust and open, tender crumb.'
  },
  {
    id: 'croissant',
    name: 'Brown Butter Croissant',
    category: 'pastries',
    price: 4.75,
    description: 'Crisp, honeycomb layers made with cultured butter and toasted nutty notes.'
  },
  {
    id: 'pastry-box',
    name: 'Morning Pastry Box (6-Pack)',
    category: 'pastries',
    price: 26.00,
    description: 'An assortment of croissants, cardamom buns, and seasonal fruit danishes ideal for meetings or family mornings.'
  },
  {
    id: 'celebration-cake',
    name: 'Seasonal Celebration Cake',
    category: 'cakes',
    price: 48.00,
    description: 'Three-layer sponge cake finished with whipped mascarpone or swiss meringue buttercream.'
  }
];

const STORAGE_KEYS = {
  WISHLIST: 'nsb_wishlist_ids',
  CUSTOMER: 'nsb_customer_profile'
};

let activeCategory = 'all';

// --- Storage Helpers ---
function loadWishlistIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WISHLIST);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveWishlistIds(ids) {
  localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(ids));
}

function loadCustomerProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOMER);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function saveCustomerProfile(profile) {
  localStorage.setItem(STORAGE_KEYS.CUSTOMER, JSON.stringify(profile));
}

// --- Products Interactive Feature (Filter + Favorites Wishlist) ---
function getFilteredProducts(category) {
  if (category === 'all') {
    return BAKERY_PRODUCTS;
  }
  return BAKERY_PRODUCTS.filter((item) => item.category === category);
}

function toggleFavoriteItem(productId) {
  const savedIds = loadWishlistIds();
  const index = savedIds.indexOf(productId);

  if (index === -1) {
    savedIds.push(productId);
  } else {
    savedIds.splice(index, 1);
  }

  saveWishlistIds(savedIds);
  renderProductCards(activeCategory);
  renderWishlistSummary();
}

function clearWishlist() {
  saveWishlistIds([]);
  renderProductCards(activeCategory);
  renderWishlistSummary();
}

function renderProductCards(category) {
  const container = document.getElementById('product-list');
  if (!container) return;

  const savedIds = loadWishlistIds();
  const visibleProducts = getFilteredProducts(category);

  container.innerHTML = visibleProducts.map((product) => {
    const isSaved = savedIds.includes(product.id);
    return `
      <article class="card">
        <div>
          <div class="card-meta">
            <h2>${product.name}</h2>
            <span class="badge">${product.category}</span>
          </div>
          <p>${product.description}</p>
        </div>
        <div>
          <p class="price">$${product.price.toFixed(2)}</p>
          <button
            type="button"
            class="fav-btn ${isSaved ? 'saved' : ''}"
            data-product-id="${product.id}"
            aria-pressed="${isSaved}"
          >
            ${isSaved ? 'Saved to Pre-Order List' : 'Save to Pre-Order List'}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function renderWishlistSummary() {
  const listEl = document.getElementById('wishlist-items');
  const countEl = document.getElementById('wishlist-count');
  const totalEl = document.getElementById('wishlist-total');
  if (!listEl || !countEl || !totalEl) return;

  const savedIds = loadWishlistIds();
  const savedProducts = BAKERY_PRODUCTS.filter((item) => savedIds.includes(item.id));
  const totalCost = savedProducts.reduce((sum, item) => sum + item.price, 0);

  countEl.textContent = `${savedProducts.length} item${savedProducts.length === 1 ? '' : 's'} saved`;
  totalEl.textContent = `Estimated Total: $${totalCost.toFixed(2)}`;

  if (savedProducts.length === 0) {
    listEl.innerHTML = '<li>No items saved yet. Click "Save to Pre-Order List" on any bake below to build your list.</li>';
    return;
  }

  listEl.innerHTML = savedProducts
    .map((item) => `<li><strong>${item.name}</strong> — $${item.price.toFixed(2)}</li>`)
    .join('');
}

function initProductsPage() {
  const container = document.getElementById('product-list');
  if (!container) return;

  renderProductCards(activeCategory);
  renderWishlistSummary();

  container.addEventListener('click', (event) => {
    const btn = event.target.closest('.fav-btn');
    if (btn) {
      toggleFavoriteItem(btn.dataset.productId);
    }
  });

  const filterButtons = document.querySelectorAll('.filter-btn');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderProductCards(activeCategory);
    });
  });

  const clearBtn = document.getElementById('clear-wishlist-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', clearWishlist);
  }
}

// --- Contact Form Validation & Storage Pre-fill ---
function setFieldError(inputEl, errorEl, message) {
  if (!inputEl || !errorEl) return;
  if (message) {
    inputEl.classList.add('input-error');
    inputEl.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
  } else {
    inputEl.classList.remove('input-error');
    inputEl.removeAttribute('aria-invalid');
    errorEl.textContent = '';
  }
}

function validateInquiryForm(fields) {
  let isValid = true;

  const nameValue = fields.name.value.trim();
  if (nameValue.length < 2) {
    setFieldError(fields.name, fields.nameError, 'Please enter your full name (at least 2 characters).');
    isValid = false;
  } else {
    setFieldError(fields.name, fields.nameError, '');
  }

  const emailValue = fields.email.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailValue) {
    setFieldError(fields.email, fields.emailError, 'Email address is required.');
    isValid = false;
  } else if (!emailPattern.test(emailValue)) {
    setFieldError(fields.email, fields.emailError, 'Please enter a valid email address (e.g., jane@example.com).');
    isValid = false;
  } else {
    setFieldError(fields.email, fields.emailError, '');
  }

  const notesValue = fields.notes.value.trim();
  if (notesValue.length < 15) {
    setFieldError(fields.notes, fields.notesError, 'Please include at least 15 characters with your order details and preferred pickup date.');
    isValid = false;
  } else {
    setFieldError(fields.notes, fields.notesError, '');
  }

  return isValid;
}

function prefillContactForm(fields) {
  const savedProfile = loadCustomerProfile();
  if (savedProfile) {
    if (savedProfile.name && !fields.name.value) fields.name.value = savedProfile.name;
    if (savedProfile.email && !fields.email.value) fields.email.value = savedProfile.email;
    if (savedProfile.orderType) fields.orderType.value = savedProfile.orderType;
  }

  const savedIds = loadWishlistIds();
  if (savedIds.length > 0 && !fields.notes.value.trim()) {
    const itemNames = BAKERY_PRODUCTS
      .filter((p) => savedIds.includes(p.id))
      .map((p) => p.name);
    if (itemNames.length > 0) {
      fields.notes.value = `Saved Pre-Order Items: ${itemNames.join(', ')}. Preferred pickup date: `;
    }
  }
}

function initContactPage() {
  const form = document.getElementById('inquiry-form');
  if (!form) return;

  const fields = {
    name: document.getElementById('full-name'),
    nameError: document.getElementById('name-error'),
    email: document.getElementById('email-address'),
    emailError: document.getElementById('email-error'),
    orderType: document.getElementById('order-type'),
    notes: document.getElementById('order-notes'),
    notesError: document.getElementById('notes-error'),
    status: document.getElementById('form-status')
  };

  prefillContactForm(fields);

  [fields.name, fields.email, fields.notes].forEach((input) => {
    input.addEventListener('input', () => validateInquiryForm(fields));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const isValid = validateInquiryForm(fields);

    if (!isValid) {
      fields.status.className = 'form-status error';
      fields.status.textContent = 'Please fix the highlighted fields above before submitting your inquiry.';
      return;
    }

    saveCustomerProfile({
      name: fields.name.value.trim(),
      email: fields.email.value.trim(),
      orderType: fields.orderType.value
    });

    fields.status.className = 'form-status success';
    fields.status.textContent = `Thank you, ${fields.name.value.trim()}! Your ${fields.orderType.options[fields.orderType.selectedIndex].text} inquiry has been received and your contact preferences are saved for next time.`;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initProductsPage();
  initContactPage();
});
