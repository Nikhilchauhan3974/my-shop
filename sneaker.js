const CART_KEY = 'sneaker_store_cart_v1';

/* Safe load */
let cart = [];
try {
  const raw = localStorage.getItem(CART_KEY);
  cart = raw ? JSON.parse(raw) : [];
  if (!Array.isArray(cart)) cart = [];
} catch {
  cart = [];
}

/* Save */
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

/* Helpers */
function normalizeImg(img) {
  if (!img) return 'images/placeholder.png';
  if (/^\/\//.test(img)) return 'https:' + img;
  return img;
}

/* Add to cart */
function addToCart(name, price, img) {
  img = normalizeImg(img);
  const found = cart.find(i => i.name === name);
  if (found) found.quantity++;
  else cart.push({ name, price: Number(price), img, quantity: 1 });

  saveCart();
  showNotification(`${name} added to cart`);
}

/* Toast */
function showNotification(text) {
  let el = document.getElementById('toast-notice');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast-notice';
    Object.assign(el.style, {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      background: '#111',
      color: '#fff',
      padding: '10px 14px',
      borderRadius: '8px',
      zIndex: 9999,
      opacity: 0,
      transition: 'opacity .25s'
    });
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.style.opacity = '1';
  setTimeout(() => el.style.opacity = '0', 1400);
}

/* Cart badge */
function updateCartCount() {
  const count = cart.reduce((s, i) => s + (i.quantity || 0), 0);
  const badge = document.getElementById('cart-count');
  if (!badge) return;

  if (count > 0) {
    badge.textContent = count;
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }
}

/* Render cart page */
function updateCart() {
  const cartBox = document.getElementById('cart-items');
  const totalBox = document.getElementById('total');
  if (!cartBox || !totalBox) return;

  cartBox.innerHTML = '';
  let total = 0;

  cart.forEach((item, index) => {
    total += item.price * item.quantity;

    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <img src="${item.img}">
      <div class="details">
        <h3>${escapeHtml(item.name)}</h3>
        <p>Price: ₹${item.price}</p>
        <div class="cart-actions">
          <label>Qty
            <input class="quantity" type="number" min="1" value="${item.quantity}"
              onchange="changeQuantity(${index}, this.value)">
          </label>
          <button onclick="removeItem(${index})">Remove</button>
        </div>
      </div>
    `;
    cartBox.appendChild(div);
  });

  totalBox.textContent = 'Total: ₹' + total;
}

/* Actions */
function changeQuantity(i, qty) {
  cart[i].quantity = Math.max(1, parseInt(qty, 10));
  saveCart();
  updateCart();
}

function removeItem(i) {
  cart.splice(i, 1);
  saveCart();
  updateCart();
}

/* Security */
function escapeHtml(s='') {
  return s.replace(/[&<>"']/g, m =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]
  );
}

/* Expose */
window.addToCart = addToCart;
window.updateCart = updateCart;
window.changeQuantity = changeQuantity;
window.removeItem = removeItem;

/* Init */
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  if (document.getElementById('cart-items')) updateCart();
});
