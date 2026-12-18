import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(
  await readFile(resolve(projectRoot, "products.json"), "utf8"),
);
const productsById = new Map(products.map((product) => [product.id, product]));

test("기존 세 상품을 보존하고 신규 이미지 상품 32개를 연결", async () => {
  assert.equal(products.length, 35);
  assert.equal(productsById.size, 35);

  assert.deepEqual(
    products.slice(0, 3).map(({ id, name, price, image }) => ({
      id,
      name,
      price,
      image,
    })),
    [
      {
        id: "P01",
        name: "머그컵",
        price: 12000,
        image: "./images/mug_photo.jpg",
      },
      {
        id: "P02",
        name: "에코백",
        price: 18000,
        image: "./images/pouch_photo.jpg",
      },
      {
        id: "P03",
        name: "노트",
        price: 5000,
        image: "./images/note_photo.jpg",
      },
    ],
  );

  const newProducts = products.filter((product) => product.id >= "P04");
  assert.equal(newProducts.length, 32);
  assert.deepEqual(
    newProducts.map((product) => product.image),
    [
      ...Array.from({ length: 8 }, (_, index) => `./images/mug_${index + 1}.jpg`),
      ...Array.from({ length: 6 }, (_, index) => `./images/bag_${index + 1}.jpg`),
      ...Array.from(
        { length: 4 },
        (_, index) => `./images/note_${index + 1}.jpg`,
      ),
      ...Array.from(
        { length: 8 },
        (_, index) => `./images/desk_ ${index + 1}.jpg`,
      ),
      ...Array.from(
        { length: 6 },
        (_, index) => `./images/life_ ${index + 1}.jpg`,
      ),
    ],
  );
  await Promise.all(
    products.map((product) =>
      access(resolve(projectRoot, product.image.replace(/^\.\//, ""))),
    ),
  );
});

test("카테고리별 상품 수가 기존 상품을 포함한 요청 구성과 일치", () => {
  const categoryCounts = products.reduce((counts, product) => {
    counts[product.category] = (counts[product.category] ?? 0) + 1;
    return counts;
  }, {});

  assert.deepEqual(categoryCounts, {
    mug: 9,
    bag: 7,
    stationery: 5,
    desk: 8,
    living: 6,
  });
  assert.equal(products.filter((product) => product.category).length, 35);
});

test("신규 상품 가격은 해당 범위 안의 500원 단위로 저장", () => {
  const newProducts = products.filter((product) => product.id >= "P04");
  const pricesByCategory = new Map();

  for (const product of newProducts) {
    assert.equal(product.price % 500, 0, product.id);
    const categoryPrices = pricesByCategory.get(product.category) ?? new Set();
    categoryPrices.add(product.price);
    pricesByCategory.set(product.category, categoryPrices);

    const [minimum, maximum] = {
      mug: [9000, 15000],
      bag: product.image.match(/bag_[136]\.jpg$/)
        ? [7000, 8500]
        : [19000, 35000],
      stationery: [3000, 8000],
      desk: [2500, 10000],
      living: [4500, 18000],
    }[product.category];

    assert.ok(
      product.price >= minimum && product.price <= maximum,
      `${product.id} price ${product.price} is outside ${minimum}-${maximum}`,
    );
  }

  for (const [category, prices] of pricesByCategory) {
    assert.ok(prices.size > 1, `${category} prices should vary`);
  }
});

test("홈카페에는 지정된 네 상품만 분류", () => {
  const homeCafeIds = products
    .filter((product) => product.lifestyles.includes("home-cafe"))
    .map((product) => product.id);

  assert.deepEqual(homeCafeIds, ["P07", "P08", "P30", "P35"]);
});
