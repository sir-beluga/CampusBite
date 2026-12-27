import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { formatDate, formatPrice } from "../utils/format";

const statusTone = {
  Pending: "warning",
  Preparing: "brand",
  "Ready for Pickup": "success",
  Completed: "neutral",
  Cancelled: "neutral",
};

const tabs = ["All", "Pending", "Preparing", "Ready for Pickup", "Completed", "Cancelled"];
const nextStatus = { Pending: "Preparing", Preparing: "Ready for Pickup", "Ready for Pickup": "Completed" };

export default function Orders() {
  const { orders, loadOrders, updateOrderStatus, cancelOrder } = useCart();
  const { user } = useAuth();
  const staff = user.role !== "student";
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  // Refresh every 10 seconds so both sides see new statuses
  useEffect(() => {
    const refresh = () => loadOrders().then(() => setError("")).catch((e) => setError(e.message));
    refresh();
    const timer = setInterval(refresh, 10000);
    return () => clearInterval(timer);
  }, [user.id, user.role]);

  async function run(id, action) {
    setBusyId(id);
    try {
      await action();
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  }
  const location = useLocation();
  const [filter, setFilter] = useState("All");

  const visibleOrders =
    filter === "All"
      ? orders
      : orders.filter((order) => order.status === filter);

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{staff ? "Canteen orders" : "My Orders"}</h1>
      <p className="mt-1 text-sm text-slate-600">
        Track active pre-orders and review your past canteen pickups.
      </p>

      {location.state?.placedOrderId && (
        <div className="mt-4">
          <Alert type="success">
            Order #{location.state.placedOrderId} confirmed! Your meal is queued for preparation.
          </Alert>
        </div>
      )}

      {error && <div className="mt-4"><Alert type="error">{error}</Alert></div>}

      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                active
                  ? "bg-brand-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      <div className="mt-6 space-y-4">
        {visibleOrders.length === 0 ? (
          <Card className="py-10 text-center text-sm text-slate-500">
            No orders found in this status.
          </Card>
        ) : (
          visibleOrders.map((order) => (
            <Card key={order.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-base font-bold text-slate-900">
                    Order #{order.id}
                  </span>
                  <Badge tone={statusTone[order.status] || "neutral"}>
                    {order.status}
                  </Badge>
                  <span className="text-xs text-slate-500">
                    Pickup: {order.pickupTime} · {formatDate(order.createdAt)}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-slate-700">
                  {order.items
                    .map((item) => `${item.quantity}x ${item.food_name}`)
                    .join(", ")}
                </p>
                {order.note && (
                  <p className="mt-1 text-xs text-slate-500">Note: {order.note}</p>
                )}
              </div>

              <div className="text-left sm:text-right">
                <p className="text-lg font-bold text-slate-900">
                  {formatPrice(order.total)}
                </p>
                <div className="mt-2 flex gap-2 sm:justify-end">
                  {staff && nextStatus[order.status] && (
                    <button type="button" disabled={busyId === order.id}
                      onClick={() => run(order.id, () => updateOrderStatus(order.id, nextStatus[order.status]))}
                      className="cursor-pointer rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
                      Mark {nextStatus[order.status]}
                    </button>
                  )}
                  {(order.status === "Pending" || (staff && order.status === "Preparing")) && (
                    <button type="button" disabled={busyId === order.id}
                      onClick={() => run(order.id, () => cancelOrder(order.id))}
                      className="cursor-pointer rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 disabled:opacity-50">
                      Cancel order
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </Container>
  );
}
