import test from "node:test";
import assert from "node:assert/strict";
import {
  createUserScopedStorage,
  loadPendingOrderGuard,
  loadCart,
  loadWishlist,
  matchesPendingOrderCart,
  PENDING_ORDER_KEY,
  removePendingOrderGuard,
  saveCart,
  savePendingOrderGuard,
  saveWishlist,
  STORAGE_KEY,
  toggleWishlistItem,
  WISHLIST_STORAGE_KEY,
} from "../storage.js";

const products = [
  { id: "P01", name: "머그컵", price: 12000 },
  { id: "P02", name: "에코백", price: 18000 },
  { id: "P03", name: "노트", price: 5000 },
];

function fakeStorage() {
  const values = new Map();
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    removeItem(key) {
      values.delete(key);
    },
  };
}

test("저장한 장바구니를 그대로 복원", () => {
  const storage = fakeStorage();
  saveCart(storage, [{ productId: "P01", quantity: 2 }]);

  assert.deepEqual(loadCart(storage, products), {
    cart: [{ productId: "P01", quantity: 2 }],
    warning: null,
  });
});

test("저장값이 없으면 빈 장바구니", () => {
  assert.deepEqual(loadCart(fakeStorage(), products), {
    cart: [],
    warning: null,
  });
});

test("깨진 JSON은 빈 장바구니로 복구", () => {
  const storage = fakeStorage();
  storage.setItem(STORAGE_KEY, '[{"productId":');

  assert.deepEqual(loadCart(storage, products).cart, []);
});

test("배열이 아니면 빈 장바구니로 복구", () => {
  const storage = fakeStorage();
  storage.setItem(STORAGE_KEY, '{"total":1}');

  assert.deepEqual(loadCart(storage, products).cart, []);
});

test("없는 상품 ID와 잘못된 수량만 빼고 복원", () => {
  const storage = fakeStorage();
  saveCart(storage, [
    { productId: "P01", quantity: 2 },
    { productId: "P99", quantity: 1 },
    { productId: "P02", quantity: -5 },
  ]);

  assert.deepEqual(loadCart(storage, products), {
    cart: [{ productId: "P01", quantity: 2 }],
    warning: "일부 항목이 올바르지 않아 제외했습니다.",
  });
});

test("찜 목록은 상품 ID만 저장하고 복원", () => {
  const storage = fakeStorage();
  saveWishlist(storage, ["P01", "P03"]);

  assert.equal(storage.getItem(WISHLIST_STORAGE_KEY), '["P01","P03"]');
  assert.deepEqual(loadWishlist(storage, products), {
    productIds: ["P01", "P03"],
    warning: null,
  });
});

test("없는 상품과 중복 ID는 찜 목록에서 제외", () => {
  const storage = fakeStorage();
  storage.setItem(WISHLIST_STORAGE_KEY, '["P01","P99","P01",2]');

  assert.deepEqual(loadWishlist(storage, products), {
    productIds: ["P01"],
    warning: "일부 찜 항목이 올바르지 않아 제외했습니다.",
  });
});

test("찜 추가와 취소는 기존 ID 목록을 변경하지 않음", () => {
  const original = ["P01"];

  assert.deepEqual(toggleWishlistItem(original, "P02"), ["P01", "P02"]);
  assert.deepEqual(toggleWishlistItem(original, "P01"), []);
  assert.deepEqual(original, ["P01"]);
});

test("잘못된 찜 목록 JSON은 비우고 경고", () => {
  const storage = fakeStorage();
  storage.setItem(WISHLIST_STORAGE_KEY, '["P01"');

  assert.deepEqual(loadWishlist(storage, products), {
    productIds: [],
    warning: "저장된 찜 목록을 읽지 못해 비웠습니다.",
  });
});

test("비회원과 회원별 장바구니·찜 목록을 분리하고 기존 데이터를 보존", () => {
  const storage = fakeStorage();
  saveCart(storage, [{ productId: "P01", quantity: 2 }]);
  saveWishlist(storage, ["P01"]);

  const memberStorage = createUserScopedStorage(storage, "member-1");
  assert.deepEqual(loadCart(memberStorage, products).cart, []);
  assert.deepEqual(loadWishlist(memberStorage, products).productIds, []);

  saveCart(memberStorage, [{ productId: "P02", quantity: 1 }]);
  saveWishlist(memberStorage, ["P03"]);

  assert.deepEqual(loadCart(storage, products).cart, [
    { productId: "P01", quantity: 2 },
  ]);
  assert.deepEqual(loadWishlist(storage, products).productIds, ["P01"]);
  assert.deepEqual(
    loadCart(createUserScopedStorage(storage, "member-1"), products).cart,
    [{ productId: "P02", quantity: 1 }],
  );
  assert.deepEqual(
    loadWishlist(createUserScopedStorage(storage, "member-1"), products)
      .productIds,
    ["P03"],
  );
  assert.deepEqual(
    loadCart(createUserScopedStorage(storage, "member-2"), products).cart,
    [],
  );
});

test("저장된 주문의 장바구니를 회원별로 확인해 재주문을 막고 제거", () => {
  const storage = fakeStorage();
  const memberStorage = createUserScopedStorage(storage, "member-1");
  const savedCart = [
    { productId: "P01", quantity: 2 },
    { productId: "P02", quantity: 1 },
  ];

  savePendingOrderGuard(memberStorage, "order-1", savedCart);

  const guard = loadPendingOrderGuard(memberStorage);
  assert.deepEqual(guard, { orderId: "order-1", items: savedCart });
  assert.equal(matchesPendingOrderCart(guard, savedCart), true);
  assert.equal(
    matchesPendingOrderCart(guard, [
      ...savedCart,
      { productId: "P03", quantity: 1 },
    ]),
    false,
  );
  assert.equal(storage.getItem(PENDING_ORDER_KEY), null);

  removePendingOrderGuard(memberStorage);
  assert.equal(loadPendingOrderGuard(memberStorage), null);
});
