import { products } from "./js/products.js";
let cart = JSON.parse(localStorage.getItem("cart")) || [];
function showToast() {
  const t = document.getElementById("toast");
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1500);
}

let currentProduct = null;
let selectedSize = null;

function selectSize(productId, size, event) {

  currentProduct = productId;
  selectedSize = size;

  document
    .querySelectorAll(".sizes button")
    .forEach(btn => btn.classList.remove("active"));

  event.target.classList.add("active");
}

function openModal(id) {
  const p = products.find(p => p.id === id);
  selectedSize = null;

  document.getElementById("modal-img").src = p.image;
  document.getElementById("modal-title").innerText = p.name;
  document.getElementById("modal-desc").innerText = p.desc;
  document.getElementById("modal-price").innerText = "$" + p.price;

  const sizesEl = document.getElementById("sizes");
  sizesEl.innerHTML = "";

  p.sizes.forEach(size => {
    const div = document.createElement("div");
    div.className = "size";
    div.innerText = size;

    div.onclick = () => {
      document.querySelectorAll(".size").forEach(s => s.classList.remove("active"));
      div.classList.add("active");
      selectedSize = size;
      document.getElementById("modal-btn").disabled = false;
    };

    sizesEl.appendChild(div);
  });

  const btn = document.getElementById("modal-btn");
  btn.disabled = true;
  btn.onclick = () => addToCart(id, selectedSize);

  document.getElementById("modal").classList.remove("hidden");
}

function closeModal(e) {
  if (!e || e.target.id === "modal" || e.target.classList.contains("close")) {
    document.getElementById("modal").classList.add("hidden");
  }
}
// ================== НАВИГАЦИЯ ==================
function showPage(id) {
  document.querySelectorAll(".page").forEach(p =>
    p.classList.add("hidden")
  );

  document.getElementById(id).classList.remove("hidden");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ================== КАТАЛОГ ==================

function removeFromCart(id, size) {
  const index = cart.findIndex(
    item => item.id === id && item.size === size
  );

  if (index !== -1) {
    cart.splice(index, 1);
    save();
  }
}

// ================== КОРЗИНА ==================
function addToCart(id, size) {
  if (!selectedSize) {
    alert("Выберите размер");
    return;
  }

  const product = products.find(p => p.id === id);

  cart.push({
    id: product.id,
    name: product.name,
    price: product.price,
    size: size
  });

  save();
  closeModal();
}



function save() {

  localStorage.setItem(
    "cart",
    JSON.stringify(cart)
  );

  const countEl =
    document.getElementById("count");

  countEl.innerText = cart.length;

  countEl.classList.remove("animate");

  void countEl.offsetWidth;

  countEl.classList.add("animate");

  renderCart();
}

function renderCart() {
  const el = document.getElementById("cart-items");

  if (cart.length === 0) {
    el.innerHTML = "Корзина пуста";
    return;
  }

  const grouped = {};

  cart.forEach(item => {
    const key = `${item.id}_${item.size}`;
    if (!grouped[key]) {
      grouped[key] = { ...item, qty: 0 };
    }
    grouped[key].qty++;
  });

  let total = 0;

  el.innerHTML = Object.values(grouped)
    .map(item => {
      total += item.price * item.qty;

      return `
        <div class="cart-item">
          <div>
            <strong>${item.name}</strong><br>
            Размер: ${item.size}
          </div>

          <div class="qty">
            <button onclick="changeQty(${item.id}, ${item.size}, -1)">−</button>
            <span>${item.qty}</span>
            <button onclick="changeQty(${item.id}, ${item.size}, 1)">+</button>
          </div>

          <div>$${item.price * item.qty}</div>
        </div>
      `;
    })
    .join("");

  el.innerHTML += `<h3>Итого: $${total}</h3>`;
}

function changeQty(id, size, delta) {
  if (delta > 0) {
    const product = cart.find(
      item => item.id === id && item.size === size
    );
    if (product) {
      cart.push(product);
    }
  } else {
    const index = cart.findIndex(
      item => item.id === id && item.size === size
    );
    if (index !== -1) {
      cart.splice(index, 1);
    }
  }

  save();
}
// ================== ЗАКАЗ ==================
async function checkout(event) {

  if (event) {
    event.preventDefault();
  }
  console.log("CHECKOUT START");
  try {

    const tgId =
      document.getElementById("tgId").value;

    const deliveryAddress =
      document.getElementById("deliveryAddress").value;

    const paymentMethod =
      document.getElementById("paymentMethod").value;

    if (!tgId || cart.length === 0 || !deliveryAddress) {

      alert(
        "Введите Telegram ID, добавьте товары и укажите адрес доставки"
      );

      return;
    }

    const grouped = {};

    cart.forEach(item => {

      const key =
        `${item.name}_${item.size}`;

      if (!grouped[key]) {

        grouped[key] = {
          ...item,
          qty: 0
        };
      }

      grouped[key].qty++;
    });

    let total = 0;

    const orderText = Object
      .values(grouped)
      .map(item => {

        total += item.price * item.qty;

        return `
• ${item.name}
Размер: ${item.size}
x${item.qty}
$${item.price * item.qty}
`;
      })
      .join("\n");

    const message = `
🔥 NEW ORDER 🔥

${orderText}

💰 Итого: $${total}

🏠 Адрес: ${deliveryAddress}

💳 Оплата:
${paymentMethod === "card"
  ? "Картой"
  : "Наличными"}
`;

    console.log("SENDING ORDER...");

    const res = await fetch(
      "http://localhost:3000/order",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          tgId,
          message
        })
      }
    );

    console.log("RESPONSE:", res);

    if (!res.ok) {
      throw new Error("Server error");
    }

    alert("Заказ оформлен ✅");

    cart.length = 0;

    localStorage.setItem("cart", "[]");

    document.getElementById("count").innerText = 0;

    renderCart();

    document.getElementById("tgId").value = "";
    document.getElementById("deliveryAddress").value = "";

    

  } catch (err) {

    console.error(err);

    alert("Ошибка оформления заказа");
  }
  return false;
}
function renderCatalog() {

  const el =
    document.getElementById("catalog-items");

  el.innerHTML = "";

  const category =
    document.getElementById("category-filter").value;

  const size =
    document.getElementById("size-filter").value;

  let filtered = products;

  // CATEGORY
  if (category !== "all") {

    filtered = filtered.filter(
      p => p.category === category
    );
  }

  // SIZE
  if (size !== "all") {

    filtered = filtered.filter(
      p => p.sizes.includes(Number(size))
    );
  }

  filtered.forEach(p => {

    el.innerHTML += `
      <div class="product">

        <img src="${p.image}">

        <div class="info">
          <strong>${p.name}</strong>
          <span>$${p.price}</span>
        </div>

        <button onclick="openProduct(${p.id})">
          Подробнее
        </button>

      </div>
    `;
  });
}




function openProduct(id) {

  const product =
    products.find(p => p.id === id);

  if (!product) return;

  document.getElementById("modal-img").src =
    product.image;

  document.getElementById("modal-title").innerText =
    product.name;

  document.getElementById("modal-price").innerText =
    "$" + product.price;

  document.getElementById("modal-desc").innerText =
    product.desc;

  const sizesEl =
    document.getElementById("sizes");

  sizesEl.innerHTML = "";
  selectedSize = null;

  // ТОВАРЫ С РАЗМЕРАМИ
  if (product.sizes && product.sizes.length > 0) {

    product.sizes.forEach(size => {

      sizesEl.innerHTML += `
        <button
          onclick="selectSize(${product.id}, ${size}, event)"
        >
          ${size}
        </button>
      `;
    });

  } else {

    // АКСЕССУАРЫ
    sizesEl.innerHTML =
      "<p>ONE SIZE</p>";

    selectedSize = "ONE SIZE";
  }

  document
    .getElementById("modal")
    .classList.remove("hidden");

  const btn =
  document.getElementById("modal-btn");

  btn.onclick = () =>
  addToCart(product.id, selectedSize);
}

// ================== INIT ==================
renderCatalog();
renderCart();
document.getElementById("count").innerText =
  cart.length;
showPage("home");
document.getElementById("modal").classList.add("hidden");

window.showPage = showPage;
window.addToCart = addToCart;
window.checkout = checkout;
window.changeQty = changeQty;
window.openProduct = openProduct;
window.closeModal = closeModal;
window.selectSize = selectSize;

const checkoutBtn =
  document.getElementById("checkout-btn");

console.log("CHECKOUT BTN:", checkoutBtn);

document
  .getElementById("checkout-btn")
  .addEventListener("click", async (e) => {

    e.preventDefault();

    e.stopImmediatePropagation();

    console.log("REAL CLICK");

    await checkout();

});

console.log("APP JS LOADED");

console.log(document.getElementById("checkout-btn"));

document
  .getElementById("category-filter")
  .addEventListener("change", renderCatalog);

document
  .getElementById("size-filter")
  .addEventListener("change", renderCatalog);