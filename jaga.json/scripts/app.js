(function () {
  "use strict";

  const CATALOG = window.FOOD_CATALOG;
  const FREE_DELIVERY_THRESHOLD = 45.0;
  const BASE_DELIVERY_FEE = 4.99;
  const TAX_RATE = 0.08;

  const STORAGE_KEYS = {
    cart: "hh_cart_v1",
    favorites: "hh_favorites_v1",
    orders: "hh_orders_v1",
    promo: "hh_promo_v1",
    tip: "hh_tip_v1",
    delivery: "hh_delivery_v1"
  };

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in restricted browsing modes.
    }
  }

  const state = {
    activeCategory: "all",
    activeDietary: new Set(),
    searchQuery: "",
    sortBy: "featured",
    favoritesOnly: false,
    favorites: new Set(loadStorage(STORAGE_KEYS.favorites, [])),
    cart: loadStorage(STORAGE_KEYS.cart, []),
    orders: loadStorage(STORAGE_KEYS.orders, []),
    promoCode: loadStorage(STORAGE_KEYS.promo, null),
    tipPercent: loadStorage(STORAGE_KEYS.tip, 10),
    delivery: loadStorage(STORAGE_KEYS.delivery, {
      address: "742 Mercer St, Downtown",
      shortArea: "Downtown",
      slotLabel: "Express Delivery",
      eta: "25–35 min"
    }),
    modalDishId: null,
    modalOptionIndex: 0,
    modalAddonIds: new Set()
  };

  // DOM References
  const els = {
    categoryBar: document.getElementById("category-bar"),
    dietaryChips: document.getElementById("dietary-chips"),
    menuGrid: document.getElementById("menu-grid"),
    bundlesGrid: document.getElementById("bundles-grid"),
    emptyState: document.getElementById("empty-state"),
    resultsCount: document.getElementById("results-count"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    emptyResetBtn: document.getElementById("empty-reset-btn"),
    searchInput: document.getElementById("search-input"),
    sortSelect: document.getElementById("sort-select"),
    favoritesToggleBtn: document.getElementById("favorites-toggle-btn"),
    favoritesCount: document.getElementById("favorites-count"),
    ordersBtn: document.getElementById("orders-btn"),
    ordersCount: document.getElementById("orders-count"),
    cartOpenBtn: document.getElementById("cart-open-btn"),
    cartCloseBtn: document.getElementById("cart-close-btn"),
    cartBackdrop: document.getElementById("cart-backdrop"),
    cartDrawer: document.getElementById("cart-drawer"),
    cartCount: document.getElementById("cart-count"),
    cartHeaderTotal: document.getElementById("cart-header-total"),
    cartItemsContainer: document.getElementById("cart-items-container"),
    cartFooter: document.getElementById("cart-footer"),
    freeDeliveryText: document.getElementById("free-delivery-text"),
    freeDeliveryProgress: document.getElementById("free-delivery-progress"),
    promoForm: document.getElementById("promo-form"),
    promoInput: document.getElementById("promo-input"),
    appliedPromo: document.getElementById("applied-promo"),
    appliedPromoLabel: document.getElementById("applied-promo-label"),
    removePromoBtn: document.getElementById("remove-promo-btn"),
    tipPills: document.getElementById("tip-pills"),
    summarySubtotal: document.getElementById("summary-subtotal"),
    summaryDiscountRow: document.getElementById("summary-discount-row"),
    summaryDiscount: document.getElementById("summary-discount"),
    summaryDelivery: document.getElementById("summary-delivery"),
    summaryTip: document.getElementById("summary-tip"),
    summaryTax: document.getElementById("summary-tax"),
    summaryTotal: document.getElementById("summary-total"),
    checkoutBtn: document.getElementById("checkout-btn"),
    addFeastBundleBtn: document.getElementById("add-feast-bundle-btn"),
    dishModalOverlay: document.getElementById("dish-modal-overlay"),
    dishModalBody: document.getElementById("dish-modal-body"),
    dishModalClose: document.getElementById("dish-modal-close"),
    deliveryPill: document.getElementById("delivery-pill"),
    headerAddressLabel: document.getElementById("header-address-label"),
    headerSlotLabel: document.getElementById("header-slot-label"),
    locationModalOverlay: document.getElementById("location-modal-overlay"),
    locationModalClose: document.getElementById("location-modal-close"),
    locationForm: document.getElementById("location-form"),
    locationArea: document.getElementById("location-area"),
    locationSlot: document.getElementById("location-slot"),
    checkoutModalOverlay: document.getElementById("checkout-modal-overlay"),
    checkoutModalClose: document.getElementById("checkout-modal-close"),
    checkoutForm: document.getElementById("checkout-form"),
    checkoutAddress: document.getElementById("checkout-address"),
    checkoutItemCount: document.getElementById("checkout-item-count"),
    checkoutTotalAmount: document.getElementById("checkout-total-amount"),
    ordersModalOverlay: document.getElementById("orders-modal-overlay"),
    ordersModalClose: document.getElementById("orders-modal-close"),
    ordersModalBody: document.getElementById("orders-modal-body"),
    newsletterForm: document.getElementById("newsletter-form"),
    toastStack: document.getElementById("toast-stack")
  };

  function formatMoney(amount) {
    return "$" + amount.toFixed(2);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    els.toastStack.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 2800);
  }

  function getDishById(id) {
    return CATALOG.dishes.find((d) => d.id === id);
  }

  function getCartQuantityForDish(dishId) {
    return state.cart
      .filter((item) => item.dishId === dishId)
      .reduce((sum, item) => sum + item.qty, 0);
  }

  function calculateTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);

    let discount = 0;
    let freeDeliveryPromo = false;
    if (state.promoCode && CATALOG.promoCodes[state.promoCode]) {
      const promo = CATALOG.promoCodes[state.promoCode];
      if (promo.type === "percent") {
        discount = subtotal * (promo.value / 100);
      } else if (promo.type === "free_delivery") {
        freeDeliveryPromo = true;
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const qualifiesFreeDelivery =
      subtotal === 0 ||
      subtotal >= FREE_DELIVERY_THRESHOLD ||
      freeDeliveryPromo ||
      state.delivery.slotLabel === "Kitchen Pickup";

    const deliveryFee = qualifiesFreeDelivery ? 0 : BASE_DELIVERY_FEE;
    const tipAmount = discountedSubtotal * (state.tipPercent / 100);
    const taxAmount = discountedSubtotal * TAX_RATE;
    const total = discountedSubtotal + deliveryFee + tipAmount + taxAmount;

    return {
      subtotal,
      discount,
      deliveryFee,
      tipAmount,
      taxAmount,
      total,
      totalCount,
      qualifiesFreeDelivery
    };
  }

  function persistCart() {
    saveStorage(STORAGE_KEYS.cart, state.cart);
  }

  function addToCart({ dishId, title, image, unitPrice, optionName, addonNames, qty = 1 }) {
    const key = [dishId, optionName || "", (addonNames || []).slice().sort().join("|")].join("::");
    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        key,
        dishId,
        title,
        image,
        unitPrice,
        optionName: optionName || "Standard",
        addonNames: addonNames || [],
        qty
      });
    }
    persistCart();
    renderCart();
    renderMenu();
  }

  function quickAddDish(dishId) {
    const dish = getDishById(dishId);
    if (!dish) return;
    const defaultOption = dish.options.choices[0];
    addToCart({
      dishId: dish.id,
      title: dish.name,
      image: dish.image,
      unitPrice: dish.price + defaultOption.delta,
      optionName: defaultOption.name,
      addonNames: [],
      qty: 1
    });
    showToast(`Added ${dish.name} to cart`);
  }

  function addBundleToCart(bundleId) {
    const bundle = CATALOG.bundles.find((b) => b.id === bundleId);
    if (!bundle) return;
    addToCart({
      dishId: bundle.id,
      title: bundle.title,
      image: bundle.image,
      unitPrice: bundle.price,
      optionName: bundle.itemsText,
      addonNames: [],
      qty: 1
    });
    showToast(`Added ${bundle.title} to cart!`);
    openCart();
  }

  function updateDishQuickQty(dishId, delta) {
    // Adjust the most recently added line for this dish
    const indices = state.cart
      .map((item, idx) => (item.dishId === dishId ? idx : -1))
      .filter((idx) => idx !== -1);
    if (indices.length === 0) {
      if (delta > 0) quickAddDish(dishId);
      return;
    }
    const targetIdx = indices[indices.length - 1];
    state.cart[targetIdx].qty += delta;
    if (state.cart[targetIdx].qty <= 0) {
      state.cart.splice(targetIdx, 1);
    }
    persistCart();
    renderCart();
    renderMenu();
  }

  function updateCartItemQty(key, delta) {
    const idx = state.cart.findIndex((item) => item.key === key);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    persistCart();
    renderCart();
    renderMenu();
  }

  function removeCartItem(key) {
    state.cart = state.cart.filter((item) => item.key !== key);
    persistCart();
    renderCart();
    renderMenu();
  }

  // Rendering Functions
  function renderCategories() {
    els.categoryBar.innerHTML = CATALOG.categories
      .map(
        (cat) => `
        <button
          type="button"
          class="cat-pill ${state.activeCategory === cat.id ? "is-active" : ""}"
          data-category="${cat.id}"
          role="tab"
          aria-selected="${state.activeCategory === cat.id}"
        >
          <span aria-hidden="true">${cat.icon}</span>
          <span>${cat.label}</span>
        </button>`
      )
      .join("");
  }

  function renderDietaryChips() {
    els.dietaryChips.innerHTML = CATALOG.dietaryFilters
      .map(
        (f) => `
        <button
          type="button"
          class="diet-chip ${state.activeDietary.has(f.id) ? "is-active" : ""}"
          data-diet="${f.id}"
          aria-pressed="${state.activeDietary.has(f.id)}"
        >
          ${f.label}
        </button>`
      )
      .join("");
  }

  function renderBundles() {
    els.bundlesGrid.innerHTML = CATALOG.bundles
      .map(
        (b) => `
        <article class="bundle-card">
          <img src="${b.image}" alt="${b.title}" class="bundle-card__img" loading="lazy" />
          <div>
            <span class="save-pill">${b.badge}</span>
            <h3 class="bundle-card__title">${b.title}</h3>
            <p class="bundle-card__desc">${b.description}</p>
            <div class="bundle-card__foot">
              <div class="bundle-price">
                <strong>${formatMoney(b.price)}</strong>
                <s>${formatMoney(b.compareAt)}</s>
              </div>
              <button type="button" class="btn btn--primary btn--sm" data-add-bundle="${b.id}">
                + Add Box
              </button>
            </div>
          </div>
        </article>`
      )
      .join("");
  }

  function getFilteredDishes() {
    const query = state.searchQuery.trim().toLowerCase();
    let list = CATALOG.dishes.filter((dish) => {
      if (state.activeCategory !== "all" && dish.category !== state.activeCategory) return false;
      if (state.favoritesOnly && !state.favorites.has(dish.id)) return false;
      for (const diet of state.activeDietary) {
        if (!dish.dietary.includes(diet)) return false;
      }
      if (query) {
        const haystack = [dish.name, dish.description, dish.category, ...dish.dietary]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (state.sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (state.sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (state.sortBy === "rating") {
      list = [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    } else if (state.sortBy === "prep-asc") {
      list = [...list].sort((a, b) => a.prepMinutes - b.prepMinutes);
    }
    return list;
  }

  function renderMenu() {
    const dishes = getFilteredDishes();
    const hasFilters =
      state.activeCategory !== "all" ||
      state.activeDietary.size > 0 ||
      state.searchQuery.trim() !== "" ||
      state.favoritesOnly;

    els.resetFiltersBtn.hidden = !hasFilters;
    els.resultsCount.textContent = state.favoritesOnly
      ? `Showing ${dishes.length} saved favorite${dishes.length === 1 ? "" : "s"}`
      : `Showing ${dishes.length} of ${CATALOG.dishes.length} dishes`;

    if (dishes.length === 0) {
      els.menuGrid.innerHTML = "";
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    els.menuGrid.innerHTML = dishes
      .map((dish) => {
        const inCartQty = getCartQuantityForDish(dish.id);
        const isFav = state.favorites.has(dish.id);
        return `
        <article class="dish-card" data-dish-id="${dish.id}">
          <div class="dish-card__media" data-open-dish="${dish.id}">
            <img src="${dish.image}" alt="${dish.name}" class="dish-card__img" loading="lazy" />
            <div class="dish-card__badges">
              <span class="tag-pill ${dish.highlight ? "tag-pill--highlight" : ""}">${dish.badge}</span>
            </div>
            <button
              type="button"
              class="fav-btn ${isFav ? "is-fav" : ""}"
              data-fav-dish="${dish.id}"
              aria-label="${isFav ? "Remove from favorites" : "Save to favorites"}"
              aria-pressed="${isFav}"
            >
              ${isFav ? "♥" : "♡"}
            </button>
          </div>
          <div class="dish-card__body">
            <div class="dish-card__meta">
              <span class="dish-rating"><span>★</span> ${dish.rating.toFixed(1)} (${dish.reviews})</span>
              <span>⏱ ${dish.prepMinutes} min · ${dish.calories} kcal</span>
            </div>
            <h3 class="dish-card__title" data-open-dish="${dish.id}">${dish.name}</h3>
            <p class="dish-card__desc">${dish.description}</p>
            <div class="dish-card__diet">
              ${dish.dietary.map((tag) => `<span class="diet-badge">${tag}</span>`).join("")}
            </div>
            <div class="dish-card__footer">
              <span class="dish-price">${formatMoney(dish.price)}</span>
              ${
                inCartQty > 0
                  ? `<div class="qty-stepper" aria-label="Quantity for ${dish.name}">
                       <button type="button" data-quick-dec="${dish.id}" aria-label="Decrease quantity">−</button>
                       <span>${inCartQty}</span>
                       <button type="button" data-quick-inc="${dish.id}" aria-label="Increase quantity">+</button>
                     </div>`
                  : `<button type="button" class="btn btn--primary btn--sm" data-quick-add="${dish.id}">
                       + Add
                     </button>`
              }
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  function renderFavoritesBadge() {
    const count = state.favorites.size;
    els.favoritesCount.textContent = count;
    els.favoritesCount.hidden = count === 0;
    els.favoritesToggleBtn.setAttribute("aria-pressed", String(state.favoritesOnly));
  }

  function renderCart() {
    const totals = calculateTotals();
    els.cartCount.textContent = totals.totalCount;
    els.cartHeaderTotal.textContent = formatMoney(totals.total);

    const progressPct = Math.min(100, (totals.subtotal / FREE_DELIVERY_THRESHOLD) * 100);
    els.freeDeliveryProgress.style.width = `${progressPct}%`;

    if (totals.subtotal >= FREE_DELIVERY_THRESHOLD) {
      els.freeDeliveryText.innerHTML = `🎉 You unlocked <strong>Free Express Delivery</strong>!`;
    } else {
      const remaining = FREE_DELIVERY_THRESHOLD - totals.subtotal;
      els.freeDeliveryText.innerHTML = `Add <strong>${formatMoney(remaining)}</strong> more for free express delivery`;
    }

    if (state.cart.length === 0) {
      els.cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty__icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Explore our wood-fired pizzas, harvest bowls, and handmade pasta to start your order.</p>
        </div>`;
      els.cartFooter.hidden = true;
      return;
    }

    els.cartFooter.hidden = false;
    els.cartItemsContainer.innerHTML = state.cart
      .map(
        (item) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.title}" class="cart-item__img" />
          <div>
            <div class="cart-item__top">
              <h4 class="cart-item__title">${item.title}</h4>
              <strong>${formatMoney(item.unitPrice * item.qty)}</strong>
            </div>
            <p class="cart-item__meta">
              ${item.optionName}${item.addonNames.length ? " · + " + item.addonNames.join(", ") : ""}
            </p>
            <div class="cart-item__bottom">
              <div class="qty-stepper">
                <button type="button" data-cart-dec="${item.key}" aria-label="Decrease">−</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-inc="${item.key}" aria-label="Increase">+</button>
              </div>
              <button type="button" class="cart-item__remove" data-cart-remove="${item.key}">Remove</button>
            </div>
          </div>
        </div>`
      )
      .join("");

    // Promo state
    if (state.promoCode && CATALOG.promoCodes[state.promoCode]) {
      els.appliedPromo.hidden = false;
      els.appliedPromoLabel.textContent = "✓ " + CATALOG.promoCodes[state.promoCode].label;
      els.promoForm.hidden = true;
    } else {
      els.appliedPromo.hidden = true;
      els.promoForm.hidden = false;
    }

    // Tip pills
    els.tipPills.querySelectorAll(".tip-pill").forEach((pill) => {
      pill.classList.toggle("is-active", Number(pill.dataset.tip) === state.tipPercent);
    });

    // Summary rows
    els.summarySubtotal.textContent = formatMoney(totals.subtotal);
    if (totals.discount > 0) {
      els.summaryDiscountRow.hidden = false;
      els.summaryDiscount.textContent = "-" + formatMoney(totals.discount);
    } else {
      els.summaryDiscountRow.hidden = true;
    }
    els.summaryDelivery.textContent = totals.deliveryFee === 0 ? "FREE" : formatMoney(totals.deliveryFee);
    els.summaryTip.textContent = formatMoney(totals.tipAmount);
    els.summaryTax.textContent = formatMoney(totals.taxAmount);
    els.summaryTotal.textContent = formatMoney(totals.total);
  }

  function renderDeliveryHeader() {
    els.headerAddressLabel.textContent = `${state.delivery.shortArea} · ${state.delivery.eta}`;
    els.headerSlotLabel.textContent = state.delivery.slotLabel;
    els.locationArea.value = state.delivery.address;
    els.checkoutAddress.value = state.delivery.address;
  }

  function renderOrdersBadge() {
    const count = state.orders.length;
    els.ordersCount.textContent = count;
    els.ordersCount.hidden = count === 0;
  }

  // Dish Quick-View Modal
  function openDishModal(dishId) {
    const dish = getDishById(dishId);
    if (!dish) return;
    state.modalDishId = dishId;
    state.modalOptionIndex = 0;
    state.modalAddonIds = new Set();
    renderDishModalContent();
    els.dishModalOverlay.hidden = false;
  }

  function renderDishModalContent() {
    const dish = getDishById(state.modalDishId);
    if (!dish) return;
    const chosenOption = dish.options.choices[state.modalOptionIndex];
    const addonsTotal = dish.addons
      .filter((a) => state.modalAddonIds.has(a.id))
      .reduce((sum, a) => sum + a.price, 0);
    const unitPrice = dish.price + chosenOption.delta + addonsTotal;

    els.dishModalBody.innerHTML = `
      <div class="dish-modal__media">
        <img src="${dish.image}" alt="${dish.name}" />
      </div>
      <div class="dish-modal__content">
        <div>
          <div class="dish-card__meta">
            <span class="dish-rating"><span>★</span> ${dish.rating.toFixed(1)} (${dish.reviews} reviews)</span>
            <span>⏱ ${dish.prepMinutes} min · ${dish.calories} kcal</span>
          </div>
          <h2 id="dish-modal-title" class="dish-modal__title">${dish.name}</h2>
          <p class="dish-card__desc" style="margin-top:0.5rem;">${dish.description}</p>
        </div>

        <div class="option-group">
          <h4>${dish.options.label}</h4>
          <div class="option-pills">
            ${dish.options.choices
              .map(
                (opt, idx) => `
              <button
                type="button"
                class="option-pill ${idx === state.modalOptionIndex ? "is-selected" : ""}"
                data-modal-option="${idx}"
              >
                ${opt.name}${opt.delta > 0 ? ` (+${formatMoney(opt.delta)})` : ""}
              </button>`
              )
              .join("")}
          </div>
        </div>

        <div class="option-group">
          <h4>Chef Add-Ons (Optional)</h4>
          <div class="addon-list">
            ${dish.addons
              .map(
                (addon) => `
              <label class="addon-item">
                <span>
                  <input type="checkbox" data-modal-addon="${addon.id}" ${
                    state.modalAddonIds.has(addon.id) ? "checked" : ""
                  } />
                  ${addon.name}
                </span>
                <strong>+${formatMoney(addon.price)}</strong>
              </label>`
              )
              .join("")}
          </div>
        </div>

        <button type="button" class="btn btn--primary btn--lg btn--block" id="modal-add-btn">
          Add to Cart · ${formatMoney(unitPrice)}
        </button>
      </div>`;
  }

  function closeDishModal() {
    els.dishModalOverlay.hidden = true;
    state.modalDishId = null;
  }

  function openCart() {
    els.cartBackdrop.hidden = false;
    els.cartDrawer.hidden = false;
  }

  function closeCart() {
    els.cartBackdrop.hidden = true;
    els.cartDrawer.hidden = true;
  }

  function openCheckout() {
    const totals = calculateTotals();
    if (totals.totalCount === 0) return;
    els.checkoutItemCount.textContent = totals.totalCount;
    els.checkoutTotalAmount.textContent = formatMoney(totals.total);
    els.checkoutAddress.value = state.delivery.address;
    closeCart();
    els.checkoutModalOverlay.hidden = false;
  }

  function getOrderStage(order) {
    const elapsedSec = (Date.now() - order.createdAt) / 1000;
    if (elapsedSec > 45) return 3;
    if (elapsedSec > 25) return 2;
    if (elapsedSec > 8) return 1;
    return 0;
  }

  function renderOrdersModal() {
    const stages = ["Confirmed", "Chef Preparing", "Out for Delivery", "Delivered"];
    if (state.orders.length === 0) {
      els.ordersModalBody.innerHTML = `
        <div class="cart-empty" style="padding:2.5rem 1rem;">
          <div class="cart-empty__icon">🧾</div>
          <h3>No orders yet</h3>
          <p>Place your first order from the menu to watch live kitchen &amp; courier tracking here.</p>
        </div>`;
      return;
    }

    els.ordersModalBody.innerHTML = state.orders
      .slice()
      .reverse()
      .map((order) => {
        const currentStage = getOrderStage(order);
        return `
        <article class="order-card">
          <div class="order-card__head">
            <div>
              <strong>Order #${order.id}</strong>
              <div style="font-size:0.8rem;color:var(--ink-muted);">
                ${new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · ${escapeHtml(order.address)}
              </div>
            </div>
            <span class="status-pill">${stages[currentStage]}</span>
          </div>
          <div class="tracker-steps">
            ${stages
              .map(
                (label, idx) => `
              <div class="tracker-step ${idx <= currentStage ? "is-done" : ""}">
                <div class="tracker-step__bar"></div>
                <span>${label}</span>
              </div>`
              )
              .join("")}
          </div>
          <div style="font-size:0.84rem;color:var(--ink-muted);margin-bottom:0.65rem;">
            ${order.items.map((i) => `${i.qty}× ${i.title}`).join(", ")}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>Total Paid: ${formatMoney(order.total)} (${escapeHtml(order.paymentMethod)})</strong>
            <button type="button" class="btn btn--outline btn--sm" data-reorder-id="${order.id}">Reorder</button>
          </div>
        </article>`;
      })
      .join("");
  }

  function openOrdersModal() {
    renderOrdersModal();
    els.ordersModalOverlay.hidden = false;
  }

  // Event Wiring
  document.addEventListener("click", (e) => {
    const target = e.target;

    const catBtn = target.closest("[data-category]");
    if (catBtn) {
      state.activeCategory = catBtn.dataset.category;
      renderCategories();
      renderMenu();
      return;
    }

    const dietBtn = target.closest("[data-diet]");
    if (dietBtn) {
      const id = dietBtn.dataset.diet;
      if (state.activeDietary.has(id)) state.activeDietary.delete(id);
      else state.activeDietary.add(id);
      renderDietaryChips();
      renderMenu();
      return;
    }

    const favBtn = target.closest("[data-fav-dish]");
    if (favBtn) {
      const id = favBtn.dataset.favDish;
      if (state.favorites.has(id)) {
        state.favorites.delete(id);
        showToast("Removed from favorites");
      } else {
        state.favorites.add(id);
        showToast("Saved to favorites");
      }
      saveStorage(STORAGE_KEYS.favorites, [...state.favorites]);
      renderFavoritesBadge();
      renderMenu();
      return;
    }

    const openDishEl = target.closest("[data-open-dish]");
    if (openDishEl && !target.closest("[data-fav-dish]")) {
      openDishModal(openDishEl.dataset.openDish);
      return;
    }

    const quickAddBtn = target.closest("[data-quick-add]");
    if (quickAddBtn) {
      quickAddDish(quickAddBtn.dataset.quickAdd);
      return;
    }

    const quickIncBtn = target.closest("[data-quick-inc]");
    if (quickIncBtn) {
      updateDishQuickQty(quickIncBtn.dataset.quickInc, 1);
      return;
    }

    const quickDecBtn = target.closest("[data-quick-dec]");
    if (quickDecBtn) {
      updateDishQuickQty(quickDecBtn.dataset.quickDec, -1);
      return;
    }

    const addBundleBtn = target.closest("[data-add-bundle]");
    if (addBundleBtn) {
      addBundleToCart(addBundleBtn.dataset.addBundle);
      return;
    }

    const cartInc = target.closest("[data-cart-inc]");
    if (cartInc) {
      updateCartItemQty(cartInc.dataset.cartInc, 1);
      return;
    }

    const cartDec = target.closest("[data-cart-dec]");
    if (cartDec) {
      updateCartItemQty(cartDec.dataset.cartDec, -1);
      return;
    }

    const cartRemove = target.closest("[data-cart-remove]");
    if (cartRemove) {
      removeCartItem(cartRemove.dataset.cartRemove);
      return;
    }

    const modalOptionBtn = target.closest("[data-modal-option]");
    if (modalOptionBtn) {
      state.modalOptionIndex = Number(modalOptionBtn.dataset.modalOption);
      renderDishModalContent();
      return;
    }

    if (target.closest("#modal-add-btn")) {
      const dish = getDishById(state.modalDishId);
      if (!dish) return;
      const opt = dish.options.choices[state.modalOptionIndex];
      const chosenAddons = dish.addons.filter((a) => state.modalAddonIds.has(a.id));
      const unitPrice = dish.price + opt.delta + chosenAddons.reduce((s, a) => s + a.price, 0);
      addToCart({
        dishId: dish.id,
        title: dish.name,
        image: dish.image,
        unitPrice,
        optionName: opt.name,
        addonNames: chosenAddons.map((a) => a.name),
        qty: 1
      });
      closeDishModal();
      showToast(`Added customized ${dish.name} to cart`);
      return;
    }

    const tipBtn = target.closest("[data-tip]");
    if (tipBtn) {
      state.tipPercent = Number(tipBtn.dataset.tip);
      saveStorage(STORAGE_KEYS.tip, state.tipPercent);
      renderCart();
      return;
    }

    const promoCopyBtn = target.closest("[data-promo]");
    if (promoCopyBtn) {
      const code = promoCopyBtn.dataset.promo;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      state.promoCode = code;
      saveStorage(STORAGE_KEYS.promo, code);
      renderCart();
      showToast(`Promo code ${code} copied & applied!`);
      return;
    }

    const reorderBtn = target.closest("[data-reorder-id]");
    if (reorderBtn) {
      const order = state.orders.find((o) => o.id === reorderBtn.dataset.reorderId);
      if (!order) return;
      order.items.forEach((item) => addToCart(item));
      els.ordersModalOverlay.hidden = true;
      openCart();
      showToast(`Added items from Order #${order.id} to cart`);
    }
  });

  els.dishModalBody.addEventListener("change", (e) => {
    const addonBox = e.target.closest("[data-modal-addon]");
    if (addonBox) {
      const id = addonBox.dataset.modalAddon;
      if (addonBox.checked) state.modalAddonIds.add(id);
      else state.modalAddonIds.delete(id);
      renderDishModalContent();
    }
  });

  els.searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderMenu();
  });

  els.sortSelect.addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderMenu();
  });

  function resetAllFilters() {
    state.activeCategory = "all";
    state.activeDietary.clear();
    state.searchQuery = "";
    state.favoritesOnly = false;
    els.searchInput.value = "";
    renderCategories();
    renderDietaryChips();
    renderFavoritesBadge();
    renderMenu();
  }

  els.resetFiltersBtn.addEventListener("click", resetAllFilters);
  els.emptyResetBtn.addEventListener("click", resetAllFilters);

  els.favoritesToggleBtn.addEventListener("click", () => {
    state.favoritesOnly = !state.favoritesOnly;
    renderFavoritesBadge();
    renderMenu();
    document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
  });

  els.addFeastBundleBtn.addEventListener("click", () => addBundleToCart("bundle-duo"));
  els.cartOpenBtn.addEventListener("click", openCart);
  els.cartCloseBtn.addEventListener("click", closeCart);
  els.cartBackdrop.addEventListener("click", closeCart);

  els.dishModalClose.addEventListener("click", closeDishModal);
  els.dishModalOverlay.addEventListener("click", (e) => {
    if (e.target === els.dishModalOverlay) closeDishModal();
  });

  els.deliveryPill.addEventListener("click", () => {
    els.locationModalOverlay.hidden = false;
  });
  els.locationModalClose.addEventListener("click", () => {
    els.locationModalOverlay.hidden = true;
  });
  els.locationModalOverlay.addEventListener("click", (e) => {
    if (e.target === els.locationModalOverlay) els.locationModalOverlay.hidden = true;
  });
  els.locationForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const addr = els.locationArea.value.trim();
    const [slotLabel, eta] = els.locationSlot.value.split("|");
    const parts = addr.split(",");
    const shortArea = (parts[parts.length - 1] || addr).trim();
    state.delivery = { address: addr, shortArea, slotLabel, eta };
    saveStorage(STORAGE_KEYS.delivery, state.delivery);
    renderDeliveryHeader();
    renderCart();
    els.locationModalOverlay.hidden = true;
    showToast(`Delivery updated: ${shortArea} (${eta})`);
  });

  els.promoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = els.promoInput.value.trim().toUpperCase();
    if (!CATALOG.promoCodes[code]) {
      showToast("Invalid code. Try FRESH15 or FREEDEL");
      return;
    }
    state.promoCode = code;
    saveStorage(STORAGE_KEYS.promo, code);
    els.promoInput.value = "";
    renderCart();
    showToast(`Applied ${code}!`);
  });

  els.removePromoBtn.addEventListener("click", () => {
    state.promoCode = null;
    saveStorage(STORAGE_KEYS.promo, null);
    renderCart();
    showToast("Promo code removed");
  });

  els.checkoutBtn.addEventListener("click", openCheckout);
  els.checkoutModalClose.addEventListener("click", () => {
    els.checkoutModalOverlay.hidden = true;
  });
  els.checkoutModalOverlay.addEventListener("click", (e) => {
    if (e.target === els.checkoutModalOverlay) els.checkoutModalOverlay.hidden = true;
  });

  els.checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const totals = calculateTotals();
    if (totals.totalCount === 0) return;

    const paymentMethod = new FormData(els.checkoutForm).get("paymentMethod");
    const newOrder = {
      id: Math.floor(100000 + Math.random() * 900000).toString(),
      createdAt: Date.now(),
      customer: document.getElementById("checkout-name").value.trim(),
      address: els.checkoutAddress.value.trim(),
      paymentMethod,
      total: totals.total,
      items: state.cart.map((i) => ({ ...i }))
    };

    state.orders.push(newOrder);
    saveStorage(STORAGE_KEYS.orders, state.orders);
    state.cart = [];
    persistCart();
    renderCart();
    renderMenu();
    renderOrdersBadge();

    els.checkoutModalOverlay.hidden = true;
    showToast(`Order #${newOrder.id} confirmed! Preparing now.`);
    openOrdersModal();
  });

  els.ordersBtn.addEventListener("click", openOrdersModal);
  els.ordersModalClose.addEventListener("click", () => {
    els.ordersModalOverlay.hidden = true;
  });
  els.ordersModalOverlay.addEventListener("click", (e) => {
    if (e.target === els.ordersModalOverlay) els.ordersModalOverlay.hidden = true;
  });

  els.newsletterForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("newsletter-email");
    showToast(`Subscribed ${input.value}! Watch your inbox for weekly drops.`);
    input.value = "";
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
      e.preventDefault();
      els.searchInput.focus();
    }
    if (e.key === "Escape") {
      closeCart();
      closeDishModal();
      els.locationModalOverlay.hidden = true;
      els.checkoutModalOverlay.hidden = true;
      els.ordersModalOverlay.hidden = true;
    }
  });

  // Live refresh of order tracker if open
  setInterval(() => {
    if (!els.ordersModalOverlay.hidden) {
      renderOrdersModal();
    }
  }, 5000);

  // Initial Render
  renderCategories();
  renderDietaryChips();
  renderBundles();
  renderMenu();
  renderCart();
  renderFavoritesBadge();
  renderOrdersBadge();
  renderDeliveryHeader();
})();
