import { useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import { FALLBACK_FOODS } from "../api/menu";
import { formatPrice } from "../utils/format";

const INITIAL_USERS = [
  { id: 1, name: "Anisha Shrestha", email: "anisha@student.edu", role: "Student", active: true },
  { id: 2, name: "Kaushal Pandey", email: "kaushal@student.edu", role: "Student", active: true },
  { id: 3, name: "Main Canteen", email: "main@campusbite.edu", role: "Owner", active: true },
  { id: 4, name: "Cafe Corner", email: "cafe@campusbite.edu", role: "Owner", active: false },
];

const INITIAL_ADMIN_ORDERS = [
  { id: 1021, student: "Student A", canteen: "Main Canteen", items: "2 items", total: 850, status: "Preparing", pickup: "12:30 PM" },
  { id: 1020, student: "Student B", canteen: "Main Canteen", items: "1 item", total: 400, status: "Preparing", pickup: "12:20 PM" },
  { id: 1019, student: "Student C", canteen: "Main Canteen", items: "3 items", total: 240, status: "Ready", pickup: "12:15 PM" },
  { id: 1018, student: "Student D", canteen: "Cafe Corner", items: "2 items", total: 520, status: "Pending", pickup: "12:10 PM" },
  { id: 1017, student: "Student E", canteen: "Main Canteen", items: "1 item", total: 800, status: "Completed", pickup: "12:00 PM" },
];

const TOP_CANTEENS = [
  { rank: 1, name: "Main Canteen", orders: 2140, sales: 522000, share: "46%" },
  { rank: 2, name: "Cafe Corner", orders: 1320, sales: 321500, share: "28%" },
  { rank: 3, name: "Juice Bar", orders: 780, sales: 190800, share: "17%" },
  { rank: 4, name: "Bakery", orders: 380, sales: 94000, share: "8%" },
];

export default function AdminDashboard() {
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState(INITIAL_USERS);
  const [roleFilter, setRoleFilter] = useState("All");
  const [ownerForm, setOwnerForm] = useState({ name: "", email: "", canteen: "" });
  const [adminOrders, setAdminOrders] = useState(INITIAL_ADMIN_ORDERS);
  const [orderFilter, setOrderFilter] = useState("All");
  const [menuItems, setMenuItems] = useState(FALLBACK_FOODS);
  const [walletNotice, setWalletNotice] = useState("");
  const [fundForm, setFundForm] = useState({ email: "anisha@student.edu", amount: "500" });

  function toggleUserStatus(id) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u))
    );
  }

  function handleAddOwner(e) {
    e.preventDefault();
    if (!ownerForm.name.trim() || !ownerForm.email.trim()) return;
    setUsers((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: ownerForm.canteen.trim() || ownerForm.name.trim(),
        email: ownerForm.email.trim(),
        role: "Owner",
        active: true,
      },
    ]);
    setOwnerForm({ name: "", email: "", canteen: "" });
  }

  const visibleUsers =
    roleFilter === "All"
      ? users
      : users.filter((u) => u.role === roleFilter);

  const visibleOrders =
    orderFilter === "All"
      ? adminOrders
      : adminOrders.filter((o) => o.status === orderFilter);

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
        System Admin Dashboard
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Monitor CampusBite users, canteen owners, orders, menu items, mock wallets, and system reports.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <Card>
          <p className="text-xs font-semibold uppercase text-slate-500">Total Users</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">1,240</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase text-slate-500">Canteen Owners</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">8</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase text-slate-500">Orders Today</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">356</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase text-slate-500">Revenue Today</p>
          <p className="mt-2 text-2xl font-bold text-brand-600">Rs 48,500</p>
        </Card>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: "users", label: "Users & Owners" },
          { id: "orders", label: "Orders" },
          { id: "menu", label: "Menu Items" },
          { id: "wallet", label: "Wallet (Mock)" },
          { id: "reports", label: "System Reports" },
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

      {tab === "users" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">Users & Canteen Owners</h2>
              <div className="flex gap-2">
                {["All", "Student", "Owner"].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoleFilter(r)}
                    className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold ${
                      roleFilter === r
                        ? "bg-brand-600 text-white"
                        : "border border-slate-200 text-slate-700"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-4 font-semibold text-slate-900">{u.name}</td>
                      <td className="py-2.5 pr-4 text-slate-600">{u.email}</td>
                      <td className="py-2.5 pr-4">{u.role}</td>
                      <td className="py-2.5 pr-4">
                        <Badge tone={u.active ? "success" : "danger"}>
                          {u.active ? "Active" : "Blocked"}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => toggleUserStatus(u.id)}
                          className="cursor-pointer text-xs font-semibold text-brand-700 hover:underline"
                        >
                          {u.active ? "Block" : "Unblock"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-slate-900">Add Canteen Owner</h2>
            <form onSubmit={handleAddOwner} className="mt-4 flex flex-col gap-3">
              <Input
                id="owner-name"
                label="Owner name"
                value={ownerForm.name}
                onChange={(e) => setOwnerForm({ ...ownerForm, name: e.target.value })}
                required
              />
              <Input
                id="owner-email"
                type="email"
                label="Email"
                value={ownerForm.email}
                onChange={(e) => setOwnerForm({ ...ownerForm, email: e.target.value })}
                required
              />
              <Input
                id="owner-canteen"
                label="Canteen name"
                value={ownerForm.canteen}
                onChange={(e) => setOwnerForm({ ...ownerForm, canteen: e.target.value })}
              />
              <Button type="submit">Create Owner</Button>
            </form>
          </Card>
        </div>
      )}

      {tab === "orders" && (
        <Card className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">All Canteen Orders</h2>
            <div className="flex flex-wrap gap-2">
              {["All", "Pending", "Preparing", "Ready", "Completed", "Canceled"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setOrderFilter(s)}
                  className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold ${
                    orderFilter === s
                      ? "bg-brand-600 text-white"
                      : "border border-slate-200 text-slate-700"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Order #</th>
                  <th className="py-2 pr-4">Student</th>
                  <th className="py-2 pr-4">Canteen</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 pr-4 font-bold">#{o.id}</td>
                    <td className="py-2.5 pr-4">{o.student}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{o.canteen}</td>
                    <td className="py-2.5 pr-4 font-semibold">{formatPrice(o.total)}</td>
                    <td className="py-2.5 pr-4">
                      <Badge tone={o.status === "Canceled" ? "danger" : "brand"}>{o.status}</Badge>
                    </td>
                    <td className="py-2.5 text-right">
                      {o.status !== "Completed" && o.status !== "Canceled" && (
                        <button
                          type="button"
                          onClick={() =>
                            setAdminOrders((prev) =>
                              prev.map((item) =>
                                item.id === o.id ? { ...item, status: "Canceled" } : item
                              )
                            )
                          }
                          className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "menu" && (
        <Card className="mt-6">
          <h2 className="text-lg font-bold text-slate-900">All Menu Items</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Item</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Price</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {menuItems.map((m) => (
                  <tr key={m.food_id}>
                    <td className="py-2.5 pr-4 font-semibold">{m.food_name}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{m.category_name}</td>
                    <td className="py-2.5 pr-4 font-medium">{formatPrice(m.price)}</td>
                    <td className="py-2.5 pr-4">
                      <Badge tone={m.availability ? "success" : "danger"}>
                        {m.availability ? "Available" : "Hidden"}
                      </Badge>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setMenuItems((prev) =>
                            prev.filter((item) => item.food_id !== m.food_id)
                          )
                        }
                        className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "wallet" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Card>
            <h2 className="text-lg font-bold text-slate-900">Mock Wallet Overview</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Total wallet balance (simulated)</dt>
                <dd className="font-bold text-slate-900">Rs 186,500</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Top-ups today</dt>
                <dd className="font-bold text-slate-900">Rs 12,000</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Payments today</dt>
                <dd className="font-bold text-slate-900">Rs 48,500</dd>
              </div>
            </dl>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-slate-900">
              Add Sample Funds (Simulation)
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setWalletNotice(
                  `Added ${formatPrice(fundForm.amount)} to ${fundForm.email} (demo).`
                );
              }}
              className="mt-4 flex flex-col gap-3"
            >
              {walletNotice && <Alert type="success">{walletNotice}</Alert>}
              <Input
                id="fund-email"
                type="email"
                label="Student email"
                value={fundForm.email}
                onChange={(e) => setFundForm({ ...fundForm, email: e.target.value })}
              />
              <Input
                id="fund-amount"
                type="number"
                min="10"
                label="Amount (Rs)"
                value={fundForm.amount}
                onChange={(e) => setFundForm({ ...fundForm, amount: e.target.value })}
              />
              <Button type="submit">Add Funds</Button>
            </form>
          </Card>
        </div>
      )}

      {tab === "reports" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-4">
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Total Orders</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">4,620</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Total Sales</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">Rs 1,128,300</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Avg. Order Value</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">Rs 244</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Cancelled</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">61</p>
            </Card>
          </div>

          <Card>
            <h2 className="text-lg font-bold text-slate-900">Top Canteens</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-4">#</th>
                    <th className="py-2 pr-4">Canteen</th>
                    <th className="py-2 pr-4">Orders</th>
                    <th className="py-2 pr-4">Sales</th>
                    <th className="py-2 text-right">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {TOP_CANTEENS.map((c) => (
                    <tr key={c.name}>
                      <td className="py-2.5 pr-4">{c.rank}</td>
                      <td className="py-2.5 pr-4 font-semibold">{c.name}</td>
                      <td className="py-2.5 pr-4">{c.orders.toLocaleString()}</td>
                      <td className="py-2.5 pr-4">{formatPrice(c.sales)}</td>
                      <td className="py-2.5 text-right font-semibold">{c.share}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </Container>
  );
}
