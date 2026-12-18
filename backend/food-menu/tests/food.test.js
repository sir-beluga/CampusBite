const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../app');
const { initDatabase, closeDatabase } = require('../config/database');

describe('Food Item API', () => {
  let snacksId;
  let drinksId;

  beforeEach(async () => {
    closeDatabase();
    initDatabase(':memory:');

    const snacksRes = await request(app)
      .post('/api/categories')
      .send({ category_name: 'Snacks' });
    snacksId = snacksRes.body.data.category_id;

    const drinksRes = await request(app)
      .post('/api/categories')
      .send({ category_name: 'Drinks' });
    drinksId = drinksRes.body.data.category_id;
  });

  afterEach(() => {
    closeDatabase();
  });

  it('POST /api/foods creates a food item linked to a category', async () => {
    const res = await request(app).post('/api/foods').send({
      category_id: snacksId,
      food_name: 'Chicken Burger',
      description: 'Grilled burger',
      price: 350,
      prep_time: '~10 min',
      availability: true
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.food_name, 'Chicken Burger');
    assert.equal(res.body.data.category_name, 'Snacks');
    assert.equal(res.body.data.price, 350);
    assert.equal(res.body.data.availability, true);
  });

  it('POST /api/foods rejects invalid data and missing categories', async () => {
    const invalidPrice = await request(app).post('/api/foods').send({
      category_id: snacksId,
      food_name: 'Samosa',
      price: -10
    });
    assert.equal(invalidPrice.status, 400);

    const missingCat = await request(app).post('/api/foods').send({
      category_id: 999,
      food_name: 'Samosa',
      price: 80
    });
    assert.equal(missingCat.status, 404);
  });

  it('GET /api/foods supports filtering by category, availability, and search', async () => {
    await request(app).post('/api/foods').send({
      category_id: snacksId,
      food_name: 'Chicken Burger',
      price: 350,
      availability: true
    });
    await request(app).post('/api/foods').send({
      category_id: drinksId,
      food_name: 'Iced Tea',
      price: 150,
      availability: false
    });

    const allRes = await request(app).get('/api/foods');
    assert.equal(allRes.status, 200);
    assert.equal(allRes.body.count, 2);

    const catRes = await request(app).get('/api/foods?category=Drinks');
    assert.equal(catRes.status, 200);
    assert.equal(catRes.body.count, 1);
    assert.equal(catRes.body.data[0].food_name, 'Iced Tea');

    const availRes = await request(app).get('/api/foods?available=true');
    assert.equal(availRes.status, 200);
    assert.equal(availRes.body.count, 1);
    assert.equal(availRes.body.data[0].food_name, 'Chicken Burger');

    const searchRes = await request(app).get('/api/foods?search=burger');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.count, 1);
  });

  it('PUT /api/foods/:id updates food item details', async () => {
    const created = await request(app).post('/api/foods').send({
      category_id: snacksId,
      food_name: 'Veg Burger',
      price: 250
    });
    const foodId = created.body.data.food_id;

    const updated = await request(app).put(`/api/foods/${foodId}`).send({
      food_name: 'Cheese Burger',
      category_id: snacksId,
      price: 300,
      availability: false
    });

    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.food_name, 'Cheese Burger');
    assert.equal(updated.body.data.price, 300);
    assert.equal(updated.body.data.availability, false);
  });

  it('PATCH /api/foods/:id/price updates food price and validates positive numbers', async () => {
    const created = await request(app).post('/api/foods').send({
      category_id: snacksId,
      food_name: 'Samosa',
      price: 80
    });
    const foodId = created.body.data.food_id;

    const badPrice = await request(app)
      .patch(`/api/foods/${foodId}/price`)
      .send({ price: 0 });
    assert.equal(badPrice.status, 400);

    const updated = await request(app)
      .patch(`/api/foods/${foodId}/price`)
      .send({ price: 95 });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.price, 95);
  });

  it('PATCH /api/foods/:id/availability sets and toggles availability', async () => {
    const created = await request(app).post('/api/foods').send({
      category_id: drinksId,
      food_name: 'Lemon Soda',
      price: 100,
      availability: true
    });
    const foodId = created.body.data.food_id;

    const setFalse = await request(app)
      .patch(`/api/foods/${foodId}/availability`)
      .send({ availability: false });
    assert.equal(setFalse.status, 200);
    assert.equal(setFalse.body.data.availability, false);

    const toggled = await request(app)
      .patch(`/api/foods/${foodId}/availability`)
      .send({});
    assert.equal(toggled.status, 200);
    assert.equal(toggled.body.data.availability, true);
  });

  it('DELETE /api/foods/:id removes a food item', async () => {
    const created = await request(app).post('/api/foods').send({
      category_id: snacksId,
      food_name: 'Veg Sandwich',
      price: 180
    });
    const foodId = created.body.data.food_id;

    const delRes = await request(app).delete(`/api/foods/${foodId}`);
    assert.equal(delRes.status, 200);

    const getRes = await request(app).get(`/api/foods/${foodId}`);
    assert.equal(getRes.status, 404);
  });

  it('handles malformed JSON and unknown routes cleanly', async () => {
    const badJson = await request(app)
      .post('/api/foods')
      .set('Content-Type', 'application/json')
      .send('{bad-json');
    assert.equal(badJson.status, 400);

    const unknown = await request(app).get('/api/unknown');
    assert.equal(unknown.status, 404);
  });
});
