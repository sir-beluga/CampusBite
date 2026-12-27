import { api } from "./client";

export const FALLBACK_CATEGORIES = [
  { category_id: 1, category_name: "Snacks", description: "Quick bites and light snacks", item_count: 4 },
  { category_id: 2, category_name: "Meals", description: "Full meals and rice or noodle bowls", item_count: 2 },
  { category_id: 3, category_name: "Drinks", description: "Refreshing cold and hot beverages", item_count: 2 },
];

export const FALLBACK_FOODS = [
  {
    food_id: 1,
    category_id: 1,
    category_name: "Snacks",
    food_name: "Chicken Burger",
    description: "Grilled chicken patty with fresh lettuce and sauce",
    price: 350,
    prep_time: "~10 min",
    availability: true,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
  },
  {
    food_id: 2,
    category_id: 2,
    category_name: "Meals",
    food_name: "Veg Fried Rice",
    description: "Stir-fried rice with seasonal vegetables",
    price: 400,
    prep_time: "~12 min",
    availability: true,
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80",
  },
  {
    food_id: 3,
    category_id: 3,
    category_name: "Drinks",
    food_name: "Iced Tea",
    description: "Chilled lemon iced tea",
    price: 150,
    prep_time: "~3 min",
    availability: false,
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&h=400&q=80",
  },
  {
    food_id: 4,
    category_id: 1,
    category_name: "Snacks",
    food_name: "Samosa",
    description: "Crispy spiced potato pastry",
    price: 80,
    prep_time: "~5 min",
    availability: true,
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
  },
  {
    food_id: 5,
    category_id: 1,
    category_name: "Snacks",
    food_name: "Chicken Momo",
    description: "Steamed dumplings served with spicy achar",
    price: 220,
    prep_time: "~12 min",
    availability: true,
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80",
  },
  {
    food_id: 6,
    category_id: 2,
    category_name: "Meals",
    food_name: "Chowmein",
    description: "Wok-tossed noodles with vegetables",
    price: 250,
    prep_time: "~10 min",
    availability: true,
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80",
  },
  {
    food_id: 7,
    category_id: 3,
    category_name: "Drinks",
    food_name: "Lemon Soda",
    description: "Freshly squeezed lemon with sparkling soda",
    price: 100,
    prep_time: "~3 min",
    availability: true,
    image: "https://images.unsplash.com/photo-1585422394134-281cb73c35db?auto=format&fit=crop&w=800&h=400&q=80",
  },
  {
    food_id: 8,
    category_id: 1,
    category_name: "Snacks",
    food_name: "Veg Sandwich",
    description: "Toasted sandwich with fresh veggies and cheese",
    price: 180,
    prep_time: "~8 min",
    availability: true,
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80",
  },
];

export async function fetchCategories() {
  const res = await api("/categories");
  return res.data || [];
}

export async function createCategory(payload) {
  const res = await api("/categories", { method: "POST", body: payload });
  return res.data;
}

export async function deleteCategory(id) {
  return api(`/categories/${id}`, { method: "DELETE" });
}

export async function fetchFoods(params = {}) {
  const query = new URLSearchParams();
  if (params.category && params.category !== "All") query.set("category", params.category);
  if (params.search) query.set("search", params.search);
  if (params.available !== undefined) query.set("available", String(params.available));
  const qs = query.toString();
  const res = await api(`/foods${qs ? `?${qs}` : ""}`);
  return res.data || [];
}

export async function createFood(payload) {
  const res = await api("/foods", { method: "POST", body: payload });
  return res.data;
}

export async function updateFood(id, payload) {
  const res = await api(`/foods/${id}`, { method: "PUT", body: payload });
  return res.data;
}

export async function toggleFoodAvailability(id, availability) {
  const res = await api(`/foods/${id}/availability`, {
    method: "PATCH",
    body: availability !== undefined ? { availability } : {},
  });
  return res.data;
}

export async function deleteFood(id) {
  return api(`/foods/${id}`, { method: "DELETE" });
}
