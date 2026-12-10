const categories = [
  { name: "حلويات شرقية", image: "assets/eastern.svg" },
  { name: "شوكولاتة", image: "assets/chocolate.svg" },
  { name: "كيك ومخبوزات", image: "assets/cake.svg" },
  { name: "حلويات موسمية", image: "assets/seasonal.svg" }
];

const products = [
  { id: 1, name: "بقلاوة بالفستق", category: "شرقية", price: 85, badge: "الأكثر مبيعًا", image: "assets/eastern.svg" },
  { id: 2, name: "بوكس شوكولاتة فاخر", category: "شوكولاتة", price: 120, badge: "جديد", image: "assets/chocolate.svg" },
  { id: 3, name: "كيك الفراولة", category: "كيك", price: 95, badge: "طازج", image: "assets/cake.svg" },
  { id: 4, name: "معمول بالتمر", category: "شرقية", price: 65, badge: "تقليدي", image: "assets/seasonal.svg" }
];

const cart = new Map();
const categoryGrid = document.querySelector("#categoryGrid");
const productGrid = document.querySelector("#productGrid");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const cartTotal = document.querySelector("#cartTotal");

categoryGrid.innerHTML = categories.map((category) => `
  <article class="category-card" data-name="${category.name}">
    <img src="${category.image}" alt="${category.name}" />
    <span>${category.name}</span>
  </article>
`).join("");

function renderProducts(filter = "الكل", search = "") {
  const filtered = products.filter((product) => {
    const categoryMatch = filter === "الكل" || product.category === filter;
    const searchMatch = product.name.includes(search);
    return categoryMatch && searchMatch;
  });
  productGrid.innerHTML = filtered.map((product) => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" />
        <span class="product-badge">${product.badge}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <div class="product-bottom">
          <span class="price">${product.price} ر.س</span>
          <button class="add-btn" data-id="${product.id}" aria-label="إضافة ${product.name} إلى السلة">+</button>
        </div>
      </div>
    </article>
  `).join("") || `<p style="grid-column:1/-1;color:#806b63">لا توجد منتجات مطابقة للبحث.</p>`;
}

renderProducts();

document.querySelector("#filters").addEventListener("click", (event) => {
  if (!event.target.classList.contains("filter")) return;
  document.querySelectorAll(".filter").forEach((button) => button.classList.remove("active"));
  event.target.classList.add("active");
  renderProducts(event.target.dataset.category);
});

function updateCart() {
  let count = 0;
  let total = 0;
  cartItems.innerHTML = "";
  if (cart.size === 0) {
    cartItems.innerHTML = `<div class="empty-cart">سلتك فارغة حاليًا</div>`;
  }
  cart.forEach((quantity, id) => {
    const product = products.find((item) => item.id === id);
    count += quantity;
    total += product.price * quantity;
    cartItems.insertAdjacentHTML("beforeend", `
      <div class="cart-item">
        <img src="${product.image}" alt="${product.name}" />
        <div><h4>${product.name}</h4><small>${product.price} ر.س</small></div>
        <div class="qty">
          <button data-action="minus" data-id="${id}" aria-label="تقليل الكمية">−</button>
          <span>${quantity}</span>
          <button data-action="plus" data-id="${id}" aria-label="زيادة الكمية">+</button>
        </div>
      </div>
    `);
  });
  cartCount.textContent = count;
  cartTotal.textContent = `${total} ر.س`;
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".add-btn");
  if (!button) return;
  const id = Number(button.dataset.id);
  cart.set(id, (cart.get(id) || 0) + 1);
  updateCart();
  const toast = document.querySelector("#toast");
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const id = Number(button.dataset.id);
  const quantity = cart.get(id) || 0;
  if (button.dataset.action === "plus") cart.set(id, quantity + 1);
  if (button.dataset.action === "minus") {
    if (quantity <= 1) cart.delete(id);
    else cart.set(id, quantity - 1);
  }
  updateCart();
});

const drawer = document.querySelector("#cartDrawer");
const overlay = document.querySelector("#overlay");
function openCart() {
  drawer.classList.add("open");
  overlay.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
}
function closeCart() {
  drawer.classList.remove("open");
  overlay.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
}
document.querySelector("#cartBtn").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

const searchOverlay = document.querySelector("#searchOverlay");
document.querySelector("#searchBtn").addEventListener("click", () => {
  searchOverlay.classList.add("open");
  searchOverlay.setAttribute("aria-hidden", "false");
  setTimeout(() => document.querySelector("#searchInput").focus(), 100);
});
document.querySelector("#closeSearch").addEventListener("click", () => {
  searchOverlay.classList.remove("open");
  searchOverlay.setAttribute("aria-hidden", "true");
});
document.querySelector("#searchInput").addEventListener("input", (event) => {
  renderProducts("الكل", event.target.value.trim());
});

document.querySelector("#menuBtn").addEventListener("click", () => {
  document.querySelector(".nav").classList.toggle("open");
});

document.querySelector("#newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = event.currentTarget.querySelector("input");
  if (!input.value) return;
  input.value = "";
  const toast = document.querySelector("#toast");
  toast.textContent = "تم الاشتراك بنجاح";
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
    toast.textContent = "أُضيفت إلى السلة";
  }, 1800);
});
