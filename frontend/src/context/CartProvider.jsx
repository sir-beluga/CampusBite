import { useEffect, useState } from "react";
import { CartContext } from "./CartContext";

const CART_KEY = "campusbite_cart";
const WALLET_KEY = "campusbite_wallet";
const ORDERS_KEY = "campusbite_orders";

const DEFAULT_WALLET = {
  balance: 2500,
  transactions: [
    {
      id: "TX-101",
      date: "2026-12-22",
      description: "Wallet top-up (demo)",
      type: "Credit",
      amount: 1000,
      balance: 2500,
    },
    {
      id: "TX-100",
      date: "2026-12-21",
      description: "Order #1010",
      type: "Debit",
      amount: 350,
      balance: 1500,
    },
  ],
};

const DEFAULT_ORDERS = [
  {
    id: 1021,
    items: [
      { food_id: 1, food_name: "Chicken Burger", price: 350, quantity: 2 },
      { food_id: 3, food_name: "Iced Tea", price: 150, quantity: 1 },
    ],
    total: 850,
    pickupTime: "12:30 PM",
    note: "Less spicy, please",
    status: "Preparing",
    createdAt: "2026-12-23T06:15:00.000Z",
    etaMinutes: 9,
  },
  {
    id: 1012,
    items: [{ food_id: 4, food_name: "Samosa", price: 80, quantity: 3 }],
    total: 240,
    pickupTime: "12:30 PM",
    note: "",
    status: "Completed",
    createdAt: "2026-12-21T06:30:00.000Z",
    etaMinutes: 0,
  },
];

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function CartProvider({ children }) {
  const [cart, setCart] = useState(() => loadJson(CART_KEY, []));
  const [wallet, setWallet] = useState(() => loadJson(WALLET_KEY, DEFAULT_WALLET));
  const [orders, setOrders] = useState(() => loadJson(ORDERS_KEY, DEFAULT_ORDERS));

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
  }, [wallet]);

  useEffect(() => {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }, [orders]);

  function addItem(food) {
    setCart((prev) => {
      const existing = prev.find((item) => item.food_id === food.food_id);
      if (existing) {
        return prev.map((item) =>
          item.food_id === food.food_id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...food, quantity: 1 }];
    });
  }

  function updateQuantity(foodId, delta) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.food_id === foodId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(foodId) {
    setCart((prev) => prev.filter((item) => item.food_id !== foodId));
  }

  function clearCart() {
    setCart([]);
  }

  function topUpWallet(amount) {
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) return false;
    setWallet((prev) => {
      const nextBalance = prev.balance + num;
      const entry = {
        id: `TX-${Date.now().toString().slice(-4)}`,
        date: new Date().toISOString().slice(0, 10),
        description: "Wallet top-up (simulation)",
        type: "Credit",
        amount: num,
        balance: nextBalance,
      };
      return {
        balance: nextBalance,
        transactions: [entry, ...prev.transactions],
      };
    });
    return true;
  }

  function placeOrder({ pickupTime, note }) {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (cart.length === 0) {
      throw new Error("Your cart is empty.");
    }
    if (wallet.balance < total) {
      throw new Error("Insufficient mock wallet balance. Please top up first.");
    }

    const orderId = Math.max(1022, ...orders.map((o) => o.id + 1));
    const newOrder = {
      id: orderId,
      items: cart.map(({ food_id, food_name, price, quantity }) => ({
        food_id,
        food_name,
        price,
        quantity,
      })),
      total,
      pickupTime,
      note: note?.trim() || "",
      status: "Pending",
      createdAt: new Date().toISOString(),
      etaMinutes: 10,
    };

    setWallet((prev) => {
      const nextBalance = prev.balance - total;
      const entry = {
        id: `TX-${Date.now().toString().slice(-4)}`,
        date: new Date().toISOString().slice(0, 10),
        description: `Order #${orderId}`,
        type: "Debit",
        amount: total,
        balance: nextBalance,
      };
      return {
        balance: nextBalance,
        transactions: [entry, ...prev.transactions],
      };
    });

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  }

  function updateOrderStatus(orderId, status) {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        cartTotal,
        wallet,
        orders,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        topUpWallet,
        placeOrder,
        updateOrderStatus,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
