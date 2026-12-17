import { filterProducts, filterProductsByIds } from "./search.js";
import { addItem, removeItem, setQuantity, summarize } from "./cart.js";
import { loadCart, saveCart } from "./storage.js";

const productsList = document.querySelector("#products");
const message = document.querySelector("#message");
const count = document.querySelector("#count");
const routeNotice = document.querySelector("#route-notice");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const cartList = document.querySelector("#cart");
const summaryElement = document.querySelector("#summary");
const cartMessage = document.querySelector("#cart-message");
const cartCount = document.querySelector("#cart-count");
const cartToggle = document.querySelector("#cart-toggle");
const cartDialog = document.querySelector("#cart-dialog");
const cartClose = document.querySelector("#cart-close");
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");
const searchToggle = document.querySelector("#search-toggle");
const siteHeader = document.querySelector(".site-header");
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
const state = { cart: [], products: [], productsById: new Map() };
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
    productIds: ["P01"],
  },
  {
    slug: "bag",
    title: "에코백 및 가방",
    description: "가볍게 함께하기 좋은 가방을 둘러보세요.",
    productIds: ["P02"],
  },
  {
    slug: "stationery",
    title: "노트 및 문구",
    description: "기록하는 시간을 위한 노트와 문구입니다.",
    productIds: ["P03"],
  },
  {
    slug: "desk",
    title: "데스크 소품",
    description: "책상 위에 둘 소품을 준비하고 있습니다.",
    productIds: [],
  },
  {
    slug: "living",
    title: "생활소품",
    description: "일상에 필요한 생활소품을 준비하고 있습니다.",
    productIds: [],
  },
];

const lifestyleCollections = [
  {
    slug: "single",
    title: "1인 가구",
    description: "작은 공간에서도 편리하게 사용하는 생활소품",
    productIds: ["P01", "P03"],
    imagePath: "images/lifestyle-single.png",
    imageAlt: "작은 원룸의 정돈된 책상과 생활소품",
    pendingNote: "데스크 소품은 상품 준비 중입니다.",
  },
  {
    slug: "student",
    title: "대학생",
    description: "공부와 캠퍼스 생활에 필요한 실용적인 아이템",
    productIds: ["P03", "P02"],
    imagePath: "images/lifestyle-student.png",
    imageAlt: "캠퍼스 생활에 어울리는 노트와 에코백",
  },
  {
    slug: "office",
    title: "직장인",
    description: "업무 공간과 출퇴근 일상을 위한 아이템",
    productIds: ["P01", "P02"],
    imagePath: "images/lifestyle-office.png",
    imageAlt: "노트북, 머그컵, 문구가 놓인 업무 공간",
    pendingNote: "데스크 소품은 상품 준비 중입니다.",
  },
  {
    slug: "home-cafe",
    title: "홈카페",
    description: "집에서도 특별한 시간을 즐기기 위한 아이템",
    productIds: ["P01"],
    imagePath: "images/lifestyle-homecafe.jpg",
    imageAlt: "햇살이 들어오는 테이블과 커피잔",
    pendingNote: "컵받침과 트레이는 상품 준비 중입니다.",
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

cartClose.addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) {
    cartDialog.close();
  }
});

function updateHeaderScrollState() {
  siteHeader.classList.toggle("is-scrolled", window.scrollY > 0);
}

window.addEventListener("scroll", updateHeaderScrollState, { passive: true });
window.addEventListener("hashchange", renderRoute);
updateHeaderScrollState();

function createProductCard(product) {
  const artwork = productArtwork[product.id] ?? {
    icon: "✳",
    background: "#efe8dd",
  };
  const card = document.createElement("li");
  card.className = "product-card";
  card.id = `product-${product.id}`;

  const art = document.createElement("div");
  art.className = "product-art";
  art.style.setProperty("--product-background", artwork.background);

  if (product.image) {
    const image = document.createElement("img");
    image.className = "product-image";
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
  addButton.addEventListener("click", () => {
    update(() => addItem(state.cart, product.id, 1));
  });

  info.append(id, name, price, addButton);
  card.append(art, info);
  return card;
}

function renderCart() {
  const itemCount = state.cart.reduce((total, item) => total + item.quantity, 0);
  cartCount.textContent = String(itemCount);
  cartToggle.setAttribute("aria-label", `장바구니, ${itemCount}개 상품`);

  const summary = summarize(state.cart, [...state.productsById.values()]);
  summaryElement.textContent =
    `소계 ${summary.subtotal.toLocaleString("ko-KR")}원 · 배송비 ${summary.shipping.toLocaleString("ko-KR")}원 · 합계 ${summary.payable.toLocaleString("ko-KR")}원`;

  if (!state.cart.length) {
    const emptyMessage = document.createElement("li");
    emptyMessage.textContent = "장바구니가 비어 있습니다.";
    cartList.replaceChildren(emptyMessage);
    return;
  }

  const rows = state.cart.map((item) => {
    const product = state.productsById.get(item.productId);
    const row = document.createElement("li");

    const details = document.createElement("span");
    details.textContent = `${product.name} ${product.price.toLocaleString("ko-KR")}원`;

    const quantityId = `cart-quantity-${item.productId}`;
    const quantityLabel = document.createElement("label");
    quantityLabel.htmlFor = quantityId;
    quantityLabel.textContent = `${product.name} 수량`;

    const quantityInput = document.createElement("input");
    quantityInput.id = quantityId;
    quantityInput.type = "number";
    quantityInput.min = "1";
    quantityInput.max = "99";
    quantityInput.step = "1";
    quantityInput.value = String(item.quantity);
    quantityInput.addEventListener("change", () => {
      update(() =>
        setQuantity(state.cart, item.productId, Number(quantityInput.value)),
      );
    });

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = `${product.name} 삭제`;
    removeButton.addEventListener("click", () => {
      update(() => removeItem(state.cart, item.productId));
    });

    row.append(details, quantityLabel, quantityInput, removeButton);
    return row;
  });

  cartList.replaceChildren(...rows);
}

function update(change) {
  try {
    state.cart = change();
  } catch (error) {
    if (error instanceof RangeError) {
      cartMessage.textContent = `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`;
    } else {
      console.error("장바구니를 업데이트하지 못했습니다.", error);
      cartMessage.textContent = "장바구니를 업데이트하지 못했습니다.";
    }
    return;
  }

  try {
    saveCart(localStorage, state.cart);
  } catch (error) {
    console.error("장바구니를 저장하지 못했습니다.", error);
    cartMessage.textContent = "장바구니를 저장하지 못했습니다.";
    renderCart();
    return;
  }

  cartMessage.textContent = "";
  renderCart();
}

function renderProducts(products) {
  productsList.replaceChildren(...products.map(createProductCard));
  count.textContent = `상품 ${products.length}개`;
}

function createCollectionCard(collection, productsById, type) {
  const products = collection.productIds
    .map((productId) => productsById.get(productId))
    .filter(Boolean);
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
    for (const product of products) {
      const item = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = product.name;
      item.append(name);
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
  const productsById = new Map(products.map((product) => [product.id, product]));
  const categoryCards = document.querySelector("#category-cards");
  const lifestyleCards = document.querySelector("#lifestyle-cards");

  categoryCards.replaceChildren(
    ...categoryCollections.map((collection) =>
      createCollectionCard(collection, productsById, "category"),
    ),
  );
  lifestyleCards.replaceChildren(
    ...lifestyleCollections.map((collection) =>
      createCollectionCard(collection, productsById, "lifestyle"),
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
    const { cart, warning } = loadCart(localStorage, originalProducts);
    state.cart = cart;
    renderCart();
    renderCollections(originalProducts);
    renderRoute();
    if (warning) {
      message.textContent = warning;
    }
  } catch (error) {
    console.error("상품을 불러오지 못했습니다.", error);
    message.textContent = "상품 데이터를 불러오지 못했습니다.";
  }
}

function getRouteFromHash() {
  const [requestedPage, requestedSlug] = location.hash.slice(1).split("/");
  const pages = ["home", "shop", "category", "lifestyle", "new", "best", "gift", "about"];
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

  return { page, slug: "all" };
}

function getRouteProducts() {
  if (currentRoute.page === "category" && currentRoute.slug !== "all") {
    const category = categoryCollections.find(
      (collection) => collection.slug === currentRoute.slug,
    );
    return category
      ? filterProductsByIds(state.products, category.productIds)
      : state.products;
  }

  if (currentRoute.page === "lifestyle" && currentRoute.slug !== "all") {
    const lifestyle = lifestyleCollections.find(
      (collection) => collection.slug === currentRoute.slug,
    );
    return lifestyle
      ? filterProductsByIds(state.products, lifestyle.productIds)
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

renderHeroImage();
renderRoute();
renderCart();
showProducts();
