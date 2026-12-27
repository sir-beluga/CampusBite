import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import CategoryFilter from "../components/menu/CategoryFilter";
import FoodCard from "../components/menu/FoodCard";
import { useCart } from "../hooks/useCart";
import { useDebounce } from "../hooks/useDebounce";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_FOODS,
  fetchCategories,
  fetchFoods,
} from "../api/menu";
import { formatPrice } from "../utils/format";

export default function Menu() {
  const { cart, cartCount, cartTotal, addItem, updateQuantity } = useCart();
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [foods, setFoods] = useState(FALLBACK_FOODS);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [offlineNotice, setOfflineNotice] = useState(false);

  const debouncedSearch = useDebounce(search, 200);

  useEffect(() => {
    let active = true;
    Promise.all([fetchCategories(), fetchFoods()])
      .then(([cats, items]) => {
        if (!active) return;
        setCategories(cats);
        setFoods(items);
        setOfflineNotice(false);
      })
      .catch(() => {
        if (!active) return;
        setCategories(FALLBACK_CATEGORIES);
        setFoods(FALLBACK_FOODS);
        setOfflineNotice(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleFoods = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return foods.filter((food) => {
      const matchesCat =
        selectedCategory === "All" || food.category_name === selectedCategory;
      const matchesQuery =
        !q ||
        food.food_name.toLowerCase().includes(q) ||
        food.category_name.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [foods, selectedCategory, debouncedSearch]);

  function getQuantity(foodId) {
    return cart.find((item) => item.food_id === foodId)?.quantity || 0;
  }

  return (
    <Container className="py-8 sm:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Menu Catalog
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse available cafeteria items and add them to your pre-order cart.
          </p>
        </div>
        <Button as={Link} to="/cart" variant="outline">
          View Cart ({cartCount})
        </Button>
      </div>

      {offlineNotice && (
        <div className="mt-4">
          <Alert type="info">
            Showing sample menu data. Start the Food Menu backend on port 5000 for live database sync.
          </Alert>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full lg:max-w-xs">
          <Input
            id="food-search"
            type="search"
            placeholder="Search food..."
            aria-label="Search food"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <CategoryFilter
          categories={categories}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-slate-600">Loading menu...</p>
      ) : visibleFoods.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-semibold text-slate-700">No food matches your search.</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or selecting a different category.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleFoods.map((food) => (
            <FoodCard
              key={food.food_id}
              food={food}
              quantity={getQuantity(food.food_id)}
              onAdd={addItem}
              onStep={updateQuantity}
            />
          ))}
        </div>
      )}

      {cartCount > 0 && (
        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-xl border border-brand-200 bg-brand-50 p-4 sm:flex-row">
          <p className="text-sm font-semibold text-slate-800">
            Cart: {cartCount} {cartCount === 1 ? "item" : "items"} —{" "}
            <span className="text-brand-700">{formatPrice(cartTotal)}</span>
          </p>
          <Button as={Link} to="/cart">
            Proceed to Cart
          </Button>
        </div>
      )}
    </Container>
  );
}
