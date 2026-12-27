import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";

export default function Dashboard() {
  const { user, isOwner, isAdmin } = useAuth();
  const { wallet, orders, cartCount } = useCart();

  const activeOrder = orders.find((o) => !["Completed", "Cancelled"].includes(o.status));

  return (
    <Container className="py-8 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Welcome, {user.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <span className="font-semibold capitalize">{user.role}</span> ({user.email})
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button as={Link} to="/menu">
            Browse Menu
          </Button>
          {(isOwner || isAdmin) && (
            <Button as={Link} to="/owner/menu" variant="outline">
              Manage Menu
            </Button>
          )}
          {isAdmin && (
            <Button as={Link} to="/admin" variant="outline">
              Admin Panel
            </Button>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Wallet Balance
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatPrice(wallet.balance)}
          </p>
          <Link to="/wallet" className="mt-2 inline-block text-xs font-semibold text-brand-700 hover:underline">
            Top up wallet →
          </Link>
        </Card>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Active Order
          </p>
          {activeOrder ? (
            <>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                #{activeOrder.id} · {activeOrder.status}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Pickup {activeOrder.pickupTime}
              </p>
            </>
          ) : (
            <p className="mt-2 text-lg font-semibold text-slate-500">No active orders</p>
          )}
        </Card>

        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Items in Cart
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{cartCount}</p>
          <Link to="/cart" className="mt-2 inline-block text-xs font-semibold text-brand-700 hover:underline">
            Go to cart →
          </Link>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
          <Link to="/orders" className="text-sm font-semibold text-brand-700 hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-4 space-y-3">
          {orders.slice(0, 4).map((order) => (
            <div
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Order #{order.id} —{" "}
                  <span className="font-normal text-slate-600">
                    {order.items.map((i) => `${i.quantity}x ${i.food_name}`).join(", ")}
                  </span>
                </p>
                <p className="text-xs text-slate-500">Pickup {order.pickupTime}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone={order.status === "Completed" ? "neutral" : "brand"}>
                  {order.status}
                </Badge>
                <span className="text-sm font-bold text-slate-900">
                  {formatPrice(order.total)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </Container>
  );
}
