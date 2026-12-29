import { useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";

const DAILY_SALES = [
  { day: "Nov 1", amount: 42 },
  { day: "Nov 2", amount: 46 },
  { day: "Nov 3", amount: 38 },
  { day: "Nov 4", amount: 44 },
  { day: "Nov 5", amount: 36 },
  { day: "Nov 6", amount: 52 },
  { day: "Nov 7", amount: 54 },
];

const TOP_ITEMS = [
  { name: "Chicken Burger", qty: 320, sales: 112000, share: "36%" },
  { name: "Veg Fried Rice", qty: 210, sales: 84000, share: "27%" },
  { name: "Samosa", qty: 150, sales: 12000, share: "4%" },
];

export default function OwnerDashboard() {
  const { orders, updateOrderStatus } = useCart();
  const [tab, setTab] = useState("overview");
  const [ownerBalance, setOwnerBalance] = useState(42650);
  const [payoutAmount, setPayoutAmount] = useState("10000");
  const [payoutNotice, setPayoutNotice] = useState("");
  const [payoutHistory, setPayoutHistory] = useState([
    { id: 1, time: "12:05 PM", order: "#1021", student: "Student A", desc: "Wallet payment", amount: 850, credit: true, balance: 42650 },
    { id: 2, time: "11:50 AM", order: "#1020", student: "Student B", desc: "Wallet payment", amount: 400, credit: true, balance: 41800 },
    { id: 3, time: "Oct 29", order: "—", student: "Owner", desc: "Payout (simulated)", amount: 10000, credit: false, balance: 40640 },
  ]);

  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const preparingCount = orders.filter((o) => o.status === "Preparing").length;
  const readyCount = orders.filter((o) => o.status === "Ready for Pickup").length;

  function handleNextStatus(order) {
    const next =
      order.status === "Pending"
        ? "Preparing"
        : order.status === "Preparing"
          ? "Ready for Pickup"
          : "Completed";
    updateOrderStatus(order.id, next);
  }

  function handlePayout(e) {
    e.preventDefault();
    const num = Number(payoutAmount);
    if (!Number.isFinite(num) || num <= 0 || num > ownerBalance) {
      setPayoutNotice("Enter a valid payout amount within your available earnings.");
      return;
    }
    const nextBalance = ownerBalance - num;
    setOwnerBalance(nextBalance);
    setPayoutHistory((prev) => [
      {
        id: Date.now(),
        time: "Just now",
        order: "—",
        student: "Owner",
        desc: "Payout (simulated)",
        amount: num,
        credit: false,
        balance: nextBalance,
      },
      ...prev,
    ]);
    setPayoutNotice(`Simulated payout of ${formatPrice(num)} requested.`);
  }

  return (
    <Container className="py-8 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Canteen Owner Portal
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage incoming orders, track earnings, and review daily sales reports.
          </p>
        </div>
        <Button as={Link} to="/owner/menu">
          Manage Menu Items
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: "overview", label: "Incoming Orders" },
          { id: "wallet", label: "Owner Wallet (Mock)" },
          { id: "reports", label: "Sales & Reports" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
              tab === item.id
                ? "bg-brand-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">New Orders</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{pendingCount}</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Preparing</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{preparingCount}</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Ready for Pickup</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{readyCount}</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Today&apos;s Sales</p>
              <p className="mt-2 text-2xl font-bold text-brand-600">Rs 18,200</p>
            </Card>
          </div>

          <Card className="mt-6">
            <h2 className="text-lg font-bold text-slate-900">Incoming Orders</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-4">Order #</th>
                    <th className="py-2 pr-4">Items</th>
                    <th className="py-2 pr-4">Pickup</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-2.5 pr-4 font-bold">#{order.id}</td>
                      <td className="py-2.5 pr-4 text-slate-700">
                        {order.items.map((i) => `${i.quantity}x ${i.food_name}`).join(", ")}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-600">{order.pickupTime}</td>
                      <td className="py-2.5 pr-4">
                        <Badge tone={order.status === "Completed" ? "neutral" : "brand"}>
                          {order.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-right">
                        {order.status !== "Completed" && (
                          <Button
                            onClick={() => handleNextStatus(order)}
                            className="px-3 py-1.5 text-xs"
                          >
                            {order.status === "Pending"
                              ? "Accept"
                              : order.status === "Preparing"
                                ? "Mark Ready"
                                : "Complete"}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {tab === "wallet" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">
                Wallet Balance (Earnings)
              </p>
              <p className="mt-2 text-4xl font-extrabold text-brand-600">
                {formatPrice(ownerBalance)}
              </p>
              <p className="mt-2 text-xs text-slate-500">Simulated money — not real</p>
            </Card>
            <Card>
              <h2 className="text-lg font-bold text-slate-900">
                Request Payout (Simulation)
              </h2>
              <form onSubmit={handlePayout} className="mt-3 flex flex-col gap-3">
                {payoutNotice && <Alert type="info">{payoutNotice}</Alert>}
                <Input
                  id="owner-payout"
                  type="number"
                  min="1"
                  label="Amount (Rs)"
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value)}
                />
                <Button type="submit">Request Payout</Button>
              </form>
            </Card>
          </div>

          <Card>
            <h2 className="text-lg font-bold text-slate-900">Payments Received</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-4">Time</th>
                    <th className="py-2 pr-4">Order #</th>
                    <th className="py-2 pr-4">Description</th>
                    <th className="py-2 pr-4 text-right">Amount</th>
                    <th className="py-2 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payoutHistory.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-2.5 pr-4 text-slate-500">{tx.time}</td>
                      <td className="py-2.5 pr-4 font-semibold">{tx.order}</td>
                      <td className="py-2.5 pr-4">{tx.desc}</td>
                      <td className="py-2.5 pr-4 text-right font-semibold">
                        {tx.credit ? "+" : "−"} {formatPrice(tx.amount)}
                      </td>
                      <td className="py-2.5 text-right">{formatPrice(tx.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === "reports" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-4">
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Total Orders</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">1,284</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Total Sales</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">Rs 312,400</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Avg. Order Value</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">Rs 243</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Cancelled</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">18</p>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <h2 className="text-lg font-bold text-slate-900">
                Sales per Day (Rs thousand)
              </h2>
              <div className="mt-6 flex h-44 items-end gap-3">
                {DAILY_SALES.map((d) => (
                  <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-xs font-semibold text-slate-600">{d.amount}k</span>
                    <div
                      className="w-full rounded-t bg-brand-500"
                      style={{ height: `${Math.round((d.amount / 60) * 120)}px` }}
                    />
                    <span className="text-[11px] text-slate-500">{d.day}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h2 className="text-lg font-bold text-slate-900">Top-Selling Items</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2 pr-4">Item</th>
                      <th className="py-2 pr-4">Qty Sold</th>
                      <th className="py-2 pr-4">Sales</th>
                      <th className="py-2 text-right">Share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {TOP_ITEMS.map((item) => (
                      <tr key={item.name}>
                        <td className="py-2.5 pr-4 font-semibold">{item.name}</td>
                        <td className="py-2.5 pr-4">{item.qty}</td>
                        <td className="py-2.5 pr-4">{formatPrice(item.sales)}</td>
                        <td className="py-2.5 text-right font-semibold">{item.share}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      )}
    </Container>
  );
}
