import test from "node:test";
import assert from "node:assert/strict";
import { createOrderService } from "../order-service.js";

const payload = {
  p_buyer_name: "테스트 주문자",
  p_recipient_name: "테스트 받는 사람",
  p_recipient_phone: "010-0000-0000",
  p_postal_code: "00000",
  p_address_line1: "테스트 주소",
  p_address_line2: "",
  p_delivery_message: "",
  p_payment_method: "virtual_card",
  p_shipping_fee: 3000,
  p_items: [
    {
      product_id: "P01",
      product_name: "머그컵",
      unit_price: 12000,
      quantity: 2,
    },
  ],
};

function createMockClient({ rpcResponse, tableResponses = {} } = {}) {
  const calls = [];
  return {
    calls,
    rpc(name, args) {
      calls.push({ type: "rpc", name, args });
      return Promise.resolve(
        rpcResponse ?? {
          data: [
            {
              created_order_id: "order-1",
              created_order_number: "BS-20261217-1234567890ABCDEF",
            },
          ],
          error: null,
        },
      );
    },
    from(table) {
      const call = { type: "from", table, operations: [] };
      calls.push(call);
      const response = tableResponses[table] ?? { data: [], error: null };
      const query = {
        select(columns) {
          call.operations.push(["select", columns]);
          return query;
        },
        eq(column, value) {
          call.operations.push(["eq", column, value]);
          return query;
        },
        order(column, options) {
          call.operations.push(["order", column, options]);
          return query;
        },
        maybeSingle() {
          call.operations.push(["maybeSingle"]);
          return Promise.resolve(response);
        },
        then(resolve, reject) {
          return Promise.resolve(response).then(resolve, reject);
        },
      };
      return query;
    },
  };
}

const orderRow = {
  id: "order-1",
  order_number: "BS-20261217-1234567890ABCDEF",
  order_status: "received",
  payment_method: "virtual_card",
  payment_status: "simulated_paid",
  subtotal: "24000",
  shipping_fee: "3000",
  total_amount: "27000",
  created_at: "2026-12-17T08:00:00.000Z",
  order_items: [
    {
      id: "item-1",
      product_id: "P01",
      product_name: "머그컵",
      unit_price: 12000,
      quantity: 2,
      line_amount: "24000",
    },
  ],
};

test("가상 주문은 지정한 RPC 인자만 전달하고 주문 번호를 반환", async () => {
  const client = createMockClient();
  const result = await createOrderService(client).createDemoOrder(payload);

  assert.deepEqual(result, {
    id: "order-1",
    orderNumber: "BS-20261217-1234567890ABCDEF",
  });
  assert.deepEqual(client.calls[0], {
    type: "rpc",
    name: "create_demo_order",
    args: {
      ...payload,
      p_buyer_name: "테스트 주문자",
    },
  });
  assert.equal(client.calls.length, 1);
  assert.equal("user_id" in client.calls[0].args, false);
});

test("수량이 1~99 범위를 벗어나면 RPC를 호출하지 않음", async () => {
  const client = createMockClient();
  const invalidPayload = {
    ...payload,
    p_items: [{ ...payload.p_items[0], quantity: 100 }],
  };

  await assert.rejects(
    createOrderService(client).createDemoOrder(invalidPayload),
    TypeError,
  );
  assert.equal(client.calls.length, 0);
});

test("RPC 오류는 주문 성공으로 처리하지 않고 호출자에게 전달", async () => {
  const dbError = new Error("RPC permission denied");
  const client = createMockClient({
    rpcResponse: { data: null, error: dbError },
  });

  await assert.rejects(
    createOrderService(client).createDemoOrder(payload),
    (error) => error === dbError,
  );
});

test("주문 ID가 없는 RPC 응답은 성공으로 처리하지 않음", async () => {
  const client = createMockClient({
    rpcResponse: {
      data: {
        created_order_id: "",
        created_order_number: "BS-20261217-1234567890ABCDEF",
      },
      error: null,
    },
  });

  await assert.rejects(
    createOrderService(client).createDemoOrder(payload),
    TypeError,
  );
});

test("주문 목록은 현재 회원 조건으로 조회하고 금액과 상품 스냅샷을 정규화", async () => {
  const client = createMockClient({
    tableResponses: { orders: { data: [orderRow], error: null } },
  });
  const orders = await createOrderService(client).loadOrders("user-1");

  assert.equal(orders[0].id, "order-1");
  assert.equal(orders[0].totalAmount, 27000);
  assert.deepEqual(orders[0].items[0], {
    id: "item-1",
    productId: "P01",
    productName: "머그컵",
    unitPrice: 12000,
    quantity: 2,
    lineAmount: 24000,
  });
  assert.deepEqual(
    client.calls[0].operations.filter(([name]) => name === "eq"),
    [["eq", "user_id", "user-1"]],
  );
});

test("주문 상세 조회는 회원 ID와 주문 ID를 함께 제한", async () => {
  const client = createMockClient({
    tableResponses: { orders: { data: orderRow, error: null } },
  });
  const order = await createOrderService(client).getOrder("user-1", "order-1");

  assert.equal(order.orderNumber, orderRow.order_number);
  assert.equal(order.createdAt, orderRow.created_at);
  assert.equal(order.paymentMethod, "virtual_card");
  assert.equal(order.status, "received");
  assert.equal(order.subtotal, 24000);
  assert.equal(order.shippingFee, 3000);
  assert.equal(order.totalAmount, 27000);
  assert.equal(order.items[0].productName, "머그컵");
  assert.equal(order.items[0].quantity, 2);
  assert.equal(order.items[0].lineAmount, 24000);
  assert.deepEqual(
    client.calls[0].operations.filter(([name]) => name === "eq"),
    [
      ["eq", "user_id", "user-1"],
      ["eq", "id", "order-1"],
    ],
  );
});

test("다른 회원 주문 또는 없는 주문은 상세 조회 결과가 없음", async () => {
  const client = createMockClient({
    tableResponses: { orders: { data: null, error: null } },
  });

  assert.equal(
    await createOrderService(client).getOrder("user-2", "order-1"),
    null,
  );
});
