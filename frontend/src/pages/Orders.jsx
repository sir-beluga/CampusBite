import { useState } from "react";
import { useLocation } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Alert from "../components/ui/Alert";
import { useCart } from "../hooks/useCart";
import { formatDate, formatPrice } from "../utils/format";

const statusTone = {
  Pending: "warning",
  Preparing: "brand",
  "Ready for Pickup": "success",
  Completed: "neutral",
};

const tabs = ["All", "Pending", "Preparing", "Ready for Pickup", "Completed"];

export default function Orders() {
  const { orders } = useCart();
  const location = useLocation();
  const [filter, setFilter] = useState("All");

  const visibleOrders =
    filter === "All"
      ? orders
      : orders.filter((order) => order.status === filter);

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">My Orders</h1>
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
                {order.status !== "Completed" && (
                  <p className="text-xs font-medium text-brand-700">
                    Est. {order.etaMinutes || 10} min
                  </p>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </Container>
  );
}
