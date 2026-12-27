const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const DEFAULT_DB_PATH = path.join(__dirname, '..', 'data', 'campusbite_menu.db');

let dbInstance = null;

/**
 * Resolve and initialize the SQLite database connection.
 * Uses ':memory:' when specified, otherwise ensures parent directory exists.
 * @param {string} [dbPath]
 * @returns {DatabaseSync}
 */
function initDatabase(dbPath = process.env.DB_PATH || DEFAULT_DB_PATH) {
  if (dbInstance) {
    return dbInstance;
  }

  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  dbInstance = new DatabaseSync(dbPath);
  dbInstance.exec('PRAGMA foreign_keys = ON;');

  dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      category_id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_name TEXT NOT NULL UNIQUE COLLATE NOCASE,
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS food_items (
      food_id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      food_name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price REAL NOT NULL CHECK (price > 0),
      image TEXT NOT NULL DEFAULT '',
      prep_time TEXT NOT NULL DEFAULT '~10 min',
      availability INTEGER NOT NULL DEFAULT 1 CHECK (availability IN (0, 1)),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(category_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      order_id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      total REAL NOT NULL,
      pickup_time TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS order_items (
      order_id INTEGER NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
      food_id INTEGER NOT NULL,
      food_name TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0)
    );
  `);

  return dbInstance;
}

/**
 * Return the active database instance, initializing it if needed.
 * @returns {DatabaseSync}
 */
function getDb() {
  if (!dbInstance) {
    return initDatabase();
  }
  return dbInstance;
}

/**
 * Seed default categories and food items matching the CampusBite frontend
 * when the categories table is empty.
 */
function seedDatabase() {
  const db = getDb();
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if (count > 0) {
    return;
  }

  const insertCategory = db.prepare(
    'INSERT INTO categories (category_name, description) VALUES (?, ?)'
  );
  const snacksId = insertCategory.run('Snacks', 'Quick bites and light snacks').lastInsertRowid;
  const mealsId = insertCategory.run('Meals', 'Full meals and rice or noodle bowls').lastInsertRowid;
  const drinksId = insertCategory.run('Drinks', 'Refreshing cold and hot beverages').lastInsertRowid;

  const insertFood = db.prepare(`
    INSERT INTO food_items (category_id, food_name, description, price, image, prep_time, availability)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const sampleItems = [
    [snacksId, 'Chicken Burger', 'Grilled chicken patty with fresh lettuce and sauce', 350, '', '~10 min', 1],
    [mealsId, 'Veg Fried Rice', 'Stir-fried rice with seasonal vegetables', 400, '', '~12 min', 1],
    [drinksId, 'Iced Tea', 'Chilled lemon iced tea', 150, '', '~3 min', 0],
    [snacksId, 'Samosa', 'Crispy spiced potato pastry', 80, '', '~5 min', 1],
    [snacksId, 'Chicken Momo', 'Steamed dumplings served with spicy achar', 220, '', '~12 min', 1],
    [mealsId, 'Chowmein', 'Wok-tossed noodles with vegetables', 250, '', '~10 min', 1],
    [drinksId, 'Lemon Soda', 'Freshly squeezed lemon with sparkling soda', 100, '', '~3 min', 1],
    [snacksId, 'Veg Sandwich', 'Toasted sandwich with fresh veggies and cheese', 180, '', '~8 min', 1]
  ];

  for (const item of sampleItems) {
    insertFood.run(...item);
  }
}

/**
 * Close the active database connection and reset the singleton reference.
 */
function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

module.exports = {
  initDatabase,
  getDb,
  seedDatabase,
  closeDatabase
};
