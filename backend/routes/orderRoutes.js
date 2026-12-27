const router = require('express').Router();
const { getDb } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

const NEXT = { Pending: 'Preparing', Preparing: 'Ready for Pickup', 'Ready for Pickup': 'Completed' };
const CANCELLABLE = ['Pending', 'Preparing'];

function format(row) {
  const items = getDb()
    .prepare('SELECT food_id, food_name, price, quantity FROM order_items WHERE order_id = ?')
    .all(row.order_id);
  return {
    id: row.order_id, studentId: row.student_id, total: row.total, pickupTime: row.pickup_time,
    note: row.note, status: row.status, createdAt: row.created_at, items
  };
}

function find(id) {
  const row = getDb().prepare('SELECT * FROM orders WHERE order_id = ?').get(Number(id) || 0);
  if (!row) throw new AppError('Order not found', 404);
  return row;
}

function setStatus(id, status) {
  getDb().prepare('UPDATE orders SET status = ? WHERE order_id = ?').run(status, id);
  return format(find(id));
}

// Order history: all orders, or one student's with ?student_id=
router.get('/', (req, res) => {
  const { student_id } = req.query;
  const rows = student_id
    ? getDb().prepare('SELECT * FROM orders WHERE student_id = ? ORDER BY order_id DESC').all(String(student_id))
    : getDb().prepare('SELECT * FROM orders ORDER BY order_id DESC').all();
  res.json({ success: true, data: rows.map(format) });
});

router.get('/:id', (req, res) => {
  res.json({ success: true, data: format(find(req.params.id)) });
});

// Create an order. Names and prices come from the database, never from the client.
router.post('/', (req, res) => {
  const { studentId, pickupTime, note = '', items } = req.body || {};
  if (!studentId || !pickupTime || !Array.isArray(items) || items.length === 0) {
    throw new AppError('studentId, pickupTime and at least one item are required', 400);
  }
  const db = getDb();
  const lines = items.map((item) => {
    const quantity = item?.quantity;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      throw new AppError('Quantity must be a whole number from 1 to 50', 400);
    }
    const food = db.prepare('SELECT * FROM food_items WHERE food_id = ?').get(Number(item.food_id) || 0);
    if (!food) throw new AppError('Food item not found', 400);
    if (!food.availability) throw new AppError(`${food.food_name} is sold out`, 409);
    return { ...food, quantity };
  });
  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

  let id;
  db.exec('BEGIN');
  try {
    id = db
      .prepare('INSERT INTO orders (student_id, total, pickup_time, note, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(String(studentId), total, String(pickupTime), String(note).trim().slice(0, 200), new Date().toISOString())
      .lastInsertRowid;
    const add = db.prepare('INSERT INTO order_items (order_id, food_id, food_name, price, quantity) VALUES (?, ?, ?, ?, ?)');
    for (const l of lines) add.run(id, l.food_id, l.food_name, l.price, l.quantity);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  res.status(201).json({ success: true, data: format(find(id)) });
});

// Status moves forward one step at a time
router.patch('/:id/status', (req, res) => {
  const order = find(req.params.id);
  const status = req.body?.status;
  if (!status || NEXT[order.status] !== status) {
    throw new AppError(`Cannot change ${order.status} to ${status}`, 409);
  }
  res.json({ success: true, data: setStatus(order.order_id, status) });
});

// Cancelled orders stay in the history
router.post('/:id/cancel', (req, res) => {
  const order = find(req.params.id);
  if (!CANCELLABLE.includes(order.status)) {
    throw new AppError(`A ${order.status} order cannot be cancelled`, 409);
  }
  res.json({ success: true, data: setStatus(order.order_id, 'Cancelled') });
});

module.exports = router;
