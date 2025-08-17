// Navigation scroll effect
window.addEventListener('scroll', () => {
  const header = document.querySelector('header');
  if (window.scrollY > 50) {
    header.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.1)';
  } else {
    header.style.boxShadow = 'none';
  }
});

// Smooth scrolling
// (Exclude anchors with just '#')
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#' || targetId === '') return;
    e.preventDefault();
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      window.scrollTo({
        top: targetElement.offsetTop - 80,
        behavior: 'smooth'
      });
    }
  });
});

// Tabs for filtering products
const tabButtons = document.querySelectorAll('.tab-btn');
const productCards = document.querySelectorAll('.product-card');

tabButtons.forEach(button => {
  button.addEventListener('click', () => {
    tabButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
    const category = button.dataset.category;
    productCards.forEach(card => {
      if (category === 'all' || card.dataset.category === category) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// ================= CART FUNCTIONALITY ================= //
const cartBtn = document.getElementById('cart-btn');
const cartModal = document.getElementById('cart-modal');
const closeModal = document.querySelector('.close-modal');
const addToCartButtons = document.querySelectorAll('.add-to-cart');
const cartItems = document.getElementById('cart-items');
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutForm = document.getElementById('checkout-form');
const placeOrderBtn = document.getElementById('place-order-btn');
const successMessage = document.getElementById('success-message');
const continueShoppingBtn = document.getElementById('continue-shopping-btn');
const loadingSpinner = document.getElementById('loading-spinner');
const orderSummaryContent = document.getElementById('order-summary-content');

let cart = [];

// Find product details from UI for adding to cart
document.querySelectorAll('.product-card').forEach(card => {
  card.setAttribute('data-id', card.querySelector('.product-name').textContent.replace(/\s/g, '-'));
});

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBtn.textContent = `Cart (${count})`;
}

function renderCartItems() {
  if (cart.length === 0) {
    cartItems.innerHTML = '<p>Your cart is empty</p>';
    checkoutBtn.disabled = true;
    return;
  } else {
    checkoutBtn.disabled = false;
  }
  let html = '<ul style="list-style:none; padding:0;">';
  cart.forEach((item, idx) => {
    html += `<li style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px;">
      <span style="font-weight:600">${item.name}</span>
      <span>$${item.price.toFixed(2)}</span>
      <span>Qty:
        <button style="width: 24px;" class="min-qty" data-idx="${idx}">-</button>
        ${item.qty}
        <button style="width: 24px;" class="add-qty" data-idx="${idx}">+</button>
      </span>
      <button class="remove-cart" data-idx="${idx}" style="color:red; background:none; border:none; cursor:pointer; font-size:20px;">&times;</button>
    </li>`;
  });
  html += '</ul>';
  cartItems.innerHTML = html;
}

function getProductInfo(card) {
  return {
    id: card.getAttribute('data-id'),
    name: card.querySelector('.product-name').textContent,
    price: parseFloat(card.querySelector('.product-price').textContent.replace('$','')),
    image: card.querySelector('img').getAttribute('src'),
  };
}

addToCartButtons.forEach(btn => {
  btn.addEventListener('click', function() {
    const card = this.closest('.product-card');
    const prod = getProductInfo(card);
    const found = cart.find(i => i.id === prod.id);
    if (found) {
      found.qty += 1;
    } else {
      cart.push({...prod, qty: 1 });
    }
    renderCartItems();
    updateCartCount();
  });
});

// Open cart modal
document.getElementById('cart-btn').addEventListener('click', () => {
  cartModal.classList.add('active');
  successMessage.style.display = 'none';
  checkoutForm.style.display = 'none';
  cartItems.style.display = 'block';
  checkoutBtn.style.display = 'block';
  renderCartItems();
});

// Close modal
closeModal.addEventListener('click', () => {
  cartModal.classList.remove('active');
});

// Clicking outside modal-content closes modal
cartModal.addEventListener('click', (e) => {
  if (e.target === cartModal) cartModal.classList.remove('active');
});

// Add/Remove quantity on cart modal
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('add-qty')) {
    cart[+e.target.dataset.idx].qty++;
    renderCartItems();
    updateCartCount();
  } else if (e.target.classList.contains('min-qty')) {
    if (cart[+e.target.dataset.idx].qty > 1) {
      cart[+e.target.dataset.idx].qty--;
    } else {
      cart.splice(+e.target.dataset.idx, 1);
    }
    renderCartItems();
    updateCartCount();
  } else if (e.target.classList.contains('remove-cart')) {
    cart.splice(+e.target.dataset.idx, 1);
    renderCartItems();
    updateCartCount();
  }
});

// Proceed to checkout
checkoutBtn.addEventListener('click', function() {
  if (!cart.length) return;
  cartItems.style.display = 'none';
  checkoutBtn.style.display = 'none';
  checkoutForm.style.display = 'block';
  renderOrderSummary();
});

function renderOrderSummary() {
  let subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  let html = '';
  cart.forEach(item => {
    html += `<div style='margin-bottom:8px;'>${item.name} × ${item.qty} <span style='float:right;'>$${(item.price * item.qty).toFixed(2)}</span></div>`;
  });
  html += `<hr style='margin:10px 0;' />`;
  html += `<div><strong>Subtotal</strong> <span style='float:right;'>$${subtotal.toFixed(2)}</span></div>`;
  html += `<div style='font-size:0.95rem;'>Shipping calculated at next step</div>`;
  orderSummaryContent.innerHTML = html;
}

// Simulate Place Order
placeOrderBtn.addEventListener('click', function(e) {
  e.preventDefault();
  // Simple validation
  const required = checkoutForm.querySelectorAll('input[required], select[required]');
  let valid = true;
  required.forEach(el => {
    if (!el.value || el.value.trim() === '') {
      valid = false;
      el.style.borderColor = 'var(--secondary)';
    } else {
      el.style.borderColor = '';
    }
  });
  if (!valid) return;
  // Show loading
  loadingSpinner.style.display = 'block';
  placeOrderBtn.disabled = true;
  setTimeout(() => {
    loadingSpinner.style.display = 'none';
    checkoutForm.style.display = 'none';
    successMessage.style.display = 'block';
    cart.splice(0);
    updateCartCount();
    placeOrderBtn.disabled = false;
  }, 1700);
});

// Continue shopping
continueShoppingBtn.addEventListener('click', function() {
  cartModal.classList.remove('active');
  successMessage.style.display = 'none';
});

// Sync cart count on load
updateCartCount();
