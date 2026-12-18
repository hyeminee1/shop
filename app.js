import {
  filterProducts,
  filterProductsByCategory,
  filterProductsByLifestyle,
} from "./search.js";
import {
  addItem,
  removeItem,
  setQuantity,
  summarize,
  toLines,
} from "./cart.js";
import {
  createUserScopedStorage,
  loadPendingOrderGuard as loadStoredPendingOrderGuard,
  loadCart,
  loadWishlist,
  matchesPendingOrderCart,
  removePendingOrderGuard as removeStoredPendingOrderGuard,
  saveCart,
  saveWishlist,
  savePendingOrderGuard as saveStoredPendingOrderGuard,
  STORAGE_KEY,
  toggleWishlistItem,
  WISHLIST_STORAGE_KEY,
} from "./storage.js";
import { shoppingService } from "./shopping-service.js";
import { orderService } from "./order-service.js";
import {
  getAuthUnavailableMessage,
  getCurrentSession,
  sendPasswordReset,
  signIn,
  signOut,
  signUp,
  subscribeToAuthChanges,
  updatePassword,
} from "./auth-service.js";

const productsList = document.querySelector("#products");
const message = document.querySelector("#message");
const count = document.querySelector("#count");
const routeNotice = document.querySelector("#route-notice");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const cartList = document.querySelector("#cart");
const summaryElement = document.querySelector("#summary");
const cartMessage = document.querySelector("#cart-message");
const cartPageList = document.querySelector("#cart-page-list");
const cartPageSummary = document.querySelector("#cart-page-summary");
const cartPageMessage = document.querySelector("#cart-page-message");
const checkoutForm = document.querySelector("#checkout-form");
const checkoutEmpty = document.querySelector("#checkout-empty");
const checkoutMessage = document.querySelector("#checkout-message");
const checkoutExistingOrderLink = document.querySelector(
  "#checkout-existing-order-link",
);
const checkoutAccountEmail = document.querySelector("#checkout-account-email");
const checkoutBuyerName = document.querySelector("#checkout-buyer-name");
const checkoutRecipientName = document.querySelector("#checkout-recipient-name");
const checkoutRecipientPhone = document.querySelector("#checkout-recipient-phone");
const checkoutPostalCode = document.querySelector("#checkout-postal-code");
const checkoutAddressLine1 = document.querySelector("#checkout-address-line1");
const checkoutAddressLine2 = document.querySelector("#checkout-address-line2");
const checkoutDeliveryMessage = document.querySelector(
  "#checkout-delivery-message",
);
const checkoutItems = document.querySelector("#checkout-items");
const checkoutSubtotal = document.querySelector("#checkout-subtotal");
const checkoutShipping = document.querySelector("#checkout-shipping");
const checkoutTotal = document.querySelector("#checkout-total");
const checkoutSubmit = document.querySelector("#checkout-submit");
const ordersMessage = document.querySelector("#orders-message");
const ordersEmpty = document.querySelector("#orders-empty");
const ordersList = document.querySelector("#orders-list");
const orderDetailMessage = document.querySelector("#order-detail-message");
const orderDetailContent = document.querySelector("#order-detail-content");
const orderDetailNumber = document.querySelector("#order-detail-number");
const orderDetailDate = document.querySelector("#order-detail-date");
const orderDetailStatus = document.querySelector("#order-detail-status");
const orderProgress = document.querySelector("#order-progress");
const orderDetailItems = document.querySelector("#order-detail-items");
const orderDetailSubtotal = document.querySelector("#order-detail-subtotal");
const orderDetailShipping = document.querySelector("#order-detail-shipping");
const orderDetailTotal = document.querySelector("#order-detail-total");
const orderCompleteNumber = document.querySelector("#order-complete-number");
const orderCompleteContent = document.querySelector("#order-complete-content");
const orderCompleteDate = document.querySelector("#order-complete-date");
const orderCompletePayment = document.querySelector("#order-complete-payment");
const orderCompleteStatus = document.querySelector("#order-complete-status");
const orderCompleteItems = document.querySelector("#order-complete-items");
const orderCompleteSubtotal = document.querySelector("#order-complete-subtotal");
const orderCompleteShipping = document.querySelector("#order-complete-shipping");
const orderCompleteTotal = document.querySelector("#order-complete-total");
const orderCompleteMessage = document.querySelector("#order-complete-message");
const cartCount = document.querySelector("#cart-count");
const cartToggle = document.querySelector("#cart-toggle");
const cartDialog = document.querySelector("#cart-dialog");
const cartClose = document.querySelector("#cart-close");
const wishlistToggle = document.querySelector("#wishlist-toggle");
const wishlistCount = document.querySelector("#wishlist-count");
const wishlistMessage = document.querySelector("#wishlist-message");
const wishlistEmpty = document.querySelector("#wishlist-empty");
const wishlistShopLink = document.querySelector("#wishlist-shop-link");
const wishlistProducts = document.querySelector("#wishlist-products");
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");
const searchToggle = document.querySelector("#search-toggle");
const siteHeader = document.querySelector(".site-header");
const authNavLink = document.querySelector("#auth-nav-link");
const signupForm = document.querySelector("#signup-form");
const signupEmail = document.querySelector("#signup-email");
const signupPassword = document.querySelector("#signup-password");
const signupPasswordConfirm = document.querySelector("#signup-password-confirm");
const signupMessage = document.querySelector("#signup-message");
const loginForm = document.querySelector("#login-form");
const loginEmail = document.querySelector("#login-email");
const loginPassword = document.querySelector("#login-password");
const loginMessage = document.querySelector("#login-message");
const passwordResetButton = document.querySelector("#password-reset-button");
const resetPasswordForm = document.querySelector("#reset-password-form");
const resetPasswordInput = document.querySelector("#reset-password");
const resetPasswordConfirm = document.querySelector("#reset-password-confirm");
const resetPasswordMessage = document.querySelector("#reset-password-message");
const accountEmail = document.querySelector("#account-email");
const accountCreatedAt = document.querySelector("#account-created-at");
const accountCartCount = document.querySelector("#account-cart-count");
const accountWishlistCount = document.querySelector("#account-wishlist-count");
const accountMessage = document.querySelector("#account-message");
const accountPasswordResetButton = document.querySelector(
  "#account-password-reset-button",
);
const signoutButton = document.querySelector("#signout-button");
const shoppingDataRetryButton = document.querySelector("#shopping-data-retry-button");
const localDataMigration = document.querySelector("#local-data-migration");
const memberMigrationOption = document.querySelector("#member-migration-option");
const memberMigrationCheckbox = document.querySelector("#member-migration-checkbox");
const memberMigrationDescription = document.querySelector("#member-migration-description");
const guestMigrationOption = document.querySelector("#guest-migration-option");
const guestMigrationCheckbox = document.querySelector("#guest-migration-checkbox");
const guestMigrationDescription = document.querySelector("#guest-migration-description");
const migrationMessage = document.querySelector("#migration-message");
const migrateDataButton = document.querySelector("#migrate-data-button");
const dismissMigrationButton = document.querySelector("#dismiss-migration-button");
const authConfigWarnings = [
  document.querySelector("#signup-config-warning"),
  document.querySelector("#login-config-warning"),
  document.querySelector("#reset-config-warning"),
];
const catalogArea = document.querySelector("#catalog-area");
const categorySidebar = document.querySelector("#category-sidebar");
const categoryPageTitle = document.querySelector("#category-page-title");
const lifestyleSection = document.querySelector("#lifestyle-section");
const heroImage = document.querySelector("#hero-image");
const homeLifestyleSlot = document.querySelector("#home-lifestyle-slot");
const lifestylePageSlot = document.querySelector("#lifestyle-page-slot");
const pageViews = new Map(
  [...document.querySelectorAll("[data-page-view]")].map((view) => [
    view.dataset.pageView,
    view,
  ]),
);
const catalogSlots = {
  home: document.querySelector("#home-catalog-slot"),
  shop: document.querySelector("#shop-catalog-slot"),
  category: document.querySelector("#category-catalog-slot"),
  lifestyle: document.querySelector("#lifestyle-catalog-slot"),
  new: document.querySelector("#new-catalog-slot"),
  best: document.querySelector("#best-catalog-slot"),
  gift: document.querySelector("#gift-catalog-slot"),
};
const state = {
  cart: [],
  wishlist: [],
  products: [],
  productsById: new Map(),
  user: null,
};
let activeStorage = localStorage;
let authInitialized = false;
let memberCartReady = false;
let memberWishlistReady = false;
let userChangeGeneration = 0;
let memberDataLoadPromise = Promise.resolve(true);
let pendingMigrationSources = [];
let cartMutationQueue = Promise.resolve();
let wishlistMutationQueue = Promise.resolve();
let checkoutSubmitting = false;
let orderViewGeneration = 0;
let pendingSavedOrderGuard = null;
let lastOrderCartClearWarning = "";
const ORDER_STATUS_LABELS = {
  received: "주문 접수",
  preparing: "상품 준비 중",
  shipping: "배송 중",
  delivered: "배송 완료",
};
const ORDER_PAYMENT_LABELS = {
  virtual_card: "가상 카드",
  virtual_transfer: "가상 계좌이체",
  virtual_mobile: "가상 휴대폰 결제",
};
const ORDER_STATUS_STEPS = Object.keys(ORDER_STATUS_LABELS);
const heroImagePath = "images/main-banner.png";
let currentRoute = { page: "home", slug: "all" };
let focusSearchAfterRoute = false;

const productArtwork = {
  P01: { background: "#eee5d9" },
  P02: { background: "#e7e2d8" },
  P03: { background: "#f0e9df" },
};

const categoryCollections = [
  {
    slug: "mug",
    title: "머그컵",
    description: "머그컵과 컵 관련 상품을 만나보세요.",
  },
  {
    slug: "bag",
    title: "에코백 및 가방",
    description: "가볍게 함께하기 좋은 가방을 둘러보세요.",
  },
  {
    slug: "stationery",
    title: "노트 및 문구",
    description: "기록하는 시간을 위한 노트와 문구입니다.",
  },
  {
    slug: "desk",
    title: "데스크 소품",
    description: "책상 위에 둘 소품을 준비하고 있습니다.",
  },
  {
    slug: "living",
    title: "생활소품",
    description: "일상에 필요한 생활소품을 준비하고 있습니다.",
  },
];

const lifestyleCollections = [
  {
    slug: "single",
    title: "1인 가구",
    description: "작은 공간에서도 편리하게 사용하는 생활소품",
    imagePath: "images/lifestyle-single.png",
    imageAlt: "작은 원룸의 정돈된 책상과 생활소품",
  },
  {
    slug: "student",
    title: "대학생",
    description: "공부와 캠퍼스 생활에 필요한 실용적인 아이템",
    imagePath: "images/lifestyle-student.png",
    imageAlt: "캠퍼스 생활에 어울리는 노트와 에코백",
  },
  {
    slug: "office",
    title: "직장인",
    description: "업무 공간과 출퇴근 일상을 위한 아이템",
    imagePath: "images/lifestyle-office.png",
    imageAlt: "노트북, 머그컵, 문구가 놓인 업무 공간",
  },
  {
    slug: "home-cafe",
    title: "홈카페",
    description: "집에서도 특별한 시간을 즐기기 위한 아이템",
    imagePath: "images/lifestyle-homecafe.jpg",
    imageAlt: "햇살이 들어오는 테이블과 커피잔",
  },
];

function closeMobileMenu() {
  mainNav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "메뉴 열기");
}

function handleMobileMenuKeydown(event) {
  if (event.key === "Escape" && mainNav.classList.contains("is-open")) {
    closeMobileMenu();
    menuToggle.focus();
  }
}

function navigateToRoute(route) {
  const hash = `#${route}`;
  if (location.hash === hash) {
    renderRoute();
  } else {
    location.hash = route;
  }
}

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
});

mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    closeMobileMenu();
  }
});

mainNav.addEventListener("keydown", handleMobileMenuKeydown);
menuToggle.addEventListener("keydown", handleMobileMenuKeydown);

searchToggle.addEventListener("click", () => {
  if (currentRoute.page === "shop") {
    searchInput.focus();
    return;
  }

  focusSearchAfterRoute = true;
  navigateToRoute("shop");
});

cartToggle.addEventListener("click", () => {
  if (!cartDialog.open) {
    cartDialog.showModal();
  }
});

wishlistToggle.addEventListener("click", () => {
  navigateToRoute("wishlist");
});

cartClose.addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) {
    cartDialog.close();
  } else if (event.target.closest(".cart-page-link")) {
    cartDialog.close();
  }
});

function updateAuthNavigation() {
  const signedIn = Boolean(state.user);
  authNavLink.href = signedIn ? "#account" : "#login";
  authNavLink.textContent = signedIn ? "MY PAGE" : "LOGIN";
}

function renderAccountShoppingCounts() {
  const cartItemCount = state.cart.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  const wishlistItemCount = state.wishlist.filter((productId) =>
    state.productsById.has(productId),
  ).length;

  accountCartCount.textContent = state.user
    ? memberCartReady
      ? String(cartItemCount)
      : "—"
    : String(cartItemCount);
  accountWishlistCount.textContent = state.user
    ? memberWishlistReady
      ? String(wishlistItemCount)
      : "—"
    : String(wishlistItemCount);
}

function renderAccountMemberDetails() {
  accountEmail.textContent = state.user?.email ?? "";
  const createdAt = state.user?.created_at
    ? new Date(state.user.created_at)
    : null;
  const validCreatedAt =
    createdAt && Number.isFinite(createdAt.getTime()) ? createdAt : null;
  accountCreatedAt.textContent = validCreatedAt
    ? new Intl.DateTimeFormat("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(validCreatedAt)
    : "확인할 수 없습니다.";
  if (validCreatedAt) {
    accountCreatedAt.dateTime = validCreatedAt.toISOString();
  } else {
    accountCreatedAt.removeAttribute("datetime");
  }
  renderAccountShoppingCounts();
}

function updateAuthConfigurationWarnings() {
  const warning = getAuthUnavailableMessage();
  for (const element of authConfigWarnings) {
    element.textContent = warning;
    element.hidden = !warning;
  }
}

function loadSavedShoppingData() {
  activeStorage = localStorage;
  memberCartReady = true;
  memberWishlistReady = true;
  const { cart, warning } = loadCart(activeStorage, state.products);
  const wishlist = loadWishlist(activeStorage, state.products);
  state.cart = cart;
  state.wishlist = wishlist.productIds;
  setCartMessage(warning || "");
  wishlistMessage.textContent = wishlist.warning || "";
  shoppingDataRetryButton.hidden = true;
  localDataMigration.hidden = true;
  renderCart();
  renderWishlist();
}

function migrationReviewKey(sourceId, userId) {
  return `baram-migration-reviewed:${sourceId}:user:${encodeURIComponent(userId)}`;
}

function readMigrationSource(sourceId, userId) {
  const userSuffix = `:user:${encodeURIComponent(userId)}`;
  const storage =
    sourceId === "member"
      ? createUserScopedStorage(localStorage, userId)
      : localStorage;
  const rawCart = localStorage.getItem(
    sourceId === "member" ? `${STORAGE_KEY}${userSuffix}` : STORAGE_KEY,
  );
  const rawWishlist = localStorage.getItem(
    sourceId === "member"
      ? `${WISHLIST_STORAGE_KEY}${userSuffix}`
      : WISHLIST_STORAGE_KEY,
  );
  const cart = loadCart(storage, state.products);
  const wishlist = loadWishlist(storage, state.products);
  return {
    id: sourceId,
    snapshot: JSON.stringify({ rawCart, rawWishlist }),
    cart: cart.cart,
    wishlist: wishlist.productIds,
    warnings: [cart.warning, wishlist.warning].filter(Boolean),
  };
}

function getAvailableMigrationSources(userId) {
  return ["member", "guest"]
    .map((sourceId) => {
      const source = readMigrationSource(sourceId, userId);
      const review = localStorage.getItem(migrationReviewKey(sourceId, userId));
      return {
        ...source,
        reviewed: review === source.snapshot,
      };
    })
    .filter(
      (source) =>
        !source.reviewed &&
        (source.cart.length > 0 ||
          source.wishlist.length > 0 ||
          source.warnings.length > 0),
    );
}

function updateMigrationButtonState() {
  migrateDataButton.disabled =
    !memberMigrationCheckbox.checked && !guestMigrationCheckbox.checked;
}

function updateMigrationPanel(userId) {
  pendingMigrationSources = getAvailableMigrationSources(userId);
  const memberSource = pendingMigrationSources.find(
    (source) => source.id === "member",
  );
  const guestSource = pendingMigrationSources.find(
    (source) => source.id === "guest",
  );

  memberMigrationOption.hidden = !memberSource;
  guestMigrationOption.hidden = !guestSource;
  memberMigrationCheckbox.checked = false;
  guestMigrationCheckbox.checked = false;
  memberMigrationDescription.textContent = memberSource
    ? `이전 회원 데이터 (장바구니 ${memberSource.cart.length}개, 찜 ${memberSource.wishlist.length}개)`
    : "";
  guestMigrationDescription.textContent = guestSource
    ? `비회원 데이터 (장바구니 ${guestSource.cart.length}개, 찜 ${guestSource.wishlist.length}개)`
    : "";
  migrationMessage.textContent = pendingMigrationSources
    .flatMap((source) => source.warnings)
    .join(" ");
  migrateDataButton.disabled = true;
  localDataMigration.hidden = pendingMigrationSources.length === 0;
}

function setMemberShoppingData(data) {
  state.cart = data.cart;
  state.wishlist = data.productIds;
  memberCartReady = true;
  memberWishlistReady = true;
  setCartMessage(data.cartWarning || "");
  wishlistMessage.textContent = data.wishlistWarning || "";
  shoppingDataRetryButton.hidden = true;
  renderCart();
  renderWishlist();
  if (currentRoute.page === "checkout") {
    renderCheckoutPage();
  }
}

async function loadAuthenticatedShoppingData(userId, generation) {
  if (!state.products.length) {
    return true;
  }

  memberCartReady = false;
  memberWishlistReady = false;
  try {
    const data = await shoppingService.load(userId, state.products);
    if (generation !== userChangeGeneration || state.user?.id !== userId) {
      return false;
    }
    setMemberShoppingData(data);
    accountMessage.textContent = "";
    updateMigrationPanel(userId);
    return true;
  } catch (error) {
    if (generation !== userChangeGeneration || state.user?.id !== userId) {
      return false;
    }
    console.error("회원별 장바구니와 찜 목록을 불러오지 못했습니다.", error);
    state.cart = [];
    state.wishlist = [];
    setCartMessage("회원 장바구니를 불러오지 못했습니다. 다시 시도해 주세요.");
    wishlistMessage.textContent =
      "회원 찜 목록을 불러오지 못했습니다. 다시 시도해 주세요.";
    message.textContent =
      "회원 장바구니와 찜 목록을 불러오지 못했습니다. 마이페이지에서 다시 시도해 주세요.";
    accountMessage.textContent =
      "회원 데이터를 불러오지 못했습니다. 연결과 RLS 설정을 확인한 뒤 다시 시도해 주세요.";
    shoppingDataRetryButton.hidden = false;
    localDataMigration.hidden = true;
    renderCart();
    renderWishlist();
    if (currentRoute.page === "checkout") {
      checkoutMessage.textContent =
        "회원 장바구니를 불러오지 못했습니다. 마이페이지에서 다시 시도해 주세요.";
    }
    return false;
  }
}

async function setCurrentUser(user) {
  const previousUserId = state.user?.id ?? null;
  const nextUserId = user?.id ?? null;
  state.user = user;
  renderAccountMemberDetails();
  updateAuthNavigation();

  if (previousUserId === nextUserId) {
    return nextUserId ? memberDataLoadPromise : true;
  }

  orderViewGeneration += 1;
  ordersList.replaceChildren();
  ordersEmpty.hidden = true;
  ordersMessage.textContent = "";
  orderDetailContent.hidden = true;
  orderDetailMessage.textContent = "";
  orderCompleteContent.hidden = true;
  orderCompleteNumber.textContent = "";
  orderCompleteMessage.textContent = "";
  pendingSavedOrderGuard = null;
  lastOrderCartClearWarning = "";

  const generation = ++userChangeGeneration;
  pendingMigrationSources = [];
  localDataMigration.hidden = true;

  if (!user) {
    memberDataLoadPromise = Promise.resolve(true);
    memberCartReady = true;
    memberWishlistReady = true;
    if (state.products.length) {
      loadSavedShoppingData();
    }
    if (
      authInitialized &&
      [
        "account",
        "checkout",
        "orders",
        "order-detail",
        "order-complete",
      ].includes(currentRoute.page)
    ) {
      navigateToRoute("login");
    }
    return true;
  }

  memberCartReady = false;
  memberWishlistReady = false;
  state.cart = [];
  state.wishlist = [];
  setCartMessage("회원 장바구니를 불러오는 중입니다.");
  wishlistMessage.textContent = "회원 찜 목록을 불러오는 중입니다.";
  shoppingDataRetryButton.hidden = true;
  renderCart();
  renderWishlist();

  memberDataLoadPromise = state.products.length
    ? loadAuthenticatedShoppingData(user.id, generation)
    : Promise.resolve(true);
  const loaded = await memberDataLoadPromise;

  if (
    authInitialized &&
    user &&
    (currentRoute.page === "login" || currentRoute.page === "signup")
  ) {
    accountMessage.textContent = loaded
      ? "로그인되었습니다."
      : "로그인되었지만 회원 쇼핑 데이터를 불러오지 못했습니다.";
    navigateToRoute("account");
  } else if (authInitialized) {
    renderRoute();
  }
  return loaded;
}

function markMigrationSourcesReviewed(userId, sources) {
  for (const source of sources) {
    localStorage.setItem(
      migrationReviewKey(source.id, userId),
      source.snapshot,
    );
  }
}

async function importSelectedLocalData() {
  const userId = state.user?.id;
  if (!userId || !memberCartReady || !memberWishlistReady) {
    migrationMessage.textContent =
      "회원 데이터가 준비되지 않아 이전할 수 없습니다. 먼저 다시 불러와 주세요.";
    return;
  }

  const selectedIds = [];
  if (memberMigrationCheckbox.checked) {
    selectedIds.push("member");
  }
  if (guestMigrationCheckbox.checked) {
    selectedIds.push("guest");
  }
  if (!selectedIds.length) {
    migrationMessage.textContent = "가져올 데이터 항목을 선택해 주세요.";
    return;
  }

  const sources = selectedIds.map((sourceId) =>
    readMigrationSource(sourceId, userId),
  );
  migrateDataButton.disabled = true;
  dismissMigrationButton.disabled = true;
  memberMigrationCheckbox.disabled = true;
  guestMigrationCheckbox.disabled = true;
  migrationMessage.textContent = "데이터를 계정에 저장하고 있습니다.";

  try {
    const currentData = await shoppingService.load(userId, state.products);
    const cartByProduct = new Map(
      currentData.cart.map((item) => [item.productId, item]),
    );
    const wishlistIds = new Set(currentData.productIds);

    for (const source of sources) {
      for (const item of source.cart) {
        if (!cartByProduct.has(item.productId)) {
          cartByProduct.set(item.productId, item);
        }
      }
      for (const productId of source.wishlist) {
        wishlistIds.add(productId);
      }
    }

    const newCartItems = [...cartByProduct.values()].filter(
      (item) =>
        !currentData.cart.some(
          (existing) => existing.productId === item.productId,
        ),
    );
    const newWishlistIds = [...wishlistIds].filter(
      (productId) => !currentData.productIds.includes(productId),
    );
    await shoppingService.importItems(userId, {
      cart: newCartItems,
      wishlist: newWishlistIds,
    });

    const refreshedData = await shoppingService.load(userId, state.products);
    if (state.user?.id !== userId) {
      return;
    }
    setMemberShoppingData(refreshedData);
    markMigrationSourcesReviewed(userId, sources);
    updateMigrationPanel(userId);
    accountMessage.textContent =
      "선택한 데이터를 계정에 병합했습니다. 원본 localStorage 데이터는 보존했습니다.";
  } catch (error) {
    console.error("이전 데이터를 계정에 저장하지 못했습니다.", error);
    migrationMessage.textContent =
      "데이터를 가져오지 못했습니다. 연결과 RLS 설정을 확인한 뒤 다시 시도해 주세요. 원본 데이터는 그대로 보존됩니다.";
  } finally {
    dismissMigrationButton.disabled = false;
    memberMigrationCheckbox.disabled = false;
    guestMigrationCheckbox.disabled = false;
    updateMigrationButtonState();
  }
}

memberMigrationCheckbox.addEventListener("change", updateMigrationButtonState);
guestMigrationCheckbox.addEventListener("change", updateMigrationButtonState);
migrateDataButton.addEventListener("click", importSelectedLocalData);

dismissMigrationButton.addEventListener("click", () => {
  const userId = state.user?.id;
  if (!userId) {
    return;
  }
  try {
    markMigrationSourcesReviewed(userId, pendingMigrationSources);
    localDataMigration.hidden = true;
    accountMessage.textContent =
      "이전하지 않았습니다. localStorage에 있던 원본 데이터는 보존되어 있습니다.";
  } catch (error) {
    console.error("이전 선택을 저장하지 못했습니다.", error);
    migrationMessage.textContent =
      "선택을 저장하지 못했습니다. localStorage 설정을 확인해 주세요.";
  }
});

shoppingDataRetryButton.addEventListener("click", async () => {
  const userId = state.user?.id;
  if (!userId) {
    return;
  }
  shoppingDataRetryButton.disabled = true;
  const loaded = await loadAuthenticatedShoppingData(
    userId,
    userChangeGeneration,
  );
  if (loaded && state.user?.id === userId) {
    accountMessage.textContent = "회원 데이터를 다시 불러왔습니다.";
  }
  shoppingDataRetryButton.disabled = false;
});

function authRedirectUrl(route) {
  return new URL(`./#${route}`, window.location.href).href;
}

function getAuthErrorMessage(error, fallback) {
  const unavailableMessage = getAuthUnavailableMessage();
  if (unavailableMessage) {
    return unavailableMessage;
  }

  const message = String(error?.message || "").toLowerCase();
  if (
    error?.code === "invalid_credentials" ||
    message.includes("invalid login credentials")
  ) {
    return "이메일 또는 비밀번호를 확인해 주세요.";
  }
  if (message.includes("email not confirmed")) {
    return "이메일 인증을 완료한 뒤 로그인해 주세요.";
  }
  if (
    message.includes("password should be at least") ||
    error?.code === "weak_password"
  ) {
    return "비밀번호가 보안 기준에 맞지 않습니다. 더 안전한 비밀번호를 입력해 주세요.";
  }
  if (error?.status === 429) {
    return "요청이 잠시 제한되었습니다. 잠시 후 다시 시도해 주세요.";
  }
  return fallback;
}

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  signupMessage.textContent = "";
  const email = signupEmail.value.trim();
  const password = signupPassword.value;

  if (!email || !signupEmail.validity.valid) {
    signupMessage.textContent = "올바른 이메일 주소를 입력해 주세요.";
    signupEmail.focus();
    return;
  }
  if (password.length < 8) {
    signupMessage.textContent = "비밀번호를 8자 이상 입력해 주세요.";
    signupPassword.focus();
    return;
  }
  if (password !== signupPasswordConfirm.value) {
    signupMessage.textContent = "비밀번호 확인이 일치하지 않습니다.";
    signupPasswordConfirm.focus();
    return;
  }

  try {
    const data = await signUp(email, password, authRedirectUrl("account"));
    signupForm.reset();
    if (data.session && data.user) {
      const loaded = await setCurrentUser(data.user);
      accountMessage.textContent = loaded
        ? "회원가입과 로그인이 완료되었습니다."
        : "가입과 로그인은 되었지만 회원 쇼핑 데이터를 불러오지 못했습니다.";
      navigateToRoute("account");
    } else {
      signupMessage.textContent =
        "가입 요청이 완료되었습니다. 이메일 인증을 마친 뒤 로그인해 주세요.";
    }
  } catch (error) {
    console.error("회원가입 요청에 실패했습니다.", error);
    signupMessage.textContent = getAuthErrorMessage(
      error,
      "회원가입을 완료하지 못했습니다. 입력 정보를 확인한 뒤 다시 시도해 주세요.",
    );
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginMessage.textContent = "";
  const email = loginEmail.value.trim();

  if (!email || !loginEmail.validity.valid) {
    loginMessage.textContent = "올바른 이메일 주소를 입력해 주세요.";
    loginEmail.focus();
    return;
  }
  if (!loginPassword.value) {
    loginMessage.textContent = "비밀번호를 입력해 주세요.";
    loginPassword.focus();
    return;
  }

  try {
    const data = await signIn(email, loginPassword.value);
    loginForm.reset();
    const loaded = await setCurrentUser(data.user);
    accountMessage.textContent = loaded
      ? "로그인되었습니다."
      : "로그인되었지만 회원 쇼핑 데이터를 불러오지 못했습니다.";
    navigateToRoute("account");
  } catch (error) {
    console.error("로그인 요청에 실패했습니다.", error);
    loginMessage.textContent = getAuthErrorMessage(
      error,
      "로그인하지 못했습니다. 입력한 정보를 확인해 주세요.",
    );
  }
});

passwordResetButton.addEventListener("click", async () => {
  loginMessage.textContent = "";
  const email = loginEmail.value.trim();
  if (!email || !loginEmail.validity.valid) {
    loginMessage.textContent = "비밀번호 재설정 안내를 받을 이메일을 입력해 주세요.";
    loginEmail.focus();
    return;
  }

  try {
    await sendPasswordReset(email, authRedirectUrl("reset-password"));
    loginMessage.textContent =
      "비밀번호 재설정 안내를 보냈습니다. 이메일을 확인해 주세요.";
  } catch (error) {
    console.error("비밀번호 재설정 이메일 요청에 실패했습니다.", error);
    loginMessage.textContent = getAuthErrorMessage(
      error,
      "비밀번호 재설정 이메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.",
    );
  }
});

accountPasswordResetButton.addEventListener("click", async () => {
  accountMessage.textContent = "";
  const email = state.user?.email;
  if (!email) {
    accountMessage.textContent =
      "로그인한 계정의 이메일을 확인할 수 없습니다. 다시 로그인해 주세요.";
    return;
  }

  accountPasswordResetButton.disabled = true;
  try {
    await sendPasswordReset(email, authRedirectUrl("reset-password"));
    accountMessage.textContent =
      "비밀번호 재설정 안내를 보냈습니다. 이메일을 확인해 주세요.";
  } catch (error) {
    console.error("계정 비밀번호 재설정 이메일 요청에 실패했습니다.", error);
    accountMessage.textContent = getAuthErrorMessage(
      error,
      "비밀번호 재설정 이메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.",
    );
  } finally {
    accountPasswordResetButton.disabled = false;
  }
});

resetPasswordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  resetPasswordMessage.textContent = "";
  const password = resetPasswordInput.value;

  if (password.length < 8) {
    resetPasswordMessage.textContent = "비밀번호를 8자 이상 입력해 주세요.";
    resetPasswordInput.focus();
    return;
  }
  if (password !== resetPasswordConfirm.value) {
    resetPasswordMessage.textContent = "비밀번호 확인이 일치하지 않습니다.";
    resetPasswordConfirm.focus();
    return;
  }

  try {
    const data = await updatePassword(password);
    resetPasswordForm.reset();
    if (data.user) {
      await setCurrentUser(data.user);
      accountMessage.textContent = "비밀번호를 변경했습니다.";
      navigateToRoute("account");
    } else {
      resetPasswordMessage.textContent =
        "비밀번호를 변경했습니다. 새 비밀번호로 로그인해 주세요.";
      navigateToRoute("login");
    }
  } catch (error) {
    console.error("비밀번호 변경에 실패했습니다.", error);
    resetPasswordMessage.textContent = getAuthErrorMessage(
      error,
      "비밀번호를 변경하지 못했습니다. 재설정 이메일 링크를 확인해 주세요.",
    );
  }
});

signoutButton.addEventListener("click", async () => {
  accountMessage.textContent = "";
  try {
    await signOut();
    await setCurrentUser(null);
    loginMessage.textContent = "로그아웃되었습니다.";
    navigateToRoute("login");
  } catch (error) {
    console.error("로그아웃 요청에 실패했습니다.", error);
    accountMessage.textContent = getAuthErrorMessage(
      error,
      "로그아웃하지 못했습니다. 잠시 후 다시 시도해 주세요.",
    );
  }
});

checkoutForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (checkoutSubmitting) {
    return;
  }
  if (!state.user?.id) {
    navigateToRoute("login");
    return;
  }
  if (!memberCartReady) {
    checkoutMessage.textContent =
      "회원 장바구니를 확인할 수 없습니다. 장바구니를 다시 불러와 주세요.";
    return;
  }
  if (!state.cart.length) {
    checkoutMessage.textContent = "주문할 상품이 없습니다.";
    renderCheckoutPage();
    return;
  }
  const pendingOrderBlockMessage = getPendingOrderBlockMessage(
    state.user.id,
    state.cart,
  );
  if (pendingOrderBlockMessage) {
    checkoutMessage.textContent = pendingOrderBlockMessage;
    checkoutExistingOrderLink.hidden = false;
    checkoutSubmit.disabled = true;
    return;
  }
  if (!checkoutForm.reportValidity()) {
    return;
  }

  const userId = state.user.id;
  let lines;
  let summary;
  try {
    lines = toLines(state.cart, state.products);
    summary = summarize(state.cart, state.products);
  } catch (error) {
    console.error("주문 금액을 계산하지 못했습니다.", error);
    checkoutMessage.textContent =
      "주문 상품과 금액을 확인하지 못했습니다. 장바구니를 다시 확인해 주세요.";
    return;
  }

  const formData = new FormData(checkoutForm);
  const paymentMethod = formData.get("payment-method");
  const payload = {
    p_buyer_name: checkoutBuyerName.value,
    p_recipient_name: checkoutRecipientName.value,
    p_recipient_phone: checkoutRecipientPhone.value,
    p_postal_code: checkoutPostalCode.value,
    p_address_line1: checkoutAddressLine1.value,
    p_address_line2: checkoutAddressLine2.value,
    p_delivery_message: checkoutDeliveryMessage.value,
    p_payment_method: paymentMethod,
    p_shipping_fee: summary.shipping,
    p_items: lines.map((line) => ({
      product_id: line.productId,
      product_name: line.name,
      unit_price: line.price,
      quantity: line.qty,
    })),
  };

  checkoutSubmitting = true;
  checkoutSubmit.disabled = true;
  checkoutExistingOrderLink.hidden = true;
  checkoutSubmit.textContent = "주문 처리 중...";
  checkoutMessage.textContent = "주문을 저장하고 가상 결제를 처리하고 있습니다.";
  try {
    let order;
    try {
      order = await orderService.createDemoOrder(payload);
    } catch (error) {
      console.error("가상 주문 저장에 실패했습니다.", error);
      if (state.user?.id === userId) {
        checkoutMessage.textContent =
          "주문을 저장하지 못했습니다. 장바구니와 입력 내용은 유지되어 있습니다. 잠시 후 다시 시도해 주세요.";
      }
      return;
    }

    const guardSaved = savePendingOrderGuard(
      userId,
      order.id,
      payload.p_items.map((item) => ({
        productId: item.product_id,
        quantity: item.quantity,
      })),
    );
    lastOrderCartClearWarning = "";
    let cartCleared = false;
    try {
      await shoppingService.clearCart(userId);
      cartCleared = true;
      if (state.user?.id === userId) {
        state.cart = [];
        memberCartReady = true;
        renderCart();
      }
    } catch (error) {
      console.error("주문 후 장바구니를 비우지 못했습니다.", error);
      lastOrderCartClearWarning = guardSaved
        ? "주문은 저장되었지만 장바구니를 비우지 못했습니다. 주문 내역에서 주문을 확인해 주세요."
        : "주문은 저장되었지만 장바구니와 중복 방지 정보를 저장하지 못했습니다. 중복 주문을 막기 위해 다시 주문하지 말고 주문 내역을 확인해 주세요.";
    }

    if (cartCleared && !clearPendingOrderGuard(userId)) {
      lastOrderCartClearWarning =
        "주문은 저장되고 장바구니도 비웠지만 중복 주문 방지 정보를 정리하지 못했습니다.";
    }

    if (state.user?.id !== userId) {
      return;
    }

    checkoutForm.reset();
    navigateToRoute(`order-complete/${encodeURIComponent(order.id)}`);
  } finally {
    checkoutSubmitting = false;
    checkoutSubmit.textContent = "주문 및 가상 결제하기";
    checkoutSubmit.disabled = false;
    if (currentRoute.page === "checkout" && state.user?.id === userId) {
      const pendingOrderBlockMessage = getPendingOrderBlockMessage(
        userId,
        state.cart,
      );
      if (pendingOrderBlockMessage) {
        checkoutMessage.textContent = pendingOrderBlockMessage;
        checkoutExistingOrderLink.hidden = false;
        checkoutSubmit.disabled = true;
      }
    }
  }
});

async function initializeAuth() {
  updateAuthConfigurationWarnings();
  try {
    const session = await getCurrentSession();
    await setCurrentUser(session?.user ?? null);
  } catch (error) {
    console.error("로그인 상태를 확인하지 못했습니다.", error);
    loginMessage.textContent = "로그인 상태를 확인하지 못했습니다. 새로고침해 주세요.";
  }

  authInitialized = true;
  try {
    subscribeToAuthChanges((user) => {
      setCurrentUser(user).catch((error) => {
        console.error("로그인 상태를 적용하지 못했습니다.", error);
        accountMessage.textContent =
          "로그인 상태를 적용하지 못했습니다. 다시 시도해 주세요.";
      });
    });
  } catch (error) {
    console.error("로그인 상태 변경을 구독하지 못했습니다.", error);
    loginMessage.textContent = "로그인 상태를 확인하지 못했습니다. 새로고침해 주세요.";
  }
  updateAuthNavigation();
  renderRoute();
}

function updateHeaderScrollState() {
  siteHeader.classList.toggle("is-scrolled", window.scrollY > 0);
}

window.addEventListener("scroll", updateHeaderScrollState, { passive: true });
window.addEventListener("hashchange", renderRoute);
updateHeaderScrollState();

function createProductCard(product, includeId = true) {
  const artwork = productArtwork[product.id] ?? {
    icon: "✳",
    background: "#efe8dd",
  };
  const card = document.createElement("li");
  card.className = "product-card";
  if (includeId) {
    card.id = `product-${product.id}`;
  }

  const art = document.createElement("div");
  art.className = "product-art";
  art.style.setProperty("--product-background", artwork.background);

  if (product.image) {
    const image = document.createElement("img");
    image.className = "product-image";
    image.addEventListener(
      "error",
      () => {
        const illustration = document.createElement("span");
        illustration.className = "product-illustration";
        illustration.textContent = artwork.icon ?? "✳";
        illustration.setAttribute("aria-hidden", "true");
        image.replaceWith(illustration);
      },
      { once: true },
    );
    image.src = new URL(product.image, import.meta.url).href;
    image.alt = `${product.name} 상품 사진`;
    art.append(image);
  } else {
    const illustration = document.createElement("span");
    illustration.className = "product-illustration";
    illustration.textContent = artwork.icon;
    illustration.setAttribute("aria-hidden", "true");
    art.append(illustration);
  }

  const favoriteButton = document.createElement("button");
  favoriteButton.className = "favorite-toggle";
  favoriteButton.type = "button";
  const favoriteIcon = document.createElement("span");
  favoriteIcon.setAttribute("aria-hidden", "true");
  favoriteButton.append(favoriteIcon);

  const renderFavoriteButton = () => {
    const isFavorite = state.wishlist.includes(product.id);
    favoriteButton.classList.toggle("is-favorite", isFavorite);
    favoriteButton.setAttribute("aria-pressed", String(isFavorite));
    favoriteButton.setAttribute(
      "aria-label",
      isFavorite ? `${product.name} 찜 취소` : `${product.name} 찜하기`,
    );
    favoriteIcon.textContent = isFavorite ? "♥" : "♡";
  };
  renderFavoriteButton();
  favoriteButton.addEventListener("click", async () => {
    await updateWishlist(product.id);
  });
  art.append(favoriteButton);

  const info = document.createElement("div");
  info.className = "product-info";

  const id = document.createElement("p");
  id.className = "product-id";
  id.textContent = product.id;

  const name = document.createElement("h3");
  name.className = "product-name";
  name.textContent = product.name;

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = `${product.price.toLocaleString("ko-KR")}원`;

  const addButton = document.createElement("button");
  addButton.className = "product-add-button";
  addButton.type = "button";
  addButton.textContent = `${product.name} 담기`;
  addButton.addEventListener("click", async () => {
    if (await update(() => addItem(state.cart, product.id, 1))) {
      addButton.textContent = "담았습니다";
      addButton.classList.add("is-added");
      window.setTimeout(() => {
        addButton.textContent = `${product.name} 담기`;
        addButton.classList.remove("is-added");
      }, 1200);
    }
  });

  info.append(id, name, price, addButton);
  card.append(art, info);
  return card;
}

function createCartRow(item) {
  const product = state.productsById.get(item.productId);
  const row = document.createElement("li");
  row.className = "cart-item";

  const artwork = document.createElement("div");
  artwork.className = "cart-item-art";
  if (product.image) {
    const image = document.createElement("img");
    image.className = "cart-item-image";
    image.src = new URL(product.image, import.meta.url).href;
    image.alt = `${product.name} 상품 사진`;
    artwork.append(image);
  } else {
    const placeholder = document.createElement("span");
    placeholder.className = "cart-item-placeholder";
    placeholder.textContent = "이미지 없음";
    placeholder.setAttribute("aria-hidden", "true");
    artwork.append(placeholder);
  }

  const details = document.createElement("div");
  details.className = "cart-item-details";
  const name = document.createElement("h3");
  name.textContent = product.name;
  const price = document.createElement("p");
  price.textContent = `${product.price.toLocaleString("ko-KR")}원`;
  details.append(name, price);

  const quantityControls = document.createElement("div");
  quantityControls.className = "cart-quantity-controls";
  const decreaseButton = document.createElement("button");
  decreaseButton.className = "quantity-step";
  decreaseButton.type = "button";
  decreaseButton.textContent = "−";
  decreaseButton.setAttribute("aria-label", `${product.name} 수량 줄이기`);
  decreaseButton.disabled = item.quantity <= 1;
  decreaseButton.addEventListener("click", async () => {
    await update(() =>
      setQuantity(state.cart, item.productId, item.quantity - 1),
    );
  });

  const quantity = document.createElement("span");
  quantity.className = "cart-quantity";
  quantity.textContent = String(item.quantity);
  quantity.setAttribute("aria-label", `${product.name} 수량 ${item.quantity}개`);

  const increaseButton = document.createElement("button");
  increaseButton.className = "quantity-step";
  increaseButton.type = "button";
  increaseButton.textContent = "+";
  increaseButton.setAttribute("aria-label", `${product.name} 수량 늘리기`);
  increaseButton.disabled = item.quantity >= 99;
  increaseButton.addEventListener("click", async () => {
    await update(() =>
      setQuantity(state.cart, item.productId, item.quantity + 1),
    );
  });
  quantityControls.append(decreaseButton, quantity, increaseButton);

  const removeButton = document.createElement("button");
  removeButton.className = "cart-item-remove";
  removeButton.type = "button";
  removeButton.textContent = "삭제";
  removeButton.setAttribute("aria-label", `${product.name} 삭제`);
  removeButton.addEventListener("click", async () => {
    await update(() => removeItem(state.cart, item.productId));
  });

  row.append(artwork, details, quantityControls, removeButton);
  return row;
}

function renderCartList(listElement) {
  if (!state.cart.length) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "cart-empty";
    emptyMessage.textContent = "장바구니가 비어 있습니다.";
    listElement.replaceChildren(emptyMessage);
    return;
  }

  listElement.replaceChildren(...state.cart.map(createCartRow));
}

function renderCart() {
  const itemCount = state.cart.reduce((total, item) => total + item.quantity, 0);
  cartCount.textContent = String(itemCount);
  cartToggle.setAttribute("aria-label", `장바구니, ${itemCount}개 상품`);

  const summary = summarize(state.cart, [...state.productsById.values()]);
  const summaryText =
    `소계 ${summary.subtotal.toLocaleString("ko-KR")}원 · 배송비 ${summary.shipping.toLocaleString("ko-KR")}원 · 합계 ${summary.payable.toLocaleString("ko-KR")}원`;
  summaryElement.textContent = summaryText;
  cartPageSummary.textContent = summaryText;
  renderCartList(cartList);
  renderCartList(cartPageList);
  renderAccountShoppingCounts();
}

function renderWishlist() {
  const products = state.wishlist
    .map((productId) => state.productsById.get(productId))
    .filter(Boolean);
  wishlistCount.textContent = String(products.length);
  wishlistToggle.setAttribute("aria-label", `찜 목록, ${products.length}개 상품`);
  wishlistEmpty.hidden = products.length > 0;
  wishlistShopLink.hidden = products.length > 0;
  wishlistProducts.hidden = products.length === 0;
  wishlistProducts.replaceChildren(
    ...products.map((product) => createProductCard(product, false)),
  );
  renderAccountShoppingCounts();
}

function formatWon(amount) {
  return `${amount.toLocaleString("ko-KR")}원`;
}

function formatOrderDate(value) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function readPendingOrderGuard(userId) {
  if (pendingSavedOrderGuard?.userId === userId) {
    return pendingSavedOrderGuard;
  }

  const guard = loadStoredPendingOrderGuard(
    createUserScopedStorage(localStorage, userId),
  );
  return guard ? { ...guard, userId } : null;
}

function savePendingOrderGuard(userId, orderId, items) {
  pendingSavedOrderGuard = { userId, orderId, items };
  try {
    saveStoredPendingOrderGuard(
      createUserScopedStorage(localStorage, userId),
      orderId,
      items,
    );
    return true;
  } catch (error) {
    console.error("주문 중복 방지 정보를 저장하지 못했습니다.", error);
    return false;
  }
}

function clearPendingOrderGuard(userId) {
  try {
    removeStoredPendingOrderGuard(
      createUserScopedStorage(localStorage, userId),
    );
    if (pendingSavedOrderGuard?.userId === userId) {
      pendingSavedOrderGuard = null;
    }
    return true;
  } catch (error) {
    console.error("주문 중복 방지 정보를 정리하지 못했습니다.", error);
    return false;
  }
}

function getPendingOrderBlockMessage(userId, cart) {
  let guard;
  try {
    guard = readPendingOrderGuard(userId);
  } catch (error) {
    console.error("주문 중복 방지 정보를 확인하지 못했습니다.", error);
    return "이전 주문 확인이 필요합니다. 중복 주문을 막기 위해 주문 내역을 먼저 확인해 주세요.";
  }

  if (!guard) {
    return "";
  }

  if (matchesPendingOrderCart(guard, cart)) {
    return "이 장바구니는 이미 접수된 주문과 같습니다. 중복 주문을 막기 위해 주문 내역을 확인해 주세요.";
  }

  return clearPendingOrderGuard(userId)
    ? ""
    : "중복 주문 확인 정보를 갱신하지 못했습니다. 주문 내역을 확인한 뒤 다시 시도해 주세요.";
}

function createCheckoutItem(line) {
  const product = state.productsById.get(line.productId);
  if (!product) {
    throw new Error(`상품을 찾을 수 없습니다: ${line.productId}`);
  }

  const item = document.createElement("li");
  item.className = "checkout-item";
  if (product.image) {
    const image = document.createElement("img");
    image.className = "checkout-item-image";
    image.src = new URL(product.image, import.meta.url).href;
    image.alt = `${product.name} 상품 사진`;
    item.append(image);
  } else {
    const placeholder = document.createElement("span");
    placeholder.className = "checkout-item-image-placeholder";
    placeholder.textContent = "이미지 없음";
    placeholder.setAttribute("aria-hidden", "true");
    item.append(placeholder);
  }

  const details = document.createElement("div");
  details.className = "checkout-item-details";
  const name = document.createElement("h3");
  name.textContent = line.name;
  const price = document.createElement("p");
  price.textContent = `${formatWon(line.price)} · ${line.qty}개`;
  details.append(name, price);
  item.append(details);
  return item;
}

function renderCheckoutPage() {
  checkoutForm.hidden = true;
  checkoutEmpty.hidden = true;
  checkoutExistingOrderLink.hidden = true;
  checkoutAccountEmail.textContent = state.user?.email
    ? `계정 이메일: ${state.user.email}`
    : "";
  checkoutSubmit.disabled = checkoutSubmitting;

  if (!state.user) {
    checkoutMessage.textContent = "주문하려면 로그인해 주세요.";
    return;
  }
  if (!memberCartReady) {
    checkoutMessage.textContent = "회원 장바구니를 불러오는 중입니다.";
    return;
  }
  const pendingOrderBlockMessage = getPendingOrderBlockMessage(
    state.user.id,
    state.cart,
  );
  if (!state.cart.length) {
    checkoutMessage.textContent = "";
    checkoutEmpty.hidden = false;
    return;
  }

  try {
    const lines = toLines(state.cart, state.products);
    const summary = summarize(state.cart, state.products);
    checkoutItems.replaceChildren(...lines.map(createCheckoutItem));
    checkoutSubtotal.textContent = formatWon(summary.subtotal);
    checkoutShipping.textContent = formatWon(summary.shipping);
    checkoutTotal.textContent = formatWon(summary.payable);
    checkoutForm.hidden = false;
    if (pendingOrderBlockMessage) {
      checkoutMessage.textContent = pendingOrderBlockMessage;
      checkoutExistingOrderLink.hidden = false;
      checkoutSubmit.disabled = true;
      return;
    }
    checkoutMessage.textContent = "";
  } catch (error) {
    console.error("주문서 상품을 표시하지 못했습니다.", error);
    checkoutMessage.textContent =
      "상품 정보를 확인하지 못했습니다. 장바구니를 다시 확인해 주세요.";
  }
}

function createOrderCard(order) {
  const card = document.createElement("li");
  card.className = "order-card";

  const details = document.createElement("div");
  details.className = "order-card-main";
  const number = document.createElement("p");
  number.className = "order-card-number";
  number.textContent = `주문 번호 ${order.orderNumber}`;
  const date = document.createElement("p");
  date.className = "order-card-date";
  date.textContent = formatOrderDate(order.createdAt);
  const products = document.createElement("p");
  products.className = "order-card-products";
  products.textContent = order.items
    .map((item) => `${item.productName} ${item.quantity}개`)
    .join(" · ");
  const total = document.createElement("p");
  total.className = "order-card-total";
  total.textContent = `총 ${formatWon(order.totalAmount)}`;
  details.append(number, date, products, total);

  const action = document.createElement("div");
  action.className = "order-card-action";
  const status = document.createElement("span");
  status.className = "order-status-badge";
  status.textContent = ORDER_STATUS_LABELS[order.status];
  const link = document.createElement("a");
  link.className = "button-link";
  link.href = `#order-detail/${encodeURIComponent(order.id)}`;
  link.textContent = "상세 · 배송 조회";
  action.append(status, link);
  card.append(details, action);
  return card;
}

function renderOrderList(orders) {
  ordersList.replaceChildren(...orders.map(createOrderCard));
  ordersEmpty.hidden = orders.length > 0;
}

async function loadOrdersPage(generation) {
  const userId = state.user?.id;
  if (!userId) {
    return;
  }

  ordersList.replaceChildren();
  ordersEmpty.hidden = true;
  ordersMessage.textContent = "주문 내역을 불러오는 중입니다.";
  try {
    const orders = await orderService.loadOrders(userId);
    if (
      generation !== orderViewGeneration ||
      state.user?.id !== userId ||
      currentRoute.page !== "orders"
    ) {
      return;
    }
    ordersMessage.textContent = "";
    renderOrderList(orders);
  } catch (error) {
    console.error("주문 내역을 불러오지 못했습니다.", error);
    if (
      generation !== orderViewGeneration ||
      state.user?.id !== userId ||
      currentRoute.page !== "orders"
    ) {
      return;
    }
    ordersEmpty.hidden = true;
    ordersMessage.textContent =
      "주문 내역을 불러오지 못했습니다. 연결과 RLS 설정을 확인해 주세요.";
  }
}

function createOrderItemRow(item) {
  const row = document.createElement("li");
  row.className = "order-detail-item";
  const details = document.createElement("div");
  details.className = "order-item-details";
  const name = document.createElement("h3");
  name.textContent = item.productName;
  const unit = document.createElement("p");
  unit.textContent = `${formatWon(item.unitPrice)} · ${item.quantity}개`;
  details.append(name, unit);
  const amount = document.createElement("strong");
  amount.textContent = formatWon(item.lineAmount);
  row.append(details, amount);
  return row;
}

function renderOrderDetail(order) {
  orderDetailNumber.textContent = order.orderNumber;
  orderDetailDate.textContent = formatOrderDate(order.createdAt);
  orderDetailStatus.textContent = ORDER_STATUS_LABELS[order.status];
  orderDetailItems.replaceChildren(...order.items.map(createOrderItemRow));
  orderDetailSubtotal.textContent = formatWon(order.subtotal);
  orderDetailShipping.textContent = formatWon(order.shippingFee);
  orderDetailTotal.textContent = formatWon(order.totalAmount);

  const currentStep = ORDER_STATUS_STEPS.indexOf(order.status);
  orderProgress.replaceChildren(
    ...ORDER_STATUS_STEPS.map((status, index) => {
      const step = document.createElement("li");
      step.textContent = ORDER_STATUS_LABELS[status];
      if (index < currentStep) {
        step.classList.add("is-complete");
      } else if (index === currentStep) {
        step.classList.add("is-current");
        step.setAttribute("aria-current", "step");
      }
      return step;
    }),
  );
  orderDetailContent.hidden = false;
}

function renderOrderComplete(order) {
  orderCompleteNumber.textContent = order.orderNumber;
  orderCompleteDate.textContent = formatOrderDate(order.createdAt);
  orderCompletePayment.textContent =
    ORDER_PAYMENT_LABELS[order.paymentMethod] ??
    order.paymentMethod ??
    "결제 수단 정보 없음";
  orderCompleteStatus.textContent = ORDER_STATUS_LABELS[order.status];
  orderCompleteItems.replaceChildren(...order.items.map(createOrderItemRow));
  orderCompleteSubtotal.textContent = formatWon(order.subtotal);
  orderCompleteShipping.textContent = formatWon(order.shippingFee);
  orderCompleteTotal.textContent = formatWon(order.totalAmount);
  orderCompleteMessage.textContent = lastOrderCartClearWarning;
  orderCompleteContent.hidden = false;
}

async function loadOrderPage(orderId, generation) {
  const userId = state.user?.id;
  if (!userId) {
    return;
  }

  orderDetailContent.hidden = true;
  orderDetailMessage.textContent = "주문 정보를 불러오는 중입니다.";
  try {
    const order = await orderService.getOrder(userId, orderId);
    if (
      generation !== orderViewGeneration ||
      state.user?.id !== userId ||
      currentRoute.page !== "order-detail"
    ) {
      return;
    }
    if (!order) {
      orderDetailMessage.textContent =
        "주문을 찾을 수 없거나 조회 권한이 없습니다.";
      return;
    }
    orderDetailMessage.textContent = "";
    renderOrderDetail(order);
  } catch (error) {
    console.error("주문 상세를 불러오지 못했습니다.", error);
    if (generation === orderViewGeneration && state.user?.id === userId) {
      orderDetailMessage.textContent =
        "주문 정보를 불러오지 못했습니다. 연결과 RLS 설정을 확인해 주세요.";
    }
  }
}

async function loadOrderCompletePage(orderId, generation) {
  const userId = state.user?.id;
  if (!userId) {
    return;
  }

  orderCompleteContent.hidden = true;
  orderCompleteNumber.textContent = "";
  orderCompleteItems.replaceChildren();
  if (!orderId) {
    orderCompleteMessage.textContent =
      "주문 정보가 없습니다. 주문 내역에서 저장된 주문을 확인해 주세요.";
    return;
  }

  orderCompleteMessage.textContent = "주문 정보를 불러오는 중입니다.";
  try {
    const order = await orderService.getOrder(userId, orderId);
    if (
      generation !== orderViewGeneration ||
      state.user?.id !== userId ||
      currentRoute.page !== "order-complete"
    ) {
      return;
    }
    if (!order) {
      orderCompleteMessage.textContent =
        "저장된 주문을 확인할 수 없습니다. 주문 내역에서 다시 확인해 주세요.";
      return;
    }
    renderOrderComplete(order);
  } catch (error) {
    console.error("완료된 주문 정보를 불러오지 못했습니다.", error);
    if (generation === orderViewGeneration && state.user?.id === userId) {
      orderCompleteMessage.textContent =
        "주문 정보를 불러오지 못했습니다. 주문 내역에서 확인해 주세요.";
    }
  }
}

function updateWishlist(productId) {
  const operation = wishlistMutationQueue.then(async () => {
    const userId = state.user?.id ?? null;
    if (userId && !memberWishlistReady) {
      wishlistMessage.textContent =
        "회원 찜 목록을 불러오는 중이거나 연결에 문제가 있습니다.";
      return false;
    }

    const wasFavorite = state.wishlist.includes(productId);
    const nextWishlist = toggleWishlistItem(state.wishlist, productId);
    try {
      if (userId) {
        if (wasFavorite) {
          await shoppingService.removeWishlistItem(userId, productId);
        } else {
          await shoppingService.saveWishlistItems(userId, [productId]);
        }
        if (state.user?.id !== userId) {
          return false;
        }
      } else {
        saveWishlist(activeStorage, nextWishlist);
      }

      state.wishlist = nextWishlist;
      const product = state.productsById.get(productId);
      wishlistMessage.textContent = wasFavorite
        ? `${product.name}을(를) 찜 목록에서 뺐습니다.`
        : `${product.name}을(를) 찜 목록에 담았습니다.`;
      renderWishlist();
      updateSearchResults();
      return true;
    } catch (error) {
      console.error("찜 목록 변경 내용을 저장하지 못했습니다.", error);
      if (userId && state.user?.id === userId) {
        await loadAuthenticatedShoppingData(userId, userChangeGeneration);
      }
      wishlistMessage.textContent =
        "찜 목록을 저장하지 못했습니다. 연결과 RLS 설정을 확인한 뒤 다시 시도해 주세요.";
      message.textContent = wishlistMessage.textContent;
      return false;
    }
  });
  wishlistMutationQueue = operation.catch(() => false);
  return operation;
}

function setCartMessage(text) {
  cartMessage.textContent = text;
  cartPageMessage.textContent = text;
  message.textContent = text;
}

function update(change) {
  const operation = cartMutationQueue.then(async () => {
    const userId = state.user?.id ?? null;
    if (userId && !memberCartReady) {
      setCartMessage("회원 장바구니를 불러오는 중이거나 연결에 문제가 있습니다.");
      return false;
    }

    const previousCart = state.cart;
    let nextCart;
    try {
      nextCart = change();
    } catch (error) {
      if (error instanceof RangeError) {
        setCartMessage(
          `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`,
        );
      } else {
        console.error("장바구니를 업데이트하지 못했습니다.", error);
        setCartMessage("장바구니를 업데이트하지 못했습니다.");
      }
      return false;
    }

    const nextById = new Map(
      nextCart.map((item) => [item.productId, item]),
    );
    const changedItems = nextCart.filter((item) => {
      const oldItem = previousCart.find(
        (previous) => previous.productId === item.productId,
      );
      return !oldItem || oldItem.quantity !== item.quantity;
    });
    const removedItems = previousCart.filter(
      (item) => !nextById.has(item.productId),
    );

    try {
      if (userId) {
        for (const item of removedItems) {
          await shoppingService.removeCartItem(userId, item.productId);
        }
        await shoppingService.saveCartItems(userId, changedItems);
        if (state.user?.id !== userId) {
          return false;
        }
      } else {
        saveCart(activeStorage, nextCart);
      }
    } catch (error) {
      console.error("장바구니 변경 내용을 저장하지 못했습니다.", error);
      if (userId && state.user?.id === userId) {
        await loadAuthenticatedShoppingData(userId, userChangeGeneration);
      }
      setCartMessage(
        "장바구니를 저장하지 못했습니다. 연결과 RLS 설정을 확인한 뒤 다시 시도해 주세요.",
      );
      return false;
    }

    state.cart = nextCart;
    setCartMessage("");
    renderCart();
    return true;
  });
  cartMutationQueue = operation.catch(() => false);
  return operation;
}

function renderProducts(products) {
  productsList.replaceChildren(
    ...products.map((product) => createProductCard(product)),
  );
  count.textContent = `상품 ${products.length}개`;
}

function createCollectionCard(collection, products, type) {
  const card = document.createElement("li");
  card.className = `collection-card ${type}-card`;

  const artwork = document.createElement("div");
  artwork.className =
    type === "lifestyle"
      ? `collection-art lifestyle-art lifestyle-art-${collection.slug}`
      : "collection-art category-art";
  const imagePath =
    type === "lifestyle" ? collection.imagePath : products[0]?.image;
  const placeholderText =
    type === "lifestyle" ? "사진 준비 중" : "이미지 준비 중";
  const showPlaceholder = () => {
    const placeholder = document.createElement("span");
    placeholder.className = "collection-placeholder";
    placeholder.textContent = placeholderText;
    placeholder.setAttribute("aria-hidden", "true");
    artwork.replaceChildren(placeholder);
  };

  if (imagePath) {
    const image = document.createElement("img");
    image.alt =
      type === "lifestyle" ? collection.imageAlt : `${products[0].name} 상품 사진`;
    image.addEventListener("error", showPlaceholder, { once: true });
    artwork.append(image);
    image.src = new URL(imagePath, import.meta.url).href;
  } else {
    showPlaceholder();
  }

  const content = document.createElement("div");
  content.className = "collection-content";

  const title = document.createElement("h3");
  title.textContent = collection.title;

  const description = document.createElement("p");
  description.className = "collection-description";
  description.textContent = collection.description;
  content.append(title, description);

  if (products.length) {
    const productList = document.createElement("ul");
    productList.className = "collection-products";
    const previewProducts = products.slice(0, 3);
    for (const product of previewProducts) {
      const item = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = product.name;
      item.append(name);
      productList.append(item);
    }
    if (products.length > previewProducts.length) {
      const item = document.createElement("li");
      const remaining = document.createElement("span");
      remaining.textContent = `+${products.length - previewProducts.length}개`;
      item.append(remaining);
      productList.append(item);
    }
    content.append(productList);
  } else {
    const status = document.createElement("p");
    status.className = "collection-status";
    status.textContent = "상품 준비 중";
    content.append(status);
  }

  if (collection.pendingNote) {
    const pendingNote = document.createElement("p");
    pendingNote.className = "collection-status collection-note";
    pendingNote.textContent = collection.pendingNote;
    content.append(pendingNote);
  }

  const viewButton = document.createElement("a");
  viewButton.className = "collection-button";
  viewButton.href =
    type === "category"
      ? `#category/${collection.slug}`
      : `#lifestyle/${collection.slug}`;
  viewButton.textContent = "상품 보기";
  content.append(viewButton);

  card.append(artwork, content);
  return card;
}

function renderCollections(products) {
  const categoryCards = document.querySelector("#category-cards");
  const lifestyleCards = document.querySelector("#lifestyle-cards");

  categoryCards.replaceChildren(
    ...categoryCollections.map((collection) =>
      createCollectionCard(
        collection,
        filterProductsByCategory(products, collection.slug),
        "category",
      ),
    ),
  );
  lifestyleCards.replaceChildren(
    ...lifestyleCollections.map((collection) =>
      createCollectionCard(
        collection,
        filterProductsByLifestyle(products, collection.slug),
        "lifestyle",
      ),
    ),
  );
}

async function showProducts() {
  try {
    const response = await fetch(new URL("./products.json", import.meta.url));
    if (!response.ok) {
      message.textContent = `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
      return;
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      message.textContent = "상품 데이터 형식이 올바르지 않습니다.";
      return;
    }

    const originalProducts = products.filter(
      (product) =>
        product !== null &&
        Number.isInteger(product.price) &&
        product.price >= 0,
    );
    state.products = originalProducts;
    state.productsById = new Map(
      originalProducts.map((product) => [product.id, product]),
    );
    if (state.user) {
      const loaded = await loadAuthenticatedShoppingData(
        state.user.id,
        userChangeGeneration,
      );
      if (
        authInitialized &&
        (currentRoute.page === "login" || currentRoute.page === "signup")
      ) {
        accountMessage.textContent = loaded
          ? "로그인되었습니다."
          : "로그인되었지만 회원 쇼핑 데이터를 불러오지 못했습니다.";
        navigateToRoute("account");
      }
    } else {
      loadSavedShoppingData();
    }
    renderCollections(originalProducts);
    renderRoute();
  } catch (error) {
    console.error("상품을 불러오지 못했습니다.", error);
    message.textContent = "상품 데이터를 불러오지 못했습니다.";
  }
}

function getRouteFromHash() {
  const [requestedPage, requestedSlug] = location.hash.slice(1).split("/");
  const pages = [
    "home",
    "shop",
    "category",
    "lifestyle",
    "new",
    "best",
    "gift",
    "about",
    "cart",
    "wishlist",
    "checkout",
    "orders",
    "order-detail",
    "order-complete",
    "signup",
    "login",
    "reset-password",
    "account",
  ];
  const page = pages.includes(requestedPage) ? requestedPage : "home";

  if (page === "category") {
    const category = categoryCollections.find(
      (collection) => collection.slug === requestedSlug,
    );
    return {
      page,
      slug: requestedSlug === "all" || category ? requestedSlug : "all",
    };
  }

  if (page === "lifestyle") {
    const lifestyle = lifestyleCollections.find(
      (collection) => collection.slug === requestedSlug,
    );
    return {
      page,
      slug: requestedSlug === "all" || lifestyle ? requestedSlug : "all",
    };
  }

  if (page === "order-detail" || page === "order-complete") {
    return { page, slug: requestedSlug ?? "" };
  }

  return { page, slug: "all" };
}

function getRouteProducts() {
  if (currentRoute.page === "category" && currentRoute.slug !== "all") {
    const category = categoryCollections.find(
      (collection) => collection.slug === currentRoute.slug,
    );
    return category
      ? filterProductsByCategory(state.products, category.slug)
      : state.products;
  }

  if (currentRoute.page === "lifestyle" && currentRoute.slug !== "all") {
    const lifestyle = lifestyleCollections.find(
      (collection) => collection.slug === currentRoute.slug,
    );
    return lifestyle
      ? filterProductsByLifestyle(state.products, lifestyle.slug)
      : state.products;
  }

  return state.products;
}

function updateSearchResults() {
  const routeProducts = getRouteProducts();
  const matchingProducts = filterProducts(routeProducts, searchInput.value);
  renderProducts(matchingProducts);

  if (matchingProducts.length) {
    message.textContent = "";
  } else if (
    !routeProducts.length &&
    ((currentRoute.page === "category" && currentRoute.slug !== "all") ||
      (currentRoute.page === "lifestyle" && currentRoute.slug !== "all"))
  ) {
    message.textContent = "상품 준비 중입니다.";
  } else if (searchInput.value.trim()) {
    message.textContent = "조건에 맞는 상품이 없습니다.";
  } else {
    message.textContent = "등록된 상품이 없습니다.";
  }
}

function updateRouteNotice() {
  const notices = {
    new: "등록일 정보가 없어 기존 상품 순서를 유지합니다.",
    best: "판매량 정보가 없어 판매 순위 대신 EDITOR'S PICK으로 표시합니다.",
    gift: "선물 분류 정보가 없어 기존 상품을 표시합니다.",
  };
  const notice = notices[currentRoute.page] || "";
  routeNotice.textContent = notice;
  routeNotice.hidden = !notice;
}

function updateCategoryNavigation() {
  const selectedCategory = categoryCollections.find(
    (collection) => collection.slug === currentRoute.slug,
  );
  categoryPageTitle.textContent =
    currentRoute.page === "category" &&
    currentRoute.slug !== "all" &&
    selectedCategory
      ? selectedCategory.title
      : "전체 상품";

  for (const link of categorySidebar.querySelectorAll("a")) {
    const isCurrent =
      currentRoute.page === "category" &&
      link.dataset.category === currentRoute.slug;
    if (isCurrent) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function updateMenuNavigation() {
  for (const link of mainNav.querySelectorAll("a")) {
    const page = link.getAttribute("href").slice(1).split("/")[0];
    if (page === currentRoute.page) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function renderRoute() {
  currentRoute = getRouteFromHash();
  const protectedRoutes = [
    "account",
    "checkout",
    "orders",
    "order-detail",
    "order-complete",
  ];
  if (
    authInitialized &&
    protectedRoutes.includes(currentRoute.page) &&
    !state.user
  ) {
    navigateToRoute("login");
    return;
  }

  const requestGeneration = ++orderViewGeneration;
  for (const [page, view] of pageViews) {
    view.hidden = page !== currentRoute.page;
  }

  const catalogSlot = catalogSlots[currentRoute.page];
  if (catalogSlot) {
    catalogSlot.append(catalogArea);
  }

  if (currentRoute.page === "lifestyle") {
    lifestylePageSlot.append(lifestyleSection);
  } else {
    homeLifestyleSlot.append(lifestyleSection);
  }

  updateCategoryNavigation();
  updateMenuNavigation();
  updateRouteNotice();
  updateSearchResults();
  renderCart();
  renderWishlist();
  if (currentRoute.page === "checkout") {
    renderCheckoutPage();
  } else if (currentRoute.page === "orders") {
    void loadOrdersPage(requestGeneration);
  } else if (currentRoute.page === "order-detail") {
    void loadOrderPage(currentRoute.slug, requestGeneration);
  } else if (currentRoute.page === "order-complete") {
    void loadOrderCompletePage(currentRoute.slug, requestGeneration);
  }
  closeMobileMenu();
  window.scrollTo(0, 0);
  updateHeaderScrollState();
  if (focusSearchAfterRoute && currentRoute.page === "shop") {
    searchInput.focus();
    focusSearchAfterRoute = false;
  }
}

function renderHeroImage() {
  const showPlaceholder = () => {
    const placeholder = document.createElement("span");
    placeholder.className = "hero-image-placeholder";
    placeholder.textContent = "메인 사진 준비 중";
    heroImage.classList.add("is-unavailable");
    heroImage.setAttribute("aria-label", "메인 배너 사진 준비 중");
    heroImage.replaceChildren(placeholder);
  };

  if (!heroImagePath) {
    showPlaceholder();
    return;
  }

  const image = document.createElement("img");
  image.alt = "따뜻한 실내의 라이프스타일 사진";
  image.addEventListener("error", showPlaceholder, { once: true });
  heroImage.replaceChildren(image);
  image.src = new URL(heroImagePath, import.meta.url).href;
  heroImage.setAttribute("aria-label", image.alt);
}

searchInput.addEventListener("input", updateSearchResults);
resetButton.addEventListener("click", () => {
  searchInput.value = "";
  updateSearchResults();
});

async function startApp() {
  renderHeroImage();
  renderCart();
  updateAuthNavigation();
  await initializeAuth();
  await showProducts();
}

startApp();
