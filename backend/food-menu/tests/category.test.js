const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../app');
const { initDatabase, closeDatabase } = require('../config/database');

describe('Food Category API', () => {
  beforeEach(() => {
    closeDatabase();
    initDatabase(':memory:');
  });

  afterEach(() => {
    closeDatabase();
  });

  it('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.module, 'food-menu');
  });

  it('POST /api/categories creates a category and prevents duplicates', async () => {
    const createRes = await request(app)
      .post('/api/categories')
      .send({ category_name: 'Snacks', description: 'Light snacks' });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.success, true);
    assert.equal(createRes.body.data.category_name, 'Snacks');
    assert.equal(createRes.body.data.description, 'Light snacks');

    const dupRes = await request(app)
      .post('/api/categories')
      .send({ category_name: 'snacks' });

    assert.equal(dupRes.status, 409);
    assert.equal(dupRes.body.success, false);
  });

  it('POST /api/categories rejects invalid payloads', async () => {
    const res = await request(app)
      .post('/api/categories')
      .send({ category_name: '   ' });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('GET /api/categories and GET /api/categories/:id retrieve categories', async () => {
    await request(app).post('/api/categories').send({ category_name: 'Meals' });
    await request(app).post('/api/categories').send({ category_name: 'Drinks' });

    const listRes = await request(app).get('/api/categories');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.count, 2);

    const oneRes = await request(app).get('/api/categories/1');
    assert.equal(oneRes.status, 200);
    assert.equal(oneRes.body.data.category_name, 'Meals');

    const missingRes = await request(app).get('/api/categories/999');
    assert.equal(missingRes.status, 404);

    const badIdRes = await request(app).get('/api/categories/abc');
    assert.equal(badIdRes.status, 400);
  });

  it('PUT /api/categories/:id updates a category', async () => {
    const created = await request(app)
      .post('/api/categories')
      .send({ category_name: 'Beverages', description: 'Cold drinks' });

    const id = created.body.data.category_id;
    const updateRes = await request(app)
      .put(`/api/categories/${id}`)
      .send({ category_name: 'Drinks', description: 'Hot and cold drinks' });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.category_name, 'Drinks');
    assert.equal(updateRes.body.data.description, 'Hot and cold drinks');
  });

  it('DELETE /api/categories/:id blocks deletion when food items exist and succeeds when empty', async () => {
    const catRes = await request(app)
      .post('/api/categories')
      .send({ category_name: 'Snacks' });
    const categoryId = catRes.body.data.category_id;

    const foodRes = await request(app).post('/api/foods').send({
      category_id: categoryId,
      food_name: 'Samosa',
      price: 80
    });
    assert.equal(foodRes.status, 201);

    const blockedRes = await request(app).delete(`/api/categories/${categoryId}`);
    assert.equal(blockedRes.status, 409);

    await request(app).delete(`/api/foods/${foodRes.body.data.food_id}`);

    const deleteRes = await request(app).delete(`/api/categories/${categoryId}`);
    assert.equal(deleteRes.status, 200);

    const afterDelete = await request(app).get(`/api/categories/${categoryId}`);
    assert.equal(afterDelete.status, 404);
  });
});
