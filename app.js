const productGrid = document.querySelector("#product-grid");
const productStatus = document.querySelector("#product-status");

const productArtwork = {
  P01: { image: "./images/mug_photo.jpg", background: "#e9e3d7" },
  P02: { image: "./images/pouch_photo.jpg", background: "#e4eadf" },
  P03: { image: "./images/note_photo.jpg", background: "#eee5dc" },
};

function createProductCard(product) {
  const artwork = productArtwork[product.id] ?? {
    icon: "✳",
    background: "#e9eee4",
  };
  const card = document.createElement("article");
  card.className = "product-card";

  const art = document.createElement("div");
  art.className = "product-art";
  art.style.setProperty("--product-background", artwork.background);

  if (artwork.image) {
    const image = document.createElement("img");
    image.className = "product-image";
    image.src = artwork.image;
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

  info.append(id, name, price);
  card.append(art, info);
  return card;
}

async function showProducts() {
  try {
    const response = await fetch(new URL("./products.json", import.meta.url));
    if (!response.ok) {
      throw new Error(`상품 목록을 불러오지 못했습니다. (${response.status})`);
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      throw new Error("상품 목록 형식이 올바르지 않습니다.");
    }

    productGrid.replaceChildren(...products.map(createProductCard));
    productStatus.textContent = products.length
      ? ""
      : "현재 준비된 상품이 없습니다.";
  } catch (error) {
    console.error("상품을 불러오지 못했습니다.", error);
    productStatus.textContent =
      "상품을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
  }
}

showProducts();
