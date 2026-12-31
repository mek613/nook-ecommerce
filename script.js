//Product data. Prices are stored as numbers, not formatted strings.
const products = [
    { id: 1, name: "Studio Wireless Headphones", category: "Tech", price: 2499, image: "headphones.jpg", description: "Comfortable over-ear design for everyday listening." },
    { id: 2, name: "Motion Smartwatch", category: "Tech", price: 1999, image: "watch.jpg", description: "A minimal companion for your daily routine." },
    { id: 3, name: "Everyday Canvas Backpack", category: "Style", price: 1299, image: "backpack.jpg", description: "A practical bag for college, work and travel." },
    { id: 4, name: "Sage Ceramic Mug", category: "Home", price: 399, image: "mug.jpg", description: "A little warmth for your morning coffee." },
    { id: 5, name: "Everyday White Sneakers", category: "Style", price: 1599, image: "sneakers.jpg", description: "Clean, versatile style for everyday outfits." },
    { id: 6, name: "Daily Gentle Cleanser", category: "Care", price: 549, image: "cleanser.jpg", description: "A simple addition to your care routine." },
    { id: 7, name: "Compact Wireless Keyboard", category: "Tech", price: 1499, image: "keyboard.jpg", description: "A compact layout for a tidy workspace." },
    { id: 8, name: "Soft Woven Throw", category: "Home", price: 999, image: "throw.jpg", description: "A neutral, cosy layer for your favourite corner." },
    { id: 9, name: "Insulated Water Bottle", category: "Care", price: 699, image: "bottle.jpg", description: "A reusable bottle to carry throughout the day." }
];

//State and DOM elements.
const productGrid = document.querySelector("#product-grid");
const categoriesContainer = document.querySelector("#categories");
const searchInput = document.querySelector("#search");
const sortSelect = document.querySelector("#sort");
const productCount = document.querySelector("#product-count");
const emptyProducts = document.querySelector("#empty-products");

const cartDialog = document.querySelector("#cart-dialog");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartSummary = document.querySelector("#cart-summary");
const cartTotal = document.querySelector("#cart-total");
const emptyCart = document.querySelector("#empty-cart");
const cartFooter = document.querySelector("#cart-footer");
const checkoutMessage = document.querySelector("#checkout-message");
const toast = document.querySelector("#toast");

const storageKey = "nook-store-cart-v1";
let selectedCategory = "All";
let cart = loadCart();
let toastTimer;

// Format prices using Indian rupees.
function formatPrice(price) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(price);
}

//Search, category and sorting.
function getVisibleProducts() {
    const search = searchInput.value.trim().toLowerCase();

    let result = products.filter(product => {
        const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
        const text = (product.name + " " + product.category + " " + product.description).toLowerCase();
        return matchesCategory && text.includes(search);
    });

    if (sortSelect.value === "price-asc") {
        result.sort((a, b) => a.price - b.price);
    } else if (sortSelect.value === "price-desc") {
        result.sort((a, b) => b.price - a.price);
    } else if (sortSelect.value === "name") {
        result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
}

function renderCategories() {
    const categories = ["All", ...new Set(products.map(product => product.category))];

    categoriesContainer.innerHTML = categories.map(category => {
        const active = category === selectedCategory;
        return `<button class="category ${active ? "active" : ""}" type="button"
            data-category="${category}" aria-pressed="${active}">${category}</button>`;
    }).join("");
}

function renderProducts() {
    const visibleProducts = getVisibleProducts();
    productCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "product" : "products"}`;
    emptyProducts.hidden = visibleProducts.length !== 0;

    // The strings below come from the product data defined in this file.
    productGrid.innerHTML = visibleProducts.map(product => `
        <article class="product-card">
            <div class="product-photo">
                <img src="images/${product.image}" alt="${product.name}" loading="lazy">
            </div>
            <div class="product-info">
                <p class="product-category">${product.category}</p>
                <h3>${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-bottom">
                    <span class="product-price">${formatPrice(product.price)}</span>
                    <button class="add-button" type="button" data-add="${product.id}"
                        aria-label="Add ${product.name} to bag">Add to bag</button>
                </div>
            </div>
        </article>
    `).join("");
}

// 4. Local storage. Validate stored items before using them.
function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
        if (!Array.isArray(saved)) return [];

        return saved.filter(item => item &&
            products.some(product => product.id === item.id) &&
            Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99
        ).map(item => ({ id: item.id, quantity: item.quantity }));
    } catch {
        return [];
    }
}

function saveCart() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(cart));
    } catch {
        showToast("Your bag works, but could not be saved on this browser.");
    }
}

// 5. Shopping bag actions.
function addToCart(id) {
    const product = products.find(product => product.id === id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        if (existing.quantity >= 99) {
            showToast("Maximum quantity reached.");
            return;
        }
        existing.quantity++;
    } else {
        cart.push({ id, quantity: 1 });
    }

    updateCart();
    showToast(`${product.name} added to bag.`);
}

function changeQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    item.quantity = Math.min(99, item.quantity + change);

    if (item.quantity <= 0) {
        cart = cart.filter(item => item.id !== id);
    }

    updateCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

function updateCart() {
    saveCart();
    checkoutMessage.hidden = true;
    renderCart();
}

function renderCart() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const total = cart.reduce((sum, item) => {
        const product = products.find(product => product.id === item.id);
        return sum + product.price * item.quantity;
    }, 0);

    cartCount.textContent = count;
    cartSummary.textContent = `${count} ${count === 1 ? "item" : "items"}`;
    cartTotal.textContent = formatPrice(total);

    emptyCart.hidden = cart.length > 0;
    cartItems.hidden = cart.length === 0;
    cartFooter.hidden = cart.length === 0;

    cartItems.innerHTML = cart.map(item => {
        const product = products.find(product => product.id === item.id);
        return `
            <article class="cart-item">
                <img src="images/${product.image}" alt="">
                <div>
                    <h3>${product.name}</h3>
                    <p class="cart-item-price">${formatPrice(product.price * item.quantity)}</p>
                    <div class="item-controls">
                        <div class="quantity">
                            <button type="button" data-action="decrease" data-id="${item.id}"
                                aria-label="Decrease quantity of ${product.name}">−</button>
                            <span>${item.quantity}</span>
                            <button type="button" data-action="increase" data-id="${item.id}"
                                aria-label="Increase quantity of ${product.name}">+</button>
                        </div>
                        <button class="remove-button" type="button" data-action="remove"
                            data-id="${item.id}" aria-label="Remove ${product.name}">Remove</button>
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("visible");
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2400);
}

// 6. Event handling.
categoriesContainer.addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    selectedCategory = button.dataset.category;
    renderCategories();
    renderProducts();
    categoriesContainer.querySelector(".active").focus();
});

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);

document.querySelector("#clear-filters").addEventListener("click", () => {
    selectedCategory = "All";
    searchInput.value = "";
    sortSelect.value = "featured";
    renderCategories();
    renderProducts();
});

productGrid.addEventListener("click", event => {
    const button = event.target.closest("[data-add]");
    if (button) addToCart(Number(button.dataset.add));
});

document.querySelector("#hero-add").addEventListener("click", () => addToCart(1));

document.querySelector("#open-cart").addEventListener("click", () => cartDialog.showModal());
document.querySelector("#close-cart").addEventListener("click", () => cartDialog.close());
document.querySelector("#continue-shopping").addEventListener("click", () => cartDialog.close());

cartDialog.addEventListener("click", event => {
    if (event.target !== cartDialog) return;
    const rect = cartDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) {
        cartDialog.close();
    }
});

cartItems.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const id = Number(button.dataset.id);
    if (button.dataset.action === "increase") changeQuantity(id, 1);
    if (button.dataset.action === "decrease") changeQuantity(id, -1);
    if (button.dataset.action === "remove") removeFromCart(id);

    // Restore keyboard focus after rendering the cart again.
    const replacement = cartItems.querySelector(`[data-id="${id}"][data-action="${button.dataset.action}"]`);
    if (replacement) replacement.focus();
    else document.querySelector("#close-cart").focus();
});

document.querySelector("#checkout").addEventListener("click", () => {
    if (cart.length > 0) checkoutMessage.hidden = false;
});

// 7. Initial UI.
renderCategories();
renderProducts();
renderCart();
