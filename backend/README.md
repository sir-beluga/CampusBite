# CampusBite – Food Menu Management Backend

Node.js + Express.js REST API module for managing cafeteria food categories, menu items, prices, and availability in CampusBite.

- **Assigned Student:** Kaushal Pandey
- **Module:** Food Menu Management
- **Database:** SQLite (`node:sqlite`, relational schema aligned with the CampusBite ER diagram)

## Folder Structure

```text
backend/food-menu/
├── config/
│   └── database.js          # SQLite connection, schema initialization, and seed helper
├── controllers/
│   ├── categoryController.js
│   └── foodController.js
├── middleware/
│   ├── errorHandler.js      # Centralized error and 404 handlers
│   └── validate.js          # Request param and body validation middleware
├── models/
│   ├── categoryModel.js
│   └── foodModel.js
├── routes/
│   ├── categoryRoutes.js
│   └── foodRoutes.js
├── tests/
│   ├── category.test.js
│   └── food.test.js
├── app.js                   # Express app configuration
├── server.js                # HTTP server entry point
├── package.json
└── README.md
```

## Setup & Running

**Prerequisites:** Node.js v22+ (tested on v24.21.0).

```bash
cd backend/food-menu
npm install
npm start
```

The server starts on `http://localhost:5000` (configurable via `PORT` environment variable) and automatically initializes and seeds the SQLite database (`backend/food-menu/data/campusbite_menu.db`, configurable via `DB_PATH`).

Run in watch mode during development:

```bash
npm run dev
```

Run automated tests:

```bash
npm test
```

## Database Models

### `categories`

| Column | Type | Constraints |
| --- | --- | --- |
| `category_id` | INTEGER | Primary Key, Auto Increment |
| `category_name` | TEXT | Not Null, Unique (case-insensitive) |
| `description` | TEXT | Default `''` |
| `created_at` | TEXT | Default UTC timestamp |
| `updated_at` | TEXT | Default UTC timestamp |

### `food_items`

| Column | Type | Constraints |
| --- | --- | --- |
| `food_id` | INTEGER | Primary Key, Auto Increment |
| `category_id` | INTEGER | Not Null, Foreign Key → `categories(category_id)` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`) |
| `food_name` | TEXT | Not Null |
| `description` | TEXT | Default `''` |
| `price` | REAL | Not Null, `CHECK (price > 0)` |
| `image` | TEXT | Default `''` |
| `prep_time` | TEXT | Default `'~10 min'` |
| `availability` | INTEGER | `0` or `1` (serialized as boolean) |
| `created_at` | TEXT | Default UTC timestamp |
| `updated_at` | TEXT | Default UTC timestamp |

## API Endpoints

### Health

- `GET /api/health` – Service health check.

### Categories (`/api/categories`)

- `GET /api/categories` – List all categories with `item_count`.
- `GET /api/categories/:id` – Get a single category by ID.
- `POST /api/categories` – Create a category (`{ category_name, description? }`).
- `PUT /api/categories/:id` – Update a category (`{ category_name?, description? }`).
- `DELETE /api/categories/:id` – Delete a category (returns `409` if food items are still linked).

### Food Items (`/api/foods`)

- `GET /api/foods` – List food items. Optional query filters: `category_id`, `category`, `available` (`true`/`false`), `search`.
- `GET /api/foods/:id` – Get a single food item by ID.
- `POST /api/foods` – Create a food item (`{ category_id, food_name, price, description?, image?, prep_time?, availability? }`).
- `PUT /api/foods/:id` – Update a food item.
- `PATCH /api/foods/:id/price` – Update only the price (`{ price }`).
- `PATCH /api/foods/:id/availability` – Set availability (`{ availability: boolean }`) or toggle if body is omitted.
- `DELETE /api/foods/:id` – Delete a food item.
