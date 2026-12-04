// services/inventoryService.js
// All talking to the backend for Inventory happens here.
// We use the shared request() function, so the login token is added for us.

import { request } from "./api";

const BASE = "/inventory";

// Makes every product look the way the page expects,
// even if the backend uses slightly different field names or leaves a field empty.
// This stops errors like "Cannot read properties of undefined".
function fixItem(item) {
  return {
    ...item,
    id: item.id || item._id,
    name: item.name || item.productName || "",
    sku: item.sku || item.productCode || item.code || "",
    category: item.category || "",
    unit: item.unit || "Pieces",
    supplier: item.supplier || "",

    // numbers: if the field is missing we use 0
    quantity: Number(item.quantity ?? item.stock ?? item.stockQuantity ?? item.qty ?? 0) || 0,
    price: Number(item.price ?? item.unitPrice ?? item.cost ?? 0) || 0,
    reorderLevel:
      Number(item.reorderLevel ?? item.minStock ?? item.minimumStock ?? item.minQuantity ?? 0) || 0,

    // keep only "2027-08-15" even if the backend sends "2027-08-15T00:00:00.000Z"
    expiryDate: String(item.expiryDate || item.expiry || "").slice(0, 10),
  };
}

// 1. Get all products
export async function getInventory() {
  const data = await request(BASE);

  // The answer is normally a list. Some backends send { data: [...] } or { items: [...] }.
  const list = Array.isArray(data) ? data : data.data || data.items || data.inventory || [];

  console.log("INVENTORY FROM BACKEND:", list); // temporary, remove after testing
  return list.map(fixItem);
}

// 2. Add a product. "item" is the form data (name, sku, category, ...)
export async function createInventoryItem(item) {
  const saved = await request(BASE, { method: "POST", body: JSON.stringify(item) });
  return fixItem(saved);
}

// 3. Edit a product
export async function updateInventoryItem(id, item) {
  const saved = await request(`${BASE}/${id}`, { method: "PUT", body: JSON.stringify(item) });
  return fixItem(saved);
}

// 4. Change stock. amount is 1 (plus button) or -1 (minus button)
export async function updateInventoryStock(id, amount) {
  const saved = await request(`${BASE}/${id}/stock`, {
    method: "PATCH",
    body: JSON.stringify({ amount }),
  });
  return fixItem(saved);
}

// 5. Delete a product
export function deleteInventoryItem(id) {
  return request(`${BASE}/${id}`, { method: "DELETE" });
}