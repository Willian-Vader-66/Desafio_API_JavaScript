const orderService = require('../services/orderService');

async function createOrder(request, response, next) {
  try {
    const order = await orderService.createOrder(request.body);

    return response.status(201).json({
      message: 'Order created successfully',
      data: order
    });
  } catch (error) {
    return next(error);
  }
}

async function getOrderById(request, response, next) {
  try {
    const order = await orderService.getOrderById(request.params.orderId);

    return response.status(200).json({
      message: 'Order retrieved successfully',
      data: order
    });
  } catch (error) {
    return next(error);
  }
}

async function listOrders(request, response, next) {
  try {
    const orders = await orderService.listOrders();

    return response.status(200).json({
      message: 'Orders retrieved successfully',
      data: orders
    });
  } catch (error) {
    return next(error);
  }
}

async function updateOrder(request, response, next) {
  try {
    const order = await orderService.updateOrder(request.params.orderId, request.body);

    return response.status(200).json({
      message: 'Order updated successfully',
      data: order
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteOrder(request, response, next) {
  try {
    await orderService.deleteOrder(request.params.orderId);
    return response.status(204).send();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createOrder,
  getOrderById,
  listOrders,
  updateOrder,
  deleteOrder
};
