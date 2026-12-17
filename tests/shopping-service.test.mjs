import test from "node:test";
import assert from "node:assert/strict";
import { createShoppingService } from "../shopping-service.js";

const products = [
  { id: "P01", name: "머그컵", price: 12000 },
  { id: "P02", name: "에코백", price: 18000 },
];

function mockClient(responses = {}) {
  const calls = [];
  return {
    calls,
    from(table) {
      const call = { table, operations: [] };
      calls.push(call);
      const query = {
        select(columns) {
          call.operations.push(["select", columns]);
          return query;
        },
        eq(column, value) {
          call.operations.push(["eq", column, value]);
          return query;
        },
        upsert(rows, options) {
          call.operations.push(["upsert", rows, options]);
          return Promise.resolve(responses[table] || { error: null });
        },
        delete() {
          call.operations.push(["delete"]);
          return query;
        },
        then(resolve, reject) {
          return Promise.resolve(
            responses[table] || { data: [], error: null },
          ).then(resolve, reject);
        },
      };
      return query;
    },
  };
}

test("회원별 장바구니와 찜을 user_id 조건으로 읽고 상품 ID만 반영", async () => {
  const client = mockClient({
    cart_items: {
      data: [{ product_id: "P01", quantity: 2 }],
      error: null,
    },
    wishlist_items: {
      data: [{ product_id: "P02" }],
      error: null,
    },
  });
  const result = await createShoppingService(client).load("user-a", products);

  assert.deepEqual(result, {
    cart: [{ productId: "P01", quantity: 2 }],
    cartWarning: null,
    productIds: ["P02"],
    wishlistWarning: null,
  });
  assert.deepEqual(
    client.calls.map((call) => call.operations.at(-1)),
    [
      ["eq", "user_id", "user-a"],
      ["eq", "user_id", "user-a"],
    ],
  );
});

test("회원 장바구니 저장은 user_id와 상품·수량을 함께 upsert", async () => {
  const client = mockClient();
  const service = createShoppingService(client);
  await service.saveCartItems("user-a", [
    { productId: "P01", quantity: 2 },
  ]);

  const [call] = client.calls;
  const upsert = call.operations.find(([name]) => name === "upsert");
  assert.equal(call.table, "cart_items");
  assert.equal(upsert[1][0].user_id, "user-a");
  assert.equal(upsert[1][0].product_id, "P01");
  assert.equal(upsert[1][0].quantity, 2);
  assert.equal(upsert[2].onConflict, "user_id,product_id");
});

test("회원 찜 저장은 user_id와 product_id를 함께 upsert", async () => {
  const client = mockClient();
  await createShoppingService(client).saveWishlistItems("user-a", ["P02"]);

  const [call] = client.calls;
  const upsert = call.operations.find(([name]) => name === "upsert");
  assert.equal(call.table, "wishlist_items");
  assert.deepEqual(upsert[1], [{ user_id: "user-a", product_id: "P02" }]);
  assert.equal(upsert[2].onConflict, "user_id,product_id");
});

test("찜 삭제도 현재 회원과 상품 ID로 제한", async () => {
  const client = mockClient();
  await createShoppingService(client).removeWishlistItem("user-a", "P02");

  assert.equal(client.calls[0].table, "wishlist_items");
  assert.deepEqual(
    client.calls[0].operations.filter(([name]) => name === "eq"),
    [
      ["eq", "user_id", "user-a"],
      ["eq", "product_id", "P02"],
    ],
  );
});

test("주문 완료 후 장바구니 비우기는 현재 회원의 행만 삭제", async () => {
  const client = mockClient();
  await createShoppingService(client).clearCart("user-a");

  assert.equal(client.calls[0].table, "cart_items");
  assert.deepEqual(client.calls[0].operations, [
    ["delete"],
    ["eq", "user_id", "user-a"],
    ["select", "product_id"],
  ]);
  assert.deepEqual(client.calls[1].operations, [
    ["select", "product_id"],
    ["eq", "user_id", "user-a"],
  ]);
});

test("장바구니 삭제 후 회원 행이 남으면 초기화 성공으로 처리하지 않음", async () => {
  const client = mockClient({
    cart_items: {
      data: [{ product_id: "P01" }],
      error: null,
    },
  });

  await assert.rejects(
    createShoppingService(client).clearCart("user-a"),
    /모두 삭제되지 않았습니다/,
  );
});

test("Supabase 오류는 빈 결과로 바꾸지 않고 호출자에게 전달", async () => {
  const dbError = new Error("permission denied");
  const client = mockClient({
    cart_items: { data: null, error: dbError },
    wishlist_items: { data: [], error: null },
  });

  await assert.rejects(
    createShoppingService(client).load("user-a", products),
    (error) => error === dbError,
  );
});

test("회원 장바구니 저장 오류를 성공으로 처리하지 않음", async () => {
  const dbError = new Error("row-level security violation");
  const client = mockClient({
    cart_items: { data: null, error: dbError },
  });

  await assert.rejects(
    createShoppingService(client).saveCartItems("user-a", [
      { productId: "P01", quantity: 1 },
    ]),
    (error) => error === dbError,
  );
});

test("유효하지 않은 DB 수량은 화면에 반영하지 않고 경고", async () => {
  const client = mockClient({
    cart_items: {
      data: [
        { product_id: "P01", quantity: 2 },
        { product_id: "P02", quantity: 100 },
      ],
      error: null,
    },
    wishlist_items: { data: [], error: null },
  });

  const result = await createShoppingService(client).load("user-a", products);
  assert.deepEqual(result.cart, [{ productId: "P01", quantity: 2 }]);
  assert.equal(
    result.cartWarning,
    "확인할 수 없는 장바구니 항목을 화면에서 제외했습니다.",
  );
});
