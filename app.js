import { filterProducts } from "./search.js";
import { addItem, removeItem, setQuantity, summarize } from "./cart.js";
import { loadCart, saveCart } from "./storage.js";

const productsList = document.querySelector("#products");
const message = document.querySelector("#message");
const count = document.querySelector("#count");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const cartList = document.querySelector("#cart");
const summaryElement = document.querySelector("#summary");
const state = { cart: [], productsById: new Map() };

const productArtwork = {
  P01: { background: "#e9e3d7" },
  P02: { background: "#e4eadf" },
  P03: { background: "#eee5dc" },
};

function createProductCard(product) {
  const artwork = productArtwork[product.id] ?? {
    icon: "✳",
    background: "#e9eee4",
  };
  const card = document.createElement("li");
  card.className = "product-card";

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
      message.textContent = `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`;
    } else {
      console.error("장바구니를 업데이트하지 못했습니다.", error);
      message.textContent = "장바구니를 업데이트하지 못했습니다.";
    }
    return;
  }

  try {
    saveCart(localStorage, state.cart);
  } catch (error) {
    console.error("장바구니를 저장하지 못했습니다.", error);
    message.textContent = "장바구니를 저장하지 못했습니다.";
    renderCart();
    return;
  }

  message.textContent = "";
  renderCart();
}

function renderProducts(products) {
  productsList.replaceChildren(...products.map(createProductCard));
  count.textContent = `상품 ${products.length}개`;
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
    state.productsById = new Map(
      originalProducts.map((product) => [product.id, product]),
    );
    const { cart, warning } = loadCart(localStorage, originalProducts);
    state.cart = cart;
    renderCart();

    const updateSearchResults = () => {
      const matchingProducts = filterProducts(originalProducts, searchInput.value);
      renderProducts(matchingProducts);
      if (matchingProducts.length) {
        message.textContent = "";
      } else if (searchInput.value.trim()) {
        message.textContent =
          "검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요.";
      } else {
        message.textContent = "등록된 상품이 없습니다.";
      }
    };

    searchInput.addEventListener("input", updateSearchResults);
    resetButton.addEventListener("click", () => {
      searchInput.value = "";
      message.textContent = "";
      renderProducts(originalProducts);
    });
    updateSearchResults();
    if (warning) {
      message.textContent = warning;
    }
  } catch (error) {
    console.error("상품을 불러오지 못했습니다.", error);
    message.textContent = "상품 데이터를 불러오지 못했습니다.";
  }
}

renderCart();
showProducts();
