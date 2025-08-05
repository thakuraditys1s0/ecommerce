
import {
  doc,
  getDoc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {
  const auth = window.firebaseAuth;
  const loginLink = document.getElementById("login-link");
  const logoutLink = document.getElementById("logout-link");
  const userInfo = document.getElementById("user-info");

  if (auth && loginLink && logoutLink && userInfo) {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        loginLink.style.display = "none";
        logoutLink.style.display = "inline";
        userInfo.textContent = `👤 ${user.email}`;
      } else {
        loginLink.style.display = "inline";
        logoutLink.style.display = "none";
        userInfo.textContent = "";
      }
    });

    logoutLink.addEventListener("click", (e) => {
      e.preventDefault();
      signOut(auth).then(() => {
        alert("You have been logged out.");
        window.location.href = "index.html";
      });
    });
  }
});
/* -------------------
   PRODUCT DATA
-------------------- */
function getCategoryFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get('category');
}


const trackingSteps = [
  "Order Placed",
  "Processing at Warehouse",
  "Shipped via Courier",
  "Out for Delivery",
  "Delivered"
];
function getSearchQuery() {
  const params = new URLSearchParams(window.location.search);
  return params.get("search");
}

/* -------------------
   USER DATA HANDLING
-------------------- */
const auth = window.firebaseAuth;
const db = window.firebaseDB;

let currentUser = null;

onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  if (user) {
    // Load cart/wishlist from Firestore
    const cartSnap = await getDoc(doc(db, "carts", user.uid));
    const wishlistSnap = await getDoc(doc(db, "wishlists", user.uid));

    if (cartSnap.exists()) {
      localStorage.setItem(`${user.uid}_cart`, JSON.stringify(cartSnap.data().items || []));
    }

    if (wishlistSnap.exists()) {
      localStorage.setItem(`${user.uid}_wishlist`, JSON.stringify(wishlistSnap.data().items || []));
    }

    displayCart?.();
    displayWishlist?.();
  }
});

function getCurrentUserId() {
  return currentUser?.uid || "guest";
}

function getUserData(key) {
  const userId = getCurrentUserId();
  return JSON.parse(localStorage.getItem(`${userId}_${key}`)) || [];
}

function setUserData(key, data) {
  const userId = getCurrentUserId();
  localStorage.setItem(`${userId}_${key}`, JSON.stringify(data));

  if (userId !== "guest") {
    // Save to Firestore as well
    const ref = doc(db, key === "cart" ? "carts" : "wishlists", userId);
    setDoc(ref, { items: data }, { merge: true });
  }
}


/* -------------------
   ADD TO CART / WISHLIST
-------------------- */
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const cart = getUserData("cart");
  cart.push(product);
  setUserData("cart", cart);

  alert(`${product.name} added to cart!`);
}

function addToWishlist(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const wishlist = getUserData("wishlist");
  const alreadyExists = wishlist.find(item => item.id === productId);
  if (!alreadyExists) {
    wishlist.push(product);
    setUserData("wishlist", wishlist);
    alert(`${product.name} added to wishlist!`);
  } else {
    alert("Already in wishlist.");
  }
}

/* -------------------
   DISPLAY CART
-------------------- */
function startTrackingSimulation() {
  setInterval(() => {
    let orders = getUserData("orders");
    let updated = false;

    orders.forEach(order => {
      if (order.trackingStepIndex < trackingSteps.length - 1) {
        order.trackingStepIndex++;
        order.status = trackingSteps[order.trackingStepIndex];
        updated = true;
      }
    });

    if (updated) {
      setUserData("orders", orders);
      displayOrders();  // Refresh UI
    }
  }, 10000);  // Update every 10 seconds
}

function displayCart() {
  const cart = getUserData("cart");
  const container = document.getElementById("cart-items");
  if (!container) return;

  container.innerHTML = cart.length === 0 
    ? "<p>Your cart is empty.</p>" 
    : cart.map((item, idx) => `
        <div class="cart-item">
          <img src="${item.img}" alt="${item.name}" width="80">
          <div>
            <h4>${item.name}</h4>
            <p>$${item.price}</p>
          </div>
          <button onclick="removeFromCart(${idx})">Remove</button>
        </div>
      `).join("");
}

function removeFromCart(index) {
  const cart = getUserData("cart");
  cart.splice(index, 1);
  setUserData("cart", cart);
  displayCart();
}

/* -------------------
   DISPLAY WISHLIST
-------------------- */
function displayWishlist() {
  const wishlist = getUserData("wishlist");
  const container = document.getElementById("wishlist-items");
  if (!container) return;

  container.innerHTML = wishlist.length === 0 
    ? "<p>Your wishlist is empty.</p>" 
    : wishlist.map((item, idx) => `
        <div class="wishlist-item">
          <img src="${item.img}" alt="${item.name}" width="80">
          <div>
            <h4>${item.name}</h4>
            <p>$${item.price}</p>
          </div>
          <button onclick="removeFromWishlist(${idx})">Remove</button>
        </div>
      `).join("");
}

function removeFromWishlist(index) {
  let wishlist = getUserData("wishlist");
  wishlist.splice(index, 1);
  setUserData("wishlist", wishlist);
  displayWishlist();
}

/* -------------------
   CHECKOUT
-------------------- */
function checkout() {
  const cart = getUserData("cart");
  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  const orders = getUserData("orders");
  orders.push({ 
    date: new Date().toLocaleString(), 
    items: cart, 
    status: "Order Placed",
    trackingStepIndex: 0
  });
  setUserData("orders", orders);
  setUserData("cart", []);
  alert("Checkout successful! Your order has been placed.");

  startTrackingSimulation();  // Start simulation for the new order
  displayCart();
}


/* -------------------
   DISPLAY ORDERS
-------------------- */
function displayOrders() {
  const orders = getUserData("orders");
  const container = document.getElementById("order-history");
  if (!container) return;

  container.innerHTML = orders.length === 0
    ? "<p>No orders yet.</p>"
    : orders.map((order, index) => `
        <div class="order-item">
          <h4 onclick="toggleOrderDetails(${index})" style="cursor:pointer;">
            Order on ${order.date}
          </h4>
          <div class="order-details" id="order-details-${index}" style="display:none;">
            <ul>
              ${order.items.map(i => `
                <li><img src="${i.img}" width="50"> ${i.name} - $${i.price}</li>
              `).join("")}
            </ul>
            <p><strong>Status:</strong> ${order.status}</p>
            <button onclick="trackOrder(${index})">Track Order</button>
            <div class="tracking-info" id="tracking-${index}" style="display:none; margin-top:10px;"></div>
          </div>
        </div>
      `).join("");
}



function toggleOrderDetails(index) {
  const details = document.getElementById(`order-details-${index}`);
  details.style.display = details.style.display === "block" ? "none" : "block";
}


/* -------------------
   PRODUCT DISPLAY
-------------------- */
function displayProducts() {
  const container = document.getElementById("product-list");
  if (!container) return;

  // ✅ STEP B: Get search query from URL
  const params = new URLSearchParams(window.location.search);
  const searchQuery = params.get("search")?.toLowerCase();

  // ✅ STEP B: Filter products if search query exists
  let filteredProducts = [...products]; // make a copy
  if (searchQuery) {
    filteredProducts = filteredProducts.filter(prod =>
      prod.name.toLowerCase().includes(searchQuery) ||
      prod.category.toLowerCase().includes(searchQuery)
    );
  }

  // ✅ STEP C: Show message if no products found
  if (filteredProducts.length === 0) {
    container.innerHTML = `<p>No products found for "<strong>${searchQuery}</strong>".</p>`;
    return;
  }

  // ✅ Display filtered products
  container.innerHTML = filteredProducts.map(prod => `
    <div class="product-card">
      <img src="${prod.img}" alt="${prod.name}" onclick="showProductDetails(${prod.id})" style="cursor:pointer;">
      <h3>${prod.name}</h3>
      <p>$${prod.price}</p>
      <button onclick="addToCart(${prod.id})">Add to Cart</button>
      <button onclick="addToWishlist(${prod.id})">Wishlist</button>
      <button class="btn-details" onclick="toggleProductDetails(${prod.id})">View Details</button>
      <div class="product-extra" id="details-${prod.id}" style="display:none;">
        <p>${prod.description}</p>
      </div>
    </div>
  `).join("");
}


function toggleProductDetails(productId) {
  const details = document.getElementById(`details-${productId}`);
  details.style.display = details.style.display === "block" ? "none" : "block";
}


/* -------------------
   PRODUCT DETAILS
-------------------- */
function showProductDetails(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  localStorage.setItem("selectedProduct", JSON.stringify(product));
  window.location.href = "product.html";
}

function loadProductDetails() {
  const productData = JSON.parse(localStorage.getItem("selectedProduct"));
  if (!productData) return;
  const container = document.getElementById("product-details");
  container.innerHTML = `
    <div class="product-detail-card">
      <img src="${productData.img}" alt="${productData.name}" class="detail-img">
      <div class="detail-info">
        <h2>${productData.name}</h2>
        <p class="price">$${productData.price}</p>
        <p class="desc">${productData.description}</p>
        <button onclick="addToCart(${productData.id})" class="btn">Add to Cart</button>
        <button onclick="addToWishlist(${productData.id})" class="btn">Add to Wishlist</button>
      </div>
    </div>
  `;
}
function trackOrder(orderIndex) {
  const orders = getUserData("orders");
  const order = orders[orderIndex];

  let trackingHTML = "<h5>Tracking Status:</h5><ul>";
  trackingSteps.forEach((step, i) => {
    trackingHTML += `<li style="color:${i <= order.trackingStepIndex ? 'green' : 'gray'}">${step}</li>`;
  });
  trackingHTML += "</ul>";

  const trackingDiv = document.getElementById(`tracking-${orderIndex}`);
  trackingDiv.innerHTML = trackingHTML;
  trackingDiv.style.display = "block";
}


/* -------------------
   INIT
-------------------- */
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("product-list")) displayProducts();
  if (document.getElementById("cart-items")) displayCart();
  if (document.getElementById("wishlist-items")) displayWishlist();
  if (document.getElementById("order-history")) displayOrders();
  if (document.getElementById("product-details")) loadProductDetails();

  const checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) checkoutBtn.addEventListener("click", checkout);
});

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("product-list")) displayProducts();
  if (document.getElementById("cart-items")) displayCart();
  if (document.getElementById("wishlist-items")) displayWishlist();
  if (document.getElementById("order-history")) {
    displayOrders();
    startTrackingSimulation();
  }
  if (document.getElementById("product-details")) loadProductDetails();

  const checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) checkoutBtn.addEventListener("click", checkout);
});
function toggleMenu() {
  const navLinks = document.querySelector('.nav-links');
  navLinks.classList.toggle('active');
}
function getStorageArray(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function saveStorageArray(key, array) {
  localStorage.setItem(key, JSON.stringify(array));
}

function addToCart(productId) {
  const qtyInput = document.getElementById(`qty-${productId}`);
  const quantity = qtyInput ? parseInt(qtyInput.value) : 1;

  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const index = cart.findIndex(item => item.id === productId);
  if (index > -1) {
    cart[index].quantity += quantity;
  } else {
    cart.push({ id: productId, quantity });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  alert("🛒 Added to cart!");
}


function addToWishlist(id) {
  let wishlist = getStorageArray('wishlist');
  if (!wishlist.includes(id)) {
    wishlist.push(id);
    saveStorageArray('wishlist', wishlist);
    alert("💖 Added to Wishlist!");
  } else {
    alert("Already in Wishlist.");
  }
}
window.removeFromWishlist = removeFromWishlist;