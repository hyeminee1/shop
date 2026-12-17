import { isValidQuantity } from "./cart.js";
import { supabaseClient } from "./supabase-client.js";

function assertUserId(userId) {
  if (typeof userId !== "string" || !userId) {
    throw new TypeError("회원 ID가 없어 쇼핑 데이터를 저장할 수 없습니다.");
  }
}

function assertResponse(response) {
  if (response.error) {
    throw response.error;
  }
}

function normalizeCartRows(rows, knownProductIds) {
  if (!Array.isArray(rows)) {
    throw new TypeError("장바구니 응답 형식이 올바르지 않습니다.");
  }

  const cart = [];
  const productIds = new Set();
  let warning = null;
  for (const row of rows) {
    if (
      !row ||
      typeof row.product_id !== "string" ||
      !knownProductIds.has(row.product_id) ||
      !isValidQuantity(row.quantity)
    ) {
      warning = "확인할 수 없는 장바구니 항목을 화면에서 제외했습니다.";
      continue;
    }
    if (productIds.has(row.product_id)) {
      throw new Error(
        "장바구니에 같은 상품이 여러 번 저장되어 있습니다. (user_id, product_id) 중복을 확인해 주세요.",
      );
    }
    productIds.add(row.product_id);
    cart.push({ productId: row.product_id, quantity: row.quantity });
  }

  return { cart, warning };
}

function normalizeWishlistRows(rows, knownProductIds) {
  if (!Array.isArray(rows)) {
    throw new TypeError("찜 목록 응답 형식이 올바르지 않습니다.");
  }

  const productIds = [];
  const seen = new Set();
  let warning = null;
  for (const row of rows) {
    if (
      !row ||
      typeof row.product_id !== "string" ||
      !knownProductIds.has(row.product_id)
    ) {
      warning = "확인할 수 없는 찜 항목을 화면에서 제외했습니다.";
      continue;
    }
    if (seen.has(row.product_id)) {
      throw new Error(
        "찜 목록에 같은 상품이 여러 번 저장되어 있습니다. (user_id, product_id) 중복을 확인해 주세요.",
      );
    }
    seen.add(row.product_id);
    productIds.push(row.product_id);
  }

  return { productIds, warning };
}

export function createShoppingService(client) {
  function getClient() {
    if (!client) {
      throw new Error("Supabase에 연결할 수 없습니다. 설정을 확인해 주세요.");
    }
    return client;
  }

  async function load(userId, products) {
    assertUserId(userId);
    const activeClient = getClient();
    const knownProductIds = new Set(products.map((product) => product.id));
    const [cartResponse, wishlistResponse] = await Promise.all([
      activeClient
        .from("cart_items")
        .select("product_id, quantity")
        .eq("user_id", userId),
      activeClient
        .from("wishlist_items")
        .select("product_id")
        .eq("user_id", userId),
    ]);
    assertResponse(cartResponse);
    assertResponse(wishlistResponse);

    const cart = normalizeCartRows(cartResponse.data, knownProductIds);
    const wishlist = normalizeWishlistRows(
      wishlistResponse.data,
      knownProductIds,
    );
    return {
      cart: cart.cart,
      cartWarning: cart.warning,
      productIds: wishlist.productIds,
      wishlistWarning: wishlist.warning,
    };
  }

  async function saveCartItems(userId, cart) {
    assertUserId(userId);
    if (!cart.length) {
      return;
    }
    for (const item of cart) {
      if (
        typeof item.productId !== "string" ||
        !isValidQuantity(item.quantity)
      ) {
        throw new TypeError("장바구니 항목 형식이 올바르지 않습니다.");
      }
    }

    const rows = cart.map((item) => ({
      user_id: userId,
      product_id: item.productId,
      quantity: item.quantity,
      updated_at: new Date().toISOString(),
    }));
    const response = await getClient()
      .from("cart_items")
      .upsert(rows, { onConflict: "user_id,product_id" });
    assertResponse(response);
  }

  async function removeCartItem(userId, productId) {
    assertUserId(userId);
    const response = await getClient()
      .from("cart_items")
      .delete()
      .eq("user_id", userId)
      .eq("product_id", productId);
    assertResponse(response);
  }

  async function clearCart(userId) {
    assertUserId(userId);
    const activeClient = getClient();
    const response = await activeClient
      .from("cart_items")
      .delete()
      .eq("user_id", userId)
      .select("product_id");
    assertResponse(response);
    if (!Array.isArray(response.data)) {
      throw new TypeError("장바구니 삭제 결과를 확인할 수 없습니다.");
    }

    const remaining = await activeClient
      .from("cart_items")
      .select("product_id")
      .eq("user_id", userId);
    assertResponse(remaining);
    if (!Array.isArray(remaining.data)) {
      throw new TypeError("장바구니 상태를 확인할 수 없습니다.");
    }
    if (remaining.data.length) {
      throw new Error("장바구니 항목이 모두 삭제되지 않았습니다.");
    }
  }

  async function saveWishlistItems(userId, productIds) {
    assertUserId(userId);
    if (!productIds.length) {
      return;
    }
    if (productIds.some((productId) => typeof productId !== "string")) {
      throw new TypeError("찜 목록 항목 형식이 올바르지 않습니다.");
    }

    const rows = productIds.map((productId) => ({
      user_id: userId,
      product_id: productId,
    }));
    const response = await getClient()
      .from("wishlist_items")
      .upsert(rows, { onConflict: "user_id,product_id" });
    assertResponse(response);
  }

  async function removeWishlistItem(userId, productId) {
    assertUserId(userId);
    const response = await getClient()
      .from("wishlist_items")
      .delete()
      .eq("user_id", userId)
      .eq("product_id", productId);
    assertResponse(response);
  }

  async function importItems(userId, { cart, wishlist }) {
    await Promise.all([
      saveCartItems(userId, cart),
      saveWishlistItems(userId, wishlist),
    ]);
  }

  return {
    importItems,
    load,
    clearCart,
    removeCartItem,
    removeWishlistItem,
    saveCartItems,
    saveWishlistItems,
  };
}

export const shoppingService = createShoppingService(supabaseClient);
