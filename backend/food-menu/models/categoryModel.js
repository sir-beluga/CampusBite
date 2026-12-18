const { getDb } = require('../config/database');

/**
 * Retrieve all categories ordered by category_id, including item count per category.
 */
function findAll() {
  const db = getDb();
  return db.prepare(`
    SELECT
      c.category_id,
      c.category_name,
      c.description,
      c.created_at,
      c.updated_at,
      COUNT(f.food_id) AS item_count
    FROM categories c
    LEFT JOIN food_items f ON f.category_id = c.category_id
    GROUP BY c.category_id
    ORDER BY c.category_id ASC
  `).all();
}

/**
 * Find a single category by its primary key.
 * @param {number} id
 */
function findById(id) {
  const db = getDb();
  return db.prepare(`
    SELECT category_id, category_name, description, created_at, updated_at
    FROM categories
    WHERE category_id = ?
  `).get(id) || null;
}

/**
 * Find a category by name (case-insensitive via NOCASE collation).
 * @param {string} name
 */
function findByName(name) {
  const db = getDb();
  return db.prepare(`
    SELECT category_id, category_name, description, created_at, updated_at
    FROM categories
    WHERE category_name = ?
  `).get(name.trim()) || null;
}

/**
 * Create a new category and return the created record.
 */
function create({ category_name, description = '' }) {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO categories (category_name, description)
    VALUES (?, ?)
  `).run(category_name.trim(), description.trim());

  return findById(Number(result.lastInsertRowid));
}

/**
 * Update an existing category by ID and return the updated record.
 */
function update(id, { category_name, description }) {
  const existing = findById(id);
  if (!existing) {
    return null;
  }

  const nextName = category_name !== undefined ? category_name.trim() : existing.category_name;
  const nextDescription = description !== undefined ? description.trim() : existing.description;

  const db = getDb();
  db.prepare(`
    UPDATE categories
    SET category_name = ?, description = ?, updated_at = datetime('now')
    WHERE category_id = ?
  `).run(nextName, nextDescription, id);

  return findById(id);
}

/**
 * Count how many food items belong to a category.
 * @param {number} id
 */
function countFoodItems(id) {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) AS count FROM food_items WHERE category_id = ?').get(id);
  return row ? row.count : 0;
}

/**
 * Delete a category by ID. Returns true if a row was deleted.
 * @param {number} id
 */
function remove(id) {
  const db = getDb();
  const result = db.prepare('DELETE FROM categories WHERE category_id = ?').run(id);
  return result.changes > 0;
}

module.exports = {
  findAll,
  findById,
  findByName,
  create,
  update,
  countFoodItems,
  remove
};
