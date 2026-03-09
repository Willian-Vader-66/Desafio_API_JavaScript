const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Orders API',
      version: '1.0.0',
      description: 'API REST para gerenciamento de pedidos'
    },
    servers: [
      {
        url: 'http://localhost:3000'
      }
    ],
    components: {
      schemas: {
        OrderInput: {
          type: 'object',
          required: ['numeroPedido', 'valorTotal', 'dataCriacao', 'items'],
          properties: {
            numeroPedido: { type: 'string', example: 'v10089015vdb-01' },
            valorTotal: { type: 'number', example: 10000 },
            dataCriacao: {
              type: 'string',
              format: 'date-time',
              example: '2023-07-19T12:24:11.5299601+00:00'
            },
            items: {
              type: 'array',
              minItems: 1,
              items: {
                type: 'object',
                required: ['idItem', 'quantidadeItem', 'valorItem'],
                properties: {
                  idItem: { type: 'string', example: '2434' },
                  quantidadeItem: { type: 'number', example: 1 },
                  valorItem: { type: 'number', example: 1000 }
                }
              }
            }
          }
        },
        Order: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '65c7d8ed3ff441fbd14ff102' },
            orderId: { type: 'string', example: 'v10089015vdb-01' },
            value: { type: 'number', example: 10000 },
            creationDate: {
              type: 'string',
              format: 'date-time',
              example: '2023-07-19T12:24:11.529Z'
            },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  productId: { type: 'number', example: 2434 },
                  quantity: { type: 'number', example: 1 },
                  price: { type: 'number', example: 1000 }
                }
              }
            }
          }
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Order created successfully' },
            data: { $ref: '#/components/schemas/Order' }
          }
        },
        ListResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Orders retrieved successfully' },
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/Order' }
            }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Validation error' },
            details: {
              type: 'array',
              items: { type: 'string' }
            }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.js']
};

module.exports = swaggerJsdoc(options);
