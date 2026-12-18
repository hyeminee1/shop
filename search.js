export function normalizeQuery(text) {
  return text.trim().toLowerCase();
}

export function filterProducts(products, text) {
  const query = normalizeQuery(text);
  if (!query) {
    return products.slice();
  }

  return products.filter((product) =>
    product.name.toLowerCase().includes(query),
  );
}

export function filterProductsByIds(products, productIds) {
  const allowedIds = new Set(productIds);
  return products.filter((product) => allowedIds.has(product.id));
}

export function filterProductsByCategory(products, category) {
  return products.filter((product) => product.category === category);
}

export function filterProductsByLifestyle(products, lifestyle) {
  return products.filter((product) => product.lifestyles?.includes(lifestyle));
}
