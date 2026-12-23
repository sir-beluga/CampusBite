import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import {
  FALLBACK_CATEGORIES,
  FALLBACK_FOODS,
  createCategory,
  createFood,
  deleteCategory,
  deleteFood,
  fetchCategories,
  fetchFoods,
  toggleFoodAvailability,
  updateFood,
} from "../api/menu";
import { formatPrice } from "../utils/format";
import { validateFoodItem } from "../utils/validators";

const emptyForm = {
  food_id: null,
  food_name: "",
  category_id: "",
  price: "",
  prep_time: "~10 min",
  description: "",
  availability: true,
};

export default function OwnerMenu() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [foods, setFoods] = useState(FALLBACK_FOODS);
  const [form, setForm] = useState(emptyForm);
  const [newCategory, setNewCategory] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "success", text: "" });
  const [offlineMode, setOfflineMode] = useState(false);

  useEffect(() => {
    Promise.all([fetchCategories(), fetchFoods()])
      .then(([cats, items]) => {
        setCategories(cats);
        setFoods(items);
        if (cats.length > 0) {
          setForm((prev) => ({
            ...prev,
            category_id: prev.category_id || String(cats[0].category_id),
          }));
        }
      })
      .catch(() => {
        setOfflineMode(true);
        setForm((prev) => ({
          ...prev,
          category_id: String(FALLBACK_CATEGORIES[0].category_id),
        }));
      });
  }, []);

  function resetForm() {
    setForm({
      ...emptyForm,
      category_id: categories[0] ? String(categories[0].category_id) : "",
    });
    setErrors({});
  }

  async function handleSaveFood(e) {
    e.preventDefault();
    const nextErrors = validateFoodItem(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      food_name: form.food_name.trim(),
      category_id: Number(form.category_id),
      price: Number(form.price),
      prep_time: form.prep_time.trim() || "~10 min",
      description: form.description.trim(),
      availability: Boolean(form.availability),
    };

    if (offlineMode) {
      const cat = categories.find((c) => c.category_id === payload.category_id);
      if (form.food_id) {
        setFoods((prev) =>
          prev.map((item) =>
            item.food_id === form.food_id
              ? { ...item, ...payload, category_name: cat?.category_name || item.category_name }
              : item
          )
        );
        setStatus({ type: "success", text: `${payload.food_name} updated locally.` });
      } else {
        const created = {
          ...payload,
          food_id: Date.now(),
          category_name: cat?.category_name || "Snacks",
        };
        setFoods((prev) => [...prev, created]);
        setStatus({ type: "success", text: `${payload.food_name} added locally.` });
      }
      resetForm();
      return;
    }

    try {
      if (form.food_id) {
        const updated = await updateFood(form.food_id, payload);
        setFoods((prev) =>
          prev.map((item) => (item.food_id === updated.food_id ? updated : item))
        );
        setStatus({ type: "success", text: `${updated.food_name} updated.` });
      } else {
        const created = await createFood(payload);
        setFoods((prev) => [...prev, created]);
        setStatus({ type: "success", text: `${created.food_name} added to menu.` });
      }
      resetForm();
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    }
  }

  async function handleToggle(item) {
    if (offlineMode) {
      setFoods((prev) =>
        prev.map((f) =>
          f.food_id === item.food_id ? { ...f, availability: !f.availability } : f
        )
      );
      return;
    }
    try {
      const updated = await toggleFoodAvailability(item.food_id, !item.availability);
      setFoods((prev) =>
        prev.map((f) => (f.food_id === updated.food_id ? updated : f))
      );
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    }
  }

  async function handleDeleteFood(item) {
    if (offlineMode) {
      setFoods((prev) => prev.filter((f) => f.food_id !== item.food_id));
      setStatus({ type: "success", text: `${item.food_name} removed.` });
      return;
    }
    try {
      await deleteFood(item.food_id);
      setFoods((prev) => prev.filter((f) => f.food_id !== item.food_id));
      setStatus({ type: "success", text: `${item.food_name} removed.` });
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    }
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (offlineMode) {
      setCategories((prev) => [
        ...prev,
        { category_id: Date.now(), category_name: trimmed, description: "" },
      ]);
      setNewCategory("");
      return;
    }
    try {
      const created = await createCategory({ category_name: trimmed });
      setCategories((prev) => [...prev, created]);
      setNewCategory("");
      setStatus({ type: "success", text: `Category "${created.category_name}" added.` });
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    }
  }

  async function handleDeleteCategory(cat) {
    if (offlineMode) {
      setCategories((prev) => prev.filter((c) => c.category_id !== cat.category_id));
      return;
    }
    try {
      await deleteCategory(cat.category_id);
      setCategories((prev) => prev.filter((c) => c.category_id !== cat.category_id));
      setStatus({ type: "success", text: `Category "${cat.category_name}" deleted.` });
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    }
  }

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
        Menu Management
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Add, edit, remove, and toggle availability of cafeteria food items and categories.
      </p>

      {offlineMode && (
        <div className="mt-4">
          <Alert type="info">
            Backend API not detected on port 5000. Changes are running in local preview mode.
          </Alert>
        </div>
      )}

      {status.text && (
        <div className="mt-4">
          <Alert type={status.type}>{status.text}</Alert>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Food Items</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Item</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Price</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {foods.map((item) => (
                  <tr key={item.food_id}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900">
                      {item.food_name}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600">{item.category_name}</td>
                    <td className="py-2.5 pr-4 font-medium">{formatPrice(item.price)}</td>
                    <td className="py-2.5 pr-4">
                      <button
                        type="button"
                        onClick={() => handleToggle(item)}
                        className="cursor-pointer"
                      >
                        <Badge tone={item.availability ? "success" : "danger"}>
                          {item.availability ? "Available" : "Unavailable"}
                        </Badge>
                      </button>
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              food_id: item.food_id,
                              food_name: item.food_name,
                              category_id: String(item.category_id),
                              price: String(item.price),
                              prep_time: item.prep_time || "~10 min",
                              description: item.description || "",
                              availability: item.availability,
                            })
                          }
                          className="cursor-pointer text-xs font-semibold text-brand-700 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFood(item)}
                          className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-bold text-slate-900">
              {form.food_id ? "Edit Food Item" : "Add Food Item"}
            </h2>
            <form onSubmit={handleSaveFood} className="mt-4 flex flex-col gap-3">
              <Input
                id="food_name"
                label="Item name"
                value={form.food_name}
                onChange={(e) => setForm({ ...form, food_name: e.target.value })}
                error={errors.food_name}
              />
              <div className="flex flex-col gap-1.5">
                <label htmlFor="category_id" className="text-sm font-medium text-slate-700">
                  Category
                </label>
                <select
                  id="category_id"
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                >
                  {categories.map((cat) => (
                    <option key={cat.category_id} value={cat.category_id}>
                      {cat.category_name}
                    </option>
                  ))}
                </select>
                {errors.category_id && (
                  <p className="text-sm text-red-600">{errors.category_id}</p>
                )}
              </div>
              <Input
                id="price"
                type="number"
                min="1"
                step="0.01"
                label="Price (Rs)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                error={errors.price}
              />
              <Input
                id="prep_time"
                label="Prep time"
                value={form.prep_time}
                onChange={(e) => setForm({ ...form, prep_time: e.target.value })}
              />
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.availability}
                  onChange={(e) => setForm({ ...form, availability: e.target.checked })}
                />
                Available for ordering
              </label>
              <div className="flex gap-2 pt-2">
                <Button type="submit" className="flex-1">
                  {form.food_id ? "Save Changes" : "Add Item"}
                </Button>
                {form.food_id && (
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-slate-900">Categories</h2>
            <form onSubmit={handleAddCategory} className="mt-3 flex gap-2">
              <input
                type="text"
                placeholder="New category..."
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="min-h-10 flex-1 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-brand-600"
              />
              <Button type="submit">Add</Button>
            </form>
            <ul className="mt-3 space-y-2">
              {categories.map((cat) => (
                <li
                  key={cat.category_id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"
                >
                  <span className="font-medium text-slate-800">{cat.category_name}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </Container>
  );
}
