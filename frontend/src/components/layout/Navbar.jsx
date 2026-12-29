import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import Avatar from "../ui/Avatar";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";

const guestLinks = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how" },
  { label: "Menu", to: "/menu" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout, isAdmin, isOwner } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  function closeMenu() {
    setOpen(false);
  }

  async function handleLogout() {
    await logout();
    closeMenu();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link to="/" className="text-xl font-bold tracking-tight text-brand-600">
          CampusBite
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {!user ? (
            guestLinks.map((link) =>
              link.to ? (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-sm font-medium text-slate-600 hover:text-brand-600"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-slate-600 hover:text-brand-600"
                >
                  {link.label}
                </a>
              )
            )
          ) : (
            <>
              <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-brand-600">
                Dashboard
              </Link>
              <Link to="/menu" className="text-sm font-medium text-slate-600 hover:text-brand-600">
                Menu
              </Link>
              <Link to="/orders" className="text-sm font-medium text-slate-600 hover:text-brand-600">
                My Orders
              </Link>
              <Link to="/wallet" className="text-sm font-medium text-slate-600 hover:text-brand-600">
                Wallet
              </Link>
              <Link to="/support" className="text-sm font-medium text-slate-600 hover:text-brand-600">
                Support
              </Link>
              {(isOwner || isAdmin) && (
                <>
                  <Link to="/owner" className="text-sm font-medium text-slate-600 hover:text-brand-600">
                    Owner Portal
                  </Link>
                  <Link to="/owner/menu" className="text-sm font-medium text-slate-600 hover:text-brand-600">
                    Manage Menu
                  </Link>
                </>
              )}
              {isAdmin && (
                <Link to="/admin" className="text-sm font-medium text-slate-600 hover:text-brand-600">
                  Admin
                </Link>
              )}
            </>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button as={Link} to="/cart" variant="ghost" className="relative">
            Cart{cartCount > 0 ? ` (${cartCount})` : ""}
          </Button>
          {user ? (
            <>
              <div className="flex items-center gap-2">
                <Avatar user={user} size="sm" />
                <div className="text-left leading-tight">
                  <p className="text-xs font-semibold text-slate-800">{user.name}</p>
                  <p className="text-[11px] capitalize text-slate-500">{user.role}</p>
                </div>
              </div>
              <Button variant="outline" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost">
                Log in
              </Button>
              <Button as={Link} to="/register">
                Get started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="min-h-10 rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {!user ? (
              guestLinks.map((link) =>
                link.to ? (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={closeMenu}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {link.label}
                  </a>
                )
              )
            ) : (
              <>
                <Link to="/dashboard" onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  Dashboard
                </Link>
                <Link to="/menu" onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  Menu
                </Link>
                <Link to="/orders" onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  My Orders
                </Link>
                <Link to="/wallet" onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  Wallet
                </Link>
                <Link to="/support" onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  Support
                </Link>
                {(isOwner || isAdmin) && (
                  <>
                    <Link to="/owner" onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
                      Owner Portal
                    </Link>
                    <Link to="/owner/menu" onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
                      Manage Menu
                    </Link>
                  </>
                )}
                {isAdmin && (
                  <Link to="/admin" onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
                    Admin
                  </Link>
                )}
              </>
            )}

            <Link to="/cart" onClick={closeMenu} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Cart ({cartCount})
            </Link>

            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
              {user ? (
                <Button variant="outline" onClick={handleLogout}>
                  Log out
                </Button>
              ) : (
                <>
                  <Button as={Link} to="/login" variant="outline" onClick={closeMenu}>
                    Log in
                  </Button>
                  <Button as={Link} to="/register" onClick={closeMenu}>
                    Get started
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
