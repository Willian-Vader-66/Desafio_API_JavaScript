const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: Number,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: Number,
      required: true,
      min: 0
    }
  },
  {
    _id: false
  }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    value: {
      type: Number,
      required: true,
      min: 0
    },
    creationDate: {
      type: Date,
      required: true
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: function validateItems(items) {
          return Array.isArray(items) && items.length > 0;
        },
        message: 'items must contain at least one item'
      }
    }
  },
  {
    versionKey: false,
    toJSON: {
      transform: function transformOrder(document, returnedObject) {
        returnedObject.id = returnedObject._id.toString();
        returnedObject.creationDate = new Date(returnedObject.creationDate).toISOString();
        delete returnedObject._id;
        return returnedObject;
      }
    }
  }
);

module.exports = mongoose.model('Order', orderSchema);
