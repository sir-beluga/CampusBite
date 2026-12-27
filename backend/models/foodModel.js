const { getDb } = require('../config/database');

const BASE_SELECT = `
  SELECT
    f.food_id,
    f.category_id,
    c.category_name,
    f.food_name,
    f.description,
    f.price,
    f.image,
    f.prep_time,
    f.availability,
    f.created_at,
    f.updated_at
  FROM food_items f
  INNER JOIN categories c ON c.category_id = f.category_id
`;

/**
 * Normalize SQLite integer availability (0/1) into a JS boolean.
 */
function formatFoodRow(row) {
  if (!row) return null;
  return {
    ...row,
    availability: Boolean(row.availability)
  };
}

/**
 * Retrieve all food items with optional filtering by category_id, category name,
 * availability, and search query.
 */
function findAll({ category_id, category, available, search } = {}) {
  const db = getDb();
  const conditions = [];
  const params = [];

  if (category_id !== undefined) {
    conditions.push('f.category_id = ?');
    params.push(Number(category_id));
  }

  if (category) {
    conditions.push('LOWER(c.category_name) = LOWER(?)');
    params.push(String(category).trim());
  }

  if (available !== undefined) {
    conditions.push('f.availability = ?');
    params.push(available ? 1 : 0);
  }

  if (search) {
    conditions.push('(LOWER(f.food_name) LIKE LOWER(?) OR LOWER(c.category_name) LIKE LOWER(?))');
    const pattern = `%${String(search).trim()}%`;
    params.push(pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db.prepare(`${BASE_SELECT} ${whereClause} ORDER BY f.food_id ASC`).all(...params);
  return rows.map(formatFoodRow);
}

/**
 * Find a single food item by ID, joined with its category_name.
 * @param {number} id
 */
function findById(id) {
  const db = getDb();
  const row = db.prepare(`${BASE_SELECT} WHERE f.food_id = ?`).get(id);
  return formatFoodRow(row);
}

/**
 * Create a new food item and return the created record.
 */
function create({
  category_id,
  food_name,
  description = '',
  price,
  image = '',
  prep_time = '~10 min',
  availability = true
}) {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO food_items (category_id, food_name, description, price, image, prep_time, availability)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    Number(category_id),
    food_name.trim(),
    description.trim(),
    Number(price),
    image.trim(),
    prep_time.trim(),
    availability ? 1 : 0
  );

  return findById(Number(result.lastInsertRowid));
}

/**
 * Update an existing food item by ID and return the updated record.
 */
function update(id, fields) {
  const existing = findById(id);
  if (!existing) {
    return null;
  }

  const nextCategoryId = fields.category_id !== undefined ? Number(fields.category_id) : existing.category_id;
  const nextName = fields.food_name !== undefined ? fields.food_name.trim() : existing.food_name;
  const nextDescription = fields.description !== undefined ? fields.description.trim() : existing.description;
  const nextPrice = fields.price !== undefined ? Number(fields.price) : existing.price;
  const nextImage = fields.image !== undefined ? fields.image.trim() : existing.image;
  const nextPrepTime = fields.prep_time !== undefined ? fields.prep_time.trim() : existing.prep_time;
  const nextAvailability = fields.availability !== undefined ? Boolean(fields.availability) : existing.availability;

  const db = getDb();
  db.prepare(`
    UPDATE food_items
    SET
      category_id = ?,
      food_name = ?,
      description = ?,
      price = ?,
      image = ?,
      prep_time = ?,
      availability = ?,
      updated_at = datetime('now')
    WHERE food_id = ?
  `).run(
    nextCategoryId,
    nextName,
    nextDescription,
    nextPrice,
    nextImage,
    nextPrepTime,
    nextAvailability ? 1 : 0,
    id
  );

  return findById(id);
}

/**
 * Update only the price of a food item.
 */
function updatePrice(id, price) {
  const db = getDb();
  const result = db.prepare(`
    UPDATE food_items
    SET price = ?, updated_at = datetime('now')
    WHERE food_id = ?
  `).run(Number(price), id);

  if (result.changes === 0) {
    return null;
  }
  return findById(id);
}

/**
 * Update or toggle the availability of a food item.
 */
function updateAvailability(id, availability) {
  const existing = findById(id);
  if (!existing) {
    return null;
  }

  const nextAvailability = availability !== undefined ? Boolean(availability) : !existing.availability;
  const db = getDb();
  db.prepare(`
    UPDATE food_items
    SET availability = ?, updated_at = datetime('now')
    WHERE food_id = ?
  `).run(nextAvailability ? 1 : 0, id);

  return findById(id);
}

/**
 * Delete a food item by ID. Returns true if a row was deleted.
 * @param {number} id
 */
function remove(id) {
  const db = getDb();
  const result = db.prepare('DELETE FROM food_items WHERE food_id = ?').run(id);
  return result.changes > 0;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  updatePrice,
  updateAvailability,
  remove
};
