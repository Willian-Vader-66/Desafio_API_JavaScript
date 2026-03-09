const Order = require('../models/Order');

async function create(orderData) {
  return Order.create(orderData);
}

async function findByOrderId(orderId) {
  return Order.findOne({ orderId });
}

async function findAll() {
  return Order.find().sort({ creationDate: -1, orderId: 1 });
}

async function updateByOrderId(orderId, orderData) {
  return Order.findOneAndUpdate({ orderId }, orderData, {
    new: true,
    runValidators: true
  });
}

async function deleteByOrderId(orderId) {
  return Order.findOneAndDelete({ orderId });
}

module.exports = {
  create,
  findByOrderId,
  findAll,
  updateByOrderId,
  deleteByOrderId
};
