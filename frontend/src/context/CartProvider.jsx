import { useEffect, useRef, useState } from "react";
import { CartContext } from "./CartContext";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";

const CART_KEY = "campusbite_cart";
const WALLET_KEY = "campusbite_wallet";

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
  const [orders, setOrders] = useState([]);
  const { user } = useAuth();
  const busy = useRef(false);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
  }, [wallet]);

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

  async function loadOrders() {
    if (!user) return setOrders([]);
    const query = user.role === "student" ? `?student_id=${user.id}` : "";
    const { data } = await api(`/orders${query}`);
    setOrders(data);
  }

  useEffect(() => {
    setOrders([]);
    loadOrders().catch(() => {});
  }, [user?.id, user?.role]);

  function moveMoney(amount, type, description) {
    setWallet((prev) => {
      const balance = prev.balance + (type === "Credit" ? amount : -amount);
      const entry = { id: `TX-${Date.now()}`, date: new Date().toISOString().slice(0, 10), description, type, amount, balance };
      return { balance, transactions: [entry, ...prev.transactions] };
    });
  }

  async function placeOrder({ pickupTime, note }) {
    if (cart.length === 0) throw new Error("Your cart is empty.");
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (wallet.balance < total) throw new Error("Insufficient mock wallet balance. Please top up first.");
    if (busy.current) throw new Error("Your order is already being placed.");
    busy.current = true;
    try {
      const items = cart.map(({ food_id, quantity }) => ({ food_id, quantity }));
      const { data } = await api("/orders", { method: "POST", body: { studentId: user.id, pickupTime, note, items } });
      moveMoney(data.total, "Debit", `Order #${data.id}`);
      setOrders((prev) => [data, ...prev]);
      setCart([]);
      return data;
    } finally {
      busy.current = false;
    }
  }

  async function updateOrderStatus(id, status) {
    await api(`/orders/${id}/status`, { method: "PATCH", body: { status } });
    await loadOrders();
  }

  async function cancelOrder(id) {
    const { data } = await api(`/orders/${id}/cancel`, { method: "POST" });
    moveMoney(data.total, "Credit", `Refund for order #${id}`);
    await loadOrders();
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
        cancelOrder,
        loadOrders,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
