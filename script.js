const products = [
  { id: 1, name: "بقلاوة بالفستق", category: "شرقية", price: 85, badge: "الأكثر مبيعًا", image: "assets/eastern.svg" },
  { id: 2, name: "بوكس شوكولاتة فاخر", category: "شوكولاتة", price: 120, badge: "الأكثر مبيعًا", image: "assets/chocolate.svg" },
  { id: 3, name: "كيك الفراولة", category: "كيك", price: 95, badge: "جديد", image: "assets/cake.svg" },
  { id: 4, name: "معمول بالتمر", category: "شرقية", price: 65, badge: "", image: "assets/seasonal.svg" },
  { id: 5, name: "تشكيلة كنافة", category: "شرقية", price: 78, badge: "طازج اليوم", image: "assets/eastern.svg" },
  { id: 6, name: "ترافل الشوكولاتة", category: "شوكولاتة", price: 110, badge: "", image: "assets/chocolate.svg" },
  { id: 7, name: "كيك الفانيلا والتوت", category: "كيك", price: 135, badge: "جديد", image: "assets/cake.svg" },
  { id: 8, name: "لقيمات بالعسل", category: "موسمية", price: 50, badge: "", image: "assets/seasonal.svg" }
];

const cart = new Map();
const productGrid = document.querySelector("#productGrid");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const cartTotal = document.querySelector("#cartTotal");
let activeCategory = "الكل";

function renderProducts() {
  const maxPrice = Number(document.querySelector("#priceRange").value);
  const search = document.querySelector("#searchInput").value.trim();
  const sort = document.querySelector("#sortSelect").value;
  const filtered = products.filter((product) =>
    (activeCategory === "الكل" || product.category === activeCategory)
    && product.price <= maxPrice
    && product.name.includes(search)
  );
  if (sort === "price-low") filtered.sort((a, b) => a.price - b.price);
  if (sort === "price-high") filtered.sort((a, b) => b.price - a.price);
  if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name, "ar"));
  document.querySelector("#resultCount").textContent = `عرض ${filtered.length} منتجات`;
  productGrid.innerHTML = filtered.map((product) => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" />
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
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

document.querySelector(".shop-sidebar").addEventListener("click", (event) => {
  const button = event.target.closest(".category-filter");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".category-filter").forEach((item) => item.classList.toggle("active", item === button));
  renderProducts();
});
document.querySelector("#priceRange").addEventListener("input", (event) => {
  document.querySelector("#priceValue").textContent = event.target.value;
  renderProducts();
});
document.querySelector("#sortSelect").addEventListener("change", renderProducts);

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
overlay.addEventListener("click", () => {
  closeCart();
  shopSidebar.classList.remove("open");
});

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
  activeCategory = "الكل";
  document.querySelectorAll(".category-filter").forEach((item) => item.classList.toggle("active", item.dataset.category === "الكل"));
  renderProducts();
});
document.querySelector("#searchInput").addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  searchOverlay.classList.remove("open");
  searchOverlay.setAttribute("aria-hidden", "true");
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
});

document.querySelector("#menuBtn").addEventListener("click", () => {
  document.querySelector(".nav").classList.toggle("open");
});

const shopSidebar = document.querySelector("#shopSidebar");
document.querySelector("#mobileFilterBtn").addEventListener("click", () => {
  shopSidebar.classList.add("open");
  overlay.classList.add("open");
});
document.querySelector("#closeFilters").addEventListener("click", () => {
  shopSidebar.classList.remove("open");
  overlay.classList.remove("open");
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
