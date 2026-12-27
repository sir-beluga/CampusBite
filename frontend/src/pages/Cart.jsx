import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { formatPrice } from "../utils/format";

export default function Cart() {
  const { cart, cartTotal, wallet, updateQuantity, removeItem, placeOrder } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [pickupTime, setPickupTime] = useState("12:30 PM");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  async function handleCheckout(e) {
    e.preventDefault();
    setError("");
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const order = await placeOrder({ pickupTime, note });
      navigate("/orders", { state: { placedOrderId: order.id } });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
        My Cart & Checkout
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Review your items, pick a collection time, and pay with your mock wallet.
      </p>

      {cart.length === 0 ? (
        <Card className="mt-6 py-12 text-center">
          <p className="text-base font-semibold text-slate-700">Your cart is empty.</p>
          <p className="mt-1 text-sm text-slate-500">
            Add some snacks, meals, or drinks from the menu.
          </p>
          <Button as={Link} to="/menu" className="mt-5">
            Browse Menu
          </Button>
        </Card>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <h2 className="text-lg font-bold text-slate-900">
              Cart Items ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
            <div className="mt-4 divide-y divide-slate-100">
              {cart.map((item) => (
                <div
                  key={item.food_id}
                  className="flex flex-wrap items-center justify-between gap-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{item.food_name}</p>
                    <p className="text-xs text-slate-500">
                      {formatPrice(item.price)} each
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-1.5 py-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.food_id, -1)}
                        className="h-7 w-7 cursor-pointer rounded bg-white text-sm font-bold text-slate-700 hover:bg-slate-100"
                      >
                        −
                      </button>
                      <span className="min-w-5 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.food_id, 1)}
                        className="h-7 w-7 cursor-pointer rounded bg-white text-sm font-bold text-slate-700 hover:bg-slate-100"
                      >
                        +
                      </button>
                    </div>
                    <span className="min-w-20 text-right text-sm font-bold text-slate-900">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.food_id)}
                      className="cursor-pointer rounded px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <Link to="/menu" className="text-sm font-semibold text-brand-700 hover:underline">
                + Add more items
              </Link>
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <form onSubmit={handleCheckout} className="mt-4 flex flex-col gap-4">
              <Alert>{error}</Alert>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pickupTime" className="text-sm font-medium text-slate-700">
                  Pickup time
                </label>
                <select
                  id="pickupTime"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-600"
                >
                  <option value="12:15 PM">12:15 PM (Today)</option>
                  <option value="12:30 PM">12:30 PM (Today)</option>
                  <option value="1:00 PM">1:00 PM (Today)</option>
                  <option value="1:30 PM">1:30 PM (Today)</option>
                </select>
              </div>

              <Input
                id="note"
                label="Note to canteen (optional)"
                placeholder="e.g. Less spicy, please"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />

              <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Mock Wallet Balance</span>
                  <span>{formatPrice(wallet.balance)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                  <span>Balance After</span>
                  <span>{formatPrice(wallet.balance - cartTotal)}</span>
                </div>
              </div>

              <Button type="submit" className="w-full">
                {user ? `Pay ${formatPrice(cartTotal)} with Wallet` : "Log in to Checkout"}
              </Button>
              <p className="text-center text-xs text-slate-500">
                Simulated payment — no real money is used.
              </p>
            </form>
          </Card>
        </div>
      )}
    </Container>
  );
}
