import { isValidQuantity } from "./cart.js";
import { supabaseClient } from "./supabase-client.js";

const ORDER_STATUSES = new Set([
  "received",
  "preparing",
  "shipping",
  "delivered",
]);
const PAYMENT_METHODS = new Set([
  "virtual_card",
  "virtual_transfer",
  "virtual_mobile",
]);
const ORDER_SELECT =
  "id, order_number, order_status, payment_method, payment_status, subtotal, shipping_fee, total_amount, created_at, order_items(id, product_id, product_name, unit_price, quantity, line_amount)";

function assertUserId(userId) {
  if (typeof userId !== "string" || !userId) {
    throw new TypeError("로그인이 필요합니다.");
  }
}

function getClient(client) {
  if (!client) {
    throw new Error("Supabase에 연결할 수 없습니다. 설정을 확인해 주세요.");
  }
  return client;
}

function assertResponse(response) {
  if (response.error) {
    throw response.error;
  }
}

function assertText(value, field, maxLength) {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.trim().length > maxLength
  ) {
    throw new TypeError(`${field} 입력값이 올바르지 않습니다.`);
  }
}

function assertDemoOrderPayload(payload) {
  if (!payload || typeof payload !== "object") {
    throw new TypeError("주문 정보가 올바르지 않습니다.");
  }
  assertText(payload.p_buyer_name, "주문자 이름", 100);
  assertText(payload.p_recipient_name, "받는 사람", 100);
  assertText(payload.p_recipient_phone, "연락처", 32);
  assertText(payload.p_postal_code, "우편번호", 20);
  assertText(payload.p_address_line1, "주소", 300);
  if (
    typeof (payload.p_address_line2 ?? "") !== "string" ||
    (payload.p_address_line2 ?? "").length > 300 ||
    typeof (payload.p_delivery_message ?? "") !== "string" ||
    (payload.p_delivery_message ?? "").length > 500
  ) {
    throw new TypeError("배송 정보가 올바르지 않습니다.");
  }
  if (
    !PAYMENT_METHODS.has(payload.p_payment_method) ||
    !Number.isInteger(payload.p_shipping_fee) ||
    payload.p_shipping_fee < 0
  ) {
    throw new TypeError("가상 결제 정보가 올바르지 않습니다.");
  }
  if (!Array.isArray(payload.p_items) || payload.p_items.length === 0) {
    throw new TypeError("주문 상품이 없습니다.");
  }

  for (const item of payload.p_items) {
    if (
      !item ||
      typeof item.product_id !== "string" ||
      !item.product_id.trim() ||
      item.product_id.length > 100 ||
      typeof item.product_name !== "string" ||
      !item.product_name.trim() ||
      item.product_name.length > 200 ||
      !Number.isInteger(item.unit_price) ||
      item.unit_price < 0 ||
      !isValidQuantity(item.quantity)
    ) {
      throw new TypeError("주문 상품 정보가 올바르지 않습니다.");
    }
  }
}

function toNonNegativeInteger(value, field) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isSafeInteger(number) || number < 0) {
    throw new TypeError(`주문 응답의 ${field} 값이 올바르지 않습니다.`);
  }
  return number;
}

function normalizeOrderItem(item) {
  if (
    !item ||
    typeof item.id !== "string" ||
    typeof item.product_id !== "string" ||
    typeof item.product_name !== "string" ||
    !Number.isInteger(item.quantity) ||
    !isValidQuantity(item.quantity)
  ) {
    throw new TypeError("주문 상품 응답 형식이 올바르지 않습니다.");
  }

  return {
    id: item.id,
    productId: item.product_id,
    productName: item.product_name,
    unitPrice: toNonNegativeInteger(item.unit_price, "상품 가격"),
    quantity: item.quantity,
    lineAmount: toNonNegativeInteger(item.line_amount, "상품 금액"),
  };
}

function normalizeOrder(order) {
  if (
    !order ||
    typeof order.id !== "string" ||
    typeof order.order_number !== "string" ||
    !ORDER_STATUSES.has(order.order_status) ||
    !Array.isArray(order.order_items) ||
    typeof order.created_at !== "string" ||
    !Number.isFinite(Date.parse(order.created_at))
  ) {
    throw new TypeError("주문 응답 형식이 올바르지 않습니다.");
  }

  return {
    id: order.id,
    orderNumber: order.order_number,
    status: order.order_status,
    paymentMethod: order.payment_method,
    paymentStatus: order.payment_status,
    subtotal: toNonNegativeInteger(order.subtotal, "상품 합계"),
    shippingFee: toNonNegativeInteger(order.shipping_fee, "배송비"),
    totalAmount: toNonNegativeInteger(order.total_amount, "주문 합계"),
    createdAt: order.created_at,
    items: order.order_items.map(normalizeOrderItem),
  };
}

export function createOrderService(client) {
  async function createDemoOrder(payload) {
    assertDemoOrderPayload(payload);
    const response = await getClient(client).rpc("create_demo_order", {
      p_buyer_name: payload.p_buyer_name.trim(),
      p_recipient_name: payload.p_recipient_name.trim(),
      p_recipient_phone: payload.p_recipient_phone.trim(),
      p_postal_code: payload.p_postal_code.trim(),
      p_address_line1: payload.p_address_line1.trim(),
      p_address_line2: (payload.p_address_line2 ?? "").trim(),
      p_delivery_message: (payload.p_delivery_message ?? "").trim(),
      p_payment_method: payload.p_payment_method,
      p_shipping_fee: payload.p_shipping_fee,
      p_items: payload.p_items.map((item) => ({
        product_id: item.product_id.trim(),
        product_name: item.product_name.trim(),
        unit_price: item.unit_price,
        quantity: item.quantity,
      })),
    });
    assertResponse(response);

    const result = Array.isArray(response.data)
      ? response.data[0]
      : response.data;
    if (
      !result ||
      typeof result.created_order_id !== "string" ||
      !result.created_order_id ||
      typeof result.created_order_number !== "string" ||
      !result.created_order_number
    ) {
      throw new TypeError("주문 저장 응답에 주문 번호가 없습니다.");
    }

    return {
      id: result.created_order_id,
      orderNumber: result.created_order_number,
    };
  }

  async function loadOrders(userId) {
    assertUserId(userId);
    const response = await getClient(client)
      .from("orders")
      .select(ORDER_SELECT)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    assertResponse(response);

    if (!Array.isArray(response.data)) {
      throw new TypeError("주문 목록 응답 형식이 올바르지 않습니다.");
    }
    return response.data.map(normalizeOrder);
  }

  async function getOrder(userId, orderId) {
    assertUserId(userId);
    if (typeof orderId !== "string" || !orderId) {
      throw new TypeError("주문 ID가 올바르지 않습니다.");
    }

    const response = await getClient(client)
      .from("orders")
      .select(ORDER_SELECT)
      .eq("user_id", userId)
      .eq("id", orderId)
      .maybeSingle();
    assertResponse(response);
    return response.data ? normalizeOrder(response.data) : null;
  }

  return { createDemoOrder, getOrder, loadOrders };
}

export const orderService = createOrderService(supabaseClient);
