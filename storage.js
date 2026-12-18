import { isValidQuantity } from "./cart.js";

export const STORAGE_KEY = "baram-cart";
export const WISHLIST_STORAGE_KEY = "baram-wishlist";

export function createUserScopedStorage(storage, userId) {
  if (typeof userId !== "string" || !userId.trim()) {
    return storage;
  }

  const suffix = `:user:${encodeURIComponent(userId)}`;
  return {
    getItem(key) {
      return storage.getItem(`${key}${suffix}`);
    },
    setItem(key, value) {
      storage.setItem(`${key}${suffix}`, value);
    },
  };
}

export function saveCart(storage, cart) {
  storage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

export function loadCart(storage, products) {
  let savedCart;

  try {
    savedCart = JSON.parse(storage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return {
      cart: [],
      warning: "저장된 장바구니를 읽지 못해 비웠습니다.",
    };
  }

  if (!Array.isArray(savedCart)) {
    return {
      cart: [],
      warning: "저장된 장바구니 형식이 달라 비웠습니다.",
    };
  }

  const cart = savedCart.filter(
    (item) =>
      item !== null &&
      products.some((product) => product.id === item.productId) &&
      isValidQuantity(item.quantity),
  );

  return {
    cart,
    warning:
      cart.length === savedCart.length
        ? null
        : "일부 항목이 올바르지 않아 제외했습니다.",
  };
}

export function saveWishlist(storage, productIds) {
  storage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(productIds));
}

export function loadWishlist(storage, products) {
  let savedWishlist;

  try {
    savedWishlist = JSON.parse(storage.getItem(WISHLIST_STORAGE_KEY) || "[]");
  } catch {
    return {
      productIds: [],
      warning: "저장된 찜 목록을 읽지 못해 비웠습니다.",
    };
  }

  if (!Array.isArray(savedWishlist)) {
    return {
      productIds: [],
      warning: "저장된 찜 목록 형식이 달라 비웠습니다.",
    };
  }

  const knownProductIds = new Set(products.map((product) => product.id));
  const productIds = [
    ...new Set(
      savedWishlist.filter(
        (productId) =>
          typeof productId === "string" && knownProductIds.has(productId),
      ),
    ),
  ];

  return {
    productIds,
    warning:
      productIds.length === savedWishlist.length
        ? null
        : "일부 찜 항목이 올바르지 않아 제외했습니다.",
  };
}

export function toggleWishlistItem(productIds, productId) {
  return productIds.includes(productId)
    ? productIds.filter((savedProductId) => savedProductId !== productId)
    : [...productIds, productId];
}
