export interface InventoryProduct {
  id: number;
  name: string;
  emoji: string;
  total_quantity: number;
  available_quantity: number;
  sold_quantity: number;
  unit: string;
  price: number;
  location: string;
  freshness: string;
  status: "in_stock" | "low_stock" | "out_of_stock";
  created_at?: string;
}

export interface InventoryOrderRecord {
  id?: number;
  order_id: string;
  product_id?: number;
  product_name: string;
  buyer_name: string;
  seller_name: string;
  quantity: number;
  unit: string;
  price_per_unit: number;
  total_amount: number;
  status: "confirmed" | "cancelled" | "pending";
  created_at: string;
}

const LOCAL_INVENTORY_KEY = "agriai_inventory_products_v2";
const LOCAL_ORDERS_KEY = "agriai_inventory_orders_v2";

export const BASELINE_INVENTORY: InventoryProduct[] = [
  {
    id: 1,
    name: "Tomato",
    emoji: "🍅",
    total_quantity: 20.0,
    available_quantity: 20.0,
    sold_quantity: 0.0,
    unit: "kg",
    price: 44.0,
    location: "Pollachi, Coimbatore",
    freshness: "Grade A",
    status: "in_stock",
  },
  {
    id: 2,
    name: "Beetroot",
    emoji: "🌱",
    total_quantity: 500.0,
    available_quantity: 500.0,
    sold_quantity: 0.0,
    unit: "kg",
    price: 38.0,
    location: "Ooty, Nilgiris",
    freshness: "Grade A",
    status: "in_stock",
  },
  {
    id: 3,
    name: "Banana",
    emoji: "🍌",
    total_quantity: 300.0,
    available_quantity: 300.0,
    sold_quantity: 0.0,
    unit: "kg",
    price: 28.0,
    location: "Coimbatore APMC",
    freshness: "Grade A",
    status: "in_stock",
  },
  {
    id: 4,
    name: "Onion",
    emoji: "🧅",
    total_quantity: 250.0,
    available_quantity: 250.0,
    sold_quantity: 0.0,
    unit: "kg",
    price: 38.0,
    location: "Bellary / Pollachi",
    freshness: "Grade A",
    status: "in_stock",
  },
  {
    id: 5,
    name: "Potato",
    emoji: "🥔",
    total_quantity: 400.0,
    available_quantity: 400.0,
    sold_quantity: 0.0,
    unit: "kg",
    price: 32.0,
    location: "Mettupalayam, Nilgiris",
    freshness: "Grade A",
    status: "in_stock",
  },
  {
    id: 6,
    name: "Carrot",
    emoji: "🥕",
    total_quantity: 200.0,
    available_quantity: 200.0,
    sold_quantity: 0.0,
    unit: "kg",
    price: 42.0,
    location: "Ooty Table Grade",
    freshness: "Grade A",
    status: "in_stock",
  },
  {
    id: 7,
    name: "Coconut",
    emoji: "🥥",
    total_quantity: 150.0,
    available_quantity: 150.0,
    sold_quantity: 0.0,
    unit: "pcs",
    price: 34.0,
    location: "Pollachi Regulated Market",
    freshness: "Grade A",
    status: "in_stock",
  },
  {
    id: 8,
    name: "Jasmine Flower",
    emoji: "🌸",
    total_quantity: 50.0,
    available_quantity: 50.0,
    sold_quantity: 0.0,
    unit: "kg",
    price: 400.0,
    location: "Madurai Mandi",
    freshness: "Grade A",
    status: "in_stock",
  },
];

export function getCachedInventory(): InventoryProduct[] {
  try {
    const raw = localStorage.getItem(LOCAL_INVENTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Could not read inventory cache", e);
  }
  return BASELINE_INVENTORY;
}

export function setCachedInventory(items: InventoryProduct[]) {
  try {
    localStorage.setItem(LOCAL_INVENTORY_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent("agriai_inventory_updated", { detail: items }));
  } catch (e) {
    console.warn("Could not write inventory cache", e);
  }
}

export function getCachedOrders(): InventoryOrderRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {}
  return [];
}

export function setCachedOrders(orders: InventoryOrderRecord[]) {
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
    window.dispatchEvent(new CustomEvent("agriai_orders_updated", { detail: orders }));
  } catch (e) {}
}

export async function fetchInventoryProducts(): Promise<InventoryProduct[]> {
  try {
    const res = await fetch("http://127.0.0.1:5000/api/inventory/products");
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.products) && data.products.length > 0) {
        setCachedInventory(data.products);
        return data.products;
      }
    }
  } catch (e) {
    console.warn("Backend /api/inventory/products unreachable, using cached state", e);
  }
  return getCachedInventory();
}

export async function fetchProductStock(cropName: string): Promise<InventoryProduct | null> {
  const clean = cropName.trim().toLowerCase();
  try {
    const res = await fetch(`http://127.0.0.1:5000/api/inventory/products/${encodeURIComponent(clean)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.product) {
        return data.product;
      }
    }
  } catch (e) {}

  const cached = getCachedInventory();
  const found = cached.find((p) => p.name.toLowerCase() === clean);
  return found || null;
}

export async function saveProductListing(payload: {
  name: string;
  total_quantity: number;
  unit?: string;
  price?: number;
  emoji?: string;
  location?: string;
}): Promise<InventoryProduct> {
  const normUnit = payload.unit || (payload.name.toLowerCase().includes("coconut") ? "pcs" : "kg");
  const price = payload.price || 34.0;
  const emoji = payload.emoji || "🌱";
  const location = payload.location || "Pollachi, Coimbatore";

  try {
    const res = await fetch("http://127.0.0.1:5000/api/inventory/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: payload.name,
        total_quantity: payload.total_quantity,
        unit: normUnit,
        price,
        emoji,
        location,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.product) {
        await fetchInventoryProducts();
        return data.product;
      }
    }
  } catch (e) {
    console.warn("Backend save product error, using local fallback", e);
  }

  // Local fallback
  const cached = [...getCachedInventory()];
  const idx = cached.findIndex((p) => p.name.toLowerCase() === payload.name.toLowerCase());
  let updatedProduct: InventoryProduct;

  if (idx >= 0) {
    updatedProduct = {
      ...cached[idx],
      total_quantity: payload.total_quantity,
      available_quantity: payload.total_quantity,
      sold_quantity: 0.0,
      unit: normUnit,
      price,
      emoji: emoji || cached[idx].emoji,
      location,
      status: payload.total_quantity > 5 ? "in_stock" : payload.total_quantity > 0 ? "low_stock" : "out_of_stock",
    };
    cached[idx] = updatedProduct;
  } else {
    updatedProduct = {
      id: Date.now(),
      name: payload.name,
      emoji,
      total_quantity: payload.total_quantity,
      available_quantity: payload.total_quantity,
      sold_quantity: 0.0,
      unit: normUnit,
      price,
      location,
      freshness: "Grade A",
      status: payload.total_quantity > 5 ? "in_stock" : payload.total_quantity > 0 ? "low_stock" : "out_of_stock",
    };
    cached.unshift(updatedProduct);
  }
  setCachedInventory(cached);
  return updatedProduct;
}

export async function placeInventoryOrder(params: {
  product_name: string;
  quantity: number;
  buyer_name?: string;
  seller_name?: string;
  price_per_unit?: number;
}): Promise<{
  success: boolean;
  message: string;
  order?: InventoryOrderRecord;
  product?: InventoryProduct;
  available_quantity?: number;
}> {
  const { product_name, quantity, buyer_name = "Buyer A", seller_name = "Jayaraj (Pollachi)", price_per_unit = 28.0 } = params;

  try {
    const res = await fetch("http://127.0.0.1:5000/api/inventory/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_name,
        quantity,
        buyer_name,
        seller_name,
        price_per_unit,
      }),
    });

    const data = await res.json();
    if (res.ok && data.success) {
      // Sync cache
      await fetchInventoryProducts();
      // Record order locally
      const currentOrders = getCachedOrders();
      if (data.order) {
        setCachedOrders([data.order, ...currentOrders]);
      }
      return {
        success: true,
        message: data.message,
        order: data.order,
        product: data.product,
        available_quantity: data.product?.available_quantity,
      };
    } else {
      return {
        success: false,
        message: data.message || `Only ${data.available_quantity || 0} ${data.unit || "kg"} currently available.`,
        available_quantity: data.available_quantity,
      };
    }
  } catch (e) {
    console.warn("Backend order failed, handling locally", e);
  }

  // Local atomic deduction fallback
  const cached = [...getCachedInventory()];
  const prod = cached.find((p) => p.name.toLowerCase() === product_name.toLowerCase());
  if (!prod) {
    return { success: false, message: `Product ${product_name} not found.` };
  }

  if (quantity > prod.available_quantity) {
    return {
      success: false,
      message: `Only ${prod.available_quantity} ${prod.unit} currently available.`,
      available_quantity: prod.available_quantity,
    };
  }

  const newAvail = Math.max(0, +(prod.available_quantity - quantity).toFixed(2));
  const newSold = +((prod.sold_quantity || 0) + quantity).toFixed(2);
  prod.available_quantity = newAvail;
  prod.sold_quantity = newSold;
  prod.status = newAvail <= 0 ? "out_of_stock" : newAvail <= 5 ? "low_stock" : "in_stock";

  setCachedInventory(cached);

  const orderRecord: InventoryOrderRecord = {
    order_id: `ORD-${Math.floor(Date.now() / 1000) % 1000000}`,
    product_id: prod.id,
    product_name: prod.name,
    buyer_name,
    seller_name,
    quantity,
    unit: prod.unit,
    price_per_unit,
    total_amount: +(quantity * price_per_unit).toFixed(2),
    status: "confirmed",
    created_at: new Date().toISOString(),
  };

  const currentOrders = getCachedOrders();
  setCachedOrders([orderRecord, ...currentOrders]);

  return {
    success: true,
    message: `Order successfully confirmed! Purchased ${quantity} ${prod.unit}. Remaining stock: ${newAvail} ${prod.unit}.`,
    order: orderRecord,
    product: prod,
    available_quantity: newAvail,
  };
}

export async function cancelInventoryOrder(order_id: string): Promise<{
  success: boolean;
  message: string;
  restored_stock?: number;
}> {
  try {
    const res = await fetch("http://127.0.0.1:5000/api/inventory/cancel-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_id }),
    });

    const data = await res.json();
    if (res.ok && data.success) {
      await fetchInventoryProducts();
      // Update local orders
      const orders = getCachedOrders().map((o) => (o.order_id === order_id ? { ...o, status: "cancelled" as const } : o));
      setCachedOrders(orders);
      return {
        success: true,
        message: data.message,
        restored_stock: data.product?.available_quantity,
      };
    }
  } catch (e) {
    console.warn("Backend cancel order failed, handling locally", e);
  }

  // Local fallback
  const orders = getCachedOrders();
  const order = orders.find((o) => o.order_id === order_id);
  if (!order) return { success: false, message: "Order not found." };
  if (order.status === "cancelled") return { success: false, message: "Order already cancelled." };

  order.status = "cancelled";
  setCachedOrders([...orders]);

  const cached = [...getCachedInventory()];
  const prod = cached.find((p) => p.name.toLowerCase() === order.product_name.toLowerCase());
  let restored = 0;
  if (prod) {
    prod.available_quantity = +((prod.available_quantity || 0) + order.quantity).toFixed(2);
    prod.sold_quantity = Math.max(0, +((prod.sold_quantity || 0) - order.quantity).toFixed(2));
    prod.status = prod.available_quantity <= 0 ? "out_of_stock" : prod.available_quantity <= 5 ? "low_stock" : "in_stock";
    restored = prod.available_quantity;
    setCachedInventory(cached);
  }

  return {
    success: true,
    message: `Order ${order_id} cancelled. Restored ${order.quantity} ${order.unit} to stock.`,
    restored_stock: restored,
  };
}

