const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const { connectToDatabase, disconnectFromDatabase } = require('../src/config/db');
const Order = require('../src/models/Order');

const validPayload = {
  numeroPedido: 'v10089015vdb-01',
  valorTotal: 10000,
  dataCriacao: '2023-07-19T12:24:11.5299601+00:00',
  items: [
    {
      idItem: '2434',
      quantidadeItem: 1,
      valorItem: 1000
    }
  ]
};

jest.setTimeout(120000);

describe('Orders API', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create({
      instance: {
        launchTimeout: 120000
      }
    });

    await connectToDatabase(mongoServer.getUri());
  });

  afterEach(async () => {
    if (mongoServer) {
      await Order.deleteMany({});
    }
  });

  afterAll(async () => {
    await disconnectFromDatabase();

    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('should create an order successfully', async () => {
    const response = await request(app).post('/order').send(validPayload);

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('Order created successfully');
    expect(response.body.data.orderId).toBe(validPayload.numeroPedido);
    expect(response.body.data.value).toBe(validPayload.valorTotal);
    expect(response.body.data.creationDate).toBe('2023-07-19T12:24:11.529Z');
    expect(response.body.data.items[0]).toEqual({
      productId: 2434,
      quantity: 1,
      price: 1000
    });
  });

  it('should return 400 for invalid order payload', async () => {
    const response = await request(app).post('/order').send({
      numeroPedido: '',
      valorTotal: -1,
      dataCriacao: 'invalid-date',
      items: []
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Validation error');
    expect(response.body.details).toEqual(
      expect.arrayContaining([
        'numeroPedido is required',
        'valorTotal must be a number greater than or equal to 0',
        'dataCriacao must be a valid date',
        'items must contain at least one item'
      ])
    );
  });

  it('should return 409 for duplicate order', async () => {
    await request(app).post('/order').send(validPayload);
    const response = await request(app).post('/order').send(validPayload);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('Order already exists');
  });

  it('should retrieve an existing order', async () => {
    await Order.create({
      orderId: validPayload.numeroPedido,
      value: 10000,
      creationDate: new Date('2023-07-19T12:24:11.529Z'),
      items: [
        {
          productId: 2434,
          quantity: 1,
          price: 1000
        }
      ]
    });

    const response = await request(app).get(`/order/${validPayload.numeroPedido}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Order retrieved successfully');
    expect(response.body.data.orderId).toBe(validPayload.numeroPedido);
  });

  it('should return 404 when order does not exist', async () => {
    const response = await request(app).get('/order/non-existent-order');

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Order not found');
  });

  it('should list orders', async () => {
    await Order.create([
      {
        orderId: 'order-1',
        value: 100,
        creationDate: new Date('2023-07-19T12:24:11.529Z'),
        items: [{ productId: 1, quantity: 1, price: 100 }]
      },
      {
        orderId: 'order-2',
        value: 200,
        creationDate: new Date('2023-07-20T12:24:11.529Z'),
        items: [{ productId: 2, quantity: 2, price: 100 }]
      }
    ]);

    const response = await request(app).get('/order/list');

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Orders retrieved successfully');
    expect(response.body.data).toHaveLength(2);
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it('should update an order', async () => {
    await Order.create({
      orderId: validPayload.numeroPedido,
      value: 10000,
      creationDate: new Date('2023-07-19T12:24:11.529Z'),
      items: [
        {
          productId: 2434,
          quantity: 1,
          price: 1000
        }
      ]
    });

    const response = await request(app)
      .put(`/order/${validPayload.numeroPedido}`)
      .send({
        numeroPedido: validPayload.numeroPedido,
        valorTotal: 15000,
        dataCriacao: '2023-07-20T12:24:11.5299601+00:00',
        items: [
          {
            idItem: '9999',
            quantidadeItem: 3,
            valorItem: 5000
          }
        ]
      });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Order updated successfully');
    expect(response.body.data.orderId).toBe(validPayload.numeroPedido);
    expect(response.body.data.value).toBe(15000);
    expect(response.body.data.items[0]).toEqual({
      productId: 9999,
      quantity: 3,
      price: 5000
    });
  });

  it('should reject update when numeroPedido differs from route orderId', async () => {
    await Order.create({
      orderId: validPayload.numeroPedido,
      value: 10000,
      creationDate: new Date('2023-07-19T12:24:11.529Z'),
      items: [
        {
          productId: 2434,
          quantity: 1,
          price: 1000
        }
      ]
    });

    const response = await request(app)
      .put(`/order/${validPayload.numeroPedido}`)
      .send({
        ...validPayload,
        numeroPedido: 'different-order-id'
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Validation error');
    expect(response.body.details).toContain(
      'numeroPedido must match the orderId provided in the URL'
    );
  });

  it('should return 404 when updating a non-existent order', async () => {
    const response = await request(app)
      .put('/order/non-existent-order')
      .send({
        numeroPedido: 'non-existent-order',
        valorTotal: 15000,
        dataCriacao: '2023-07-20T12:24:11.5299601+00:00',
        items: [
          {
            idItem: '9999',
            quantidadeItem: 3,
            valorItem: 5000
          }
        ]
      });

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Order not found');
  });

  it('should delete an order', async () => {
    await Order.create({
      orderId: validPayload.numeroPedido,
      value: 10000,
      creationDate: new Date('2023-07-19T12:24:11.529Z'),
      items: [
        {
          productId: 2434,
          quantity: 1,
          price: 1000
        }
      ]
    });

    const response = await request(app).delete(`/order/${validPayload.numeroPedido}`);
    const orderInDatabase = await Order.findOne({ orderId: validPayload.numeroPedido });

    expect(response.status).toBe(204);
    expect(orderInDatabase).toBeNull();
  });

  it('should return 404 when deleting a non-existent order', async () => {
    const response = await request(app).delete('/order/non-existent-order');

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Order not found');
  });

  it('should return 404 for an unknown route', async () => {
    const response = await request(app).get('/unknown-route');

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Route not found');
    expect(response.body.details).toContain('Cannot GET /unknown-route');
  });
});
