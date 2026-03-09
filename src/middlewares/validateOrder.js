const { body, validationResult } = require('express-validator');

const orderValidationRules = [
  body('numeroPedido')
    .exists({ checkFalsy: true })
    .withMessage('numeroPedido is required')
    .bail()
    .isString()
    .withMessage('numeroPedido must be a non-empty string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('numeroPedido must be a non-empty string'),
  body('valorTotal')
    .exists()
    .withMessage('valorTotal is required')
    .bail()
    .isFloat({ min: 0 })
    .withMessage('valorTotal must be a number greater than or equal to 0'),
  body('dataCriacao')
    .exists({ checkFalsy: true })
    .withMessage('dataCriacao is required')
    .bail()
    .isISO8601()
    .withMessage('dataCriacao must be a valid date'),
  body('items')
    .exists()
    .withMessage('items is required')
    .bail()
    .isArray({ min: 1 })
    .withMessage('items must contain at least one item'),
  body('items.*.idItem')
    .exists({ checkFalsy: true })
    .withMessage('idItem is required for each item')
    .bail()
    .isNumeric()
    .withMessage('idItem must be numeric'),
  body('items.*.quantidadeItem')
    .exists()
    .withMessage('quantidadeItem is required for each item')
    .bail()
    .isFloat({ gt: 0 })
    .withMessage('quantidadeItem must be greater than 0'),
  body('items.*.valorItem')
    .exists()
    .withMessage('valorItem is required for each item')
    .bail()
    .isFloat({ min: 0 })
    .withMessage('valorItem must be greater than or equal to 0')
];

function validateOrder(request, response, next) {
  const validationErrors = validationResult(request);

  if (!validationErrors.isEmpty()) {
    const details = validationErrors.array().map((error) => error.msg);

    return response.status(400).json({
      message: 'Validation error',
      details: [...new Set(details)]
    });
  }

  return next();
}

module.exports = {
  orderValidationRules,
  validateOrder
};
