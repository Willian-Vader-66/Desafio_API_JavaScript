# Orders API

API REST para gerenciamento de pedidos usando Node.js, Express e MongoDB.

## Descricao

O projeto implementa CRUD completo de pedidos, com entrada no formato externo solicitado e persistencia apenas no formato interno mapeado. A busca e feita pelo `orderId` exato salvo no banco, sem remover ou alterar sufixos como `-01`.

## Stack utilizada

- Node.js
- JavaScript (CommonJS)
- Express
- MongoDB
- Mongoose
- express-validator
- Swagger UI
- Jest
- Supertest
- mongodb-memory-server

## Estrutura do projeto

```text
src/
  app.js
  server.js
  config/
    db.js
  controllers/
    orderController.js
  docs/
    swagger.js
  middlewares/
    errorHandler.js
    notFoundHandler.js
    validateOrder.js
  models/
    Order.js
  repositories/
    orderRepository.js
  routes/
    orderRoutes.js
  services/
    orderService.js
  utils/
    AppError.js
    mapOrderPayload.js
tests/
  order.test.js
docker-compose.yml
package.json
README.md
```

## Instalacao

```bash
npm install
```

## Variaveis de ambiente

Crie um arquivo `.env` com base no `.env.example`:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/ordersdb
```

## MongoDB com Docker

Vale a pena manter o `docker-compose.yml` no projeto. Ele facilita a avaliacao tecnica, reduz setup manual e deixa a API pronta para rodar com um Mongo real sem exigir instalacao local do banco.

Para subir o MongoDB:

```bash
docker compose up -d
```

Para parar:

```bash
docker compose down
```

Se preferir, tambem e possivel usar outra instancia Mongo apontando `MONGODB_URI` para ela.

## Execucao

Modo desenvolvimento:

```bash
npm run dev
```

Modo padrao:

```bash
npm start
```

Documentacao Swagger:

```text
http://localhost:3000/api-docs
```

## Testes

```bash
npm test
```

Os testes usam `mongodb-memory-server`, entao nao dependem do MongoDB local em execucao.

## Rotas

- `POST /order`
- `GET /order/:orderId`
- `GET /order/list`
- `PUT /order/:orderId`
- `DELETE /order/:orderId`

## Exemplo de payload

```json
{
  "numeroPedido": "v10089015vdb-01",
  "valorTotal": 10000,
  "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
  "items": [
    {
      "idItem": "2434",
      "quantidadeItem": 1,
      "valorItem": 1000
    }
  ]
}
```

## Mapping dos campos

Formato salvo e retornado pela API:

```json
{
  "orderId": "v10089015vdb-01",
  "value": 10000,
  "creationDate": "2023-07-19T12:24:11.529Z",
  "items": [
    {
      "productId": 2434,
      "quantity": 1,
      "price": 1000
    }
  ]
}
```

Regras aplicadas:

- `numeroPedido -> orderId`
- `valorTotal -> value`
- `dataCriacao -> creationDate`
- `items[].idItem -> items[].productId`
- `items[].quantidadeItem -> items[].quantity`
- `items[].valorItem -> items[].price`
- `orderId` e salvo exatamente como recebido
- `idItem`, `valorTotal`, `quantidadeItem` e `valorItem` sao convertidos para numero
- `dataCriacao` e convertida para `Date` no MongoDB e retornada em ISO string

## Exemplos de uso

### Criar pedido

```bash
curl --location 'http://localhost:3000/order' \
--header 'Content-Type: application/json' \
--data '{
  "numeroPedido": "v10089015vdb-01",
  "valorTotal": 10000,
  "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
  "items": [
    {
      "idItem": "2434",
      "quantidadeItem": 1,
      "valorItem": 1000
    }
  ]
}'
```

### Buscar pedido

```text
GET http://localhost:3000/order/v10089015vdb-01
```

### Listar pedidos

```text
GET http://localhost:3000/order/list
```

### Atualizar pedido

```text
PUT http://localhost:3000/order/v10089015vdb-01
```

### Deletar pedido

```text
DELETE http://localhost:3000/order/v10089015vdb-01
```

## Exemplos de respostas

Sucesso:

```json
{
  "message": "Order created successfully",
  "data": {
    "id": "65c7d8ed3ff441fbd14ff102",
    "orderId": "v10089015vdb-01",
    "value": 10000,
    "creationDate": "2023-07-19T12:24:11.529Z",
    "items": [
      {
        "productId": 2434,
        "quantity": 1,
        "price": 1000
      }
    ]
  }
}
```

Erro de validacao:

```json
{
  "message": "Validation error",
  "details": [
    "numeroPedido is required",
    "items must contain at least one item"
  ]
}
```

Erro de duplicidade:

```json
{
  "message": "Order already exists",
  "details": [
    "An order with the provided numeroPedido already exists"
  ]
}
```

## Decisoes tecnicas

- arquitetura em camadas para separar controller, service, repository e model
- mapper dedicado para transformar o contrato externo em formato interno
- validacao centralizada com `express-validator`
- `AppError` para erros de negocio previsiveis
- tratamento global de erro para manter respostas HTTP consistentes
- `mongodb-memory-server` para testes locais reproduziveis
- Swagger para documentacao rapida em `/api-docs`
