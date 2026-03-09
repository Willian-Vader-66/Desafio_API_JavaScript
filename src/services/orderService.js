const orderRepository = require('../repositories/orderRepository');
const AppError = require('../utils/AppError');
const mapOrderPayload = require('../utils/mapOrderPayload');

async function createOrder(payload) {
  const existingOrder = await orderRepository.findByOrderId(payload.numeroPedido);

  if (existingOrder) {
    throw new AppError('Order already exists', 409, [
      'An order with the provided numeroPedido already exists'
    ]);
  }

  const mappedOrder = mapOrderPayload(payload);
  return orderRepository.create(mappedOrder);
}

async function getOrderById(orderId) {
  const order = await orderRepository.findByOrderId(orderId);

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  return order;
}

async function listOrders() {
  return orderRepository.findAll();
}

async function updateOrder(orderId, payload) {
  if (payload.numeroPedido && payload.numeroPedido !== orderId) {
    throw new AppError('Validation error', 400, [
      'numeroPedido must match the orderId provided in the URL'
    ]);
  }

  const existingOrder = await orderRepository.findByOrderId(orderId);

  if (!existingOrder) {
    throw new AppError('Order not found', 404);
  }

  const mappedOrder = mapOrderPayload(payload, orderId);
  return orderRepository.updateByOrderId(orderId, mappedOrder);
}

async function deleteOrder(orderId) {
  const deletedOrder = await orderRepository.deleteByOrderId(orderId);

  if (!deletedOrder) {
    throw new AppError('Order not found', 404);
  }
}

module.exports = {
  createOrder,
  getOrderById,
  listOrders,
  updateOrder,
  deleteOrder
};
