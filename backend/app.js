const express = require('express');
const cors = require('cors');
const categoryRoutes = require('./routes/categoryRoutes');
const foodRoutes = require('./routes/foodRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    module: 'food-menu'
  });
});

app.use('/api/categories', categoryRoutes);
app.use('/api/foods', foodRoutes);

app.use('/api/orders', require('./routes/orderRoutes'));

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
