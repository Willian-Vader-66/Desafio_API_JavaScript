function mapOrderPayload(payload, forcedOrderId) {
  const orderId = forcedOrderId || payload.numeroPedido;

  return {
    orderId: String(orderId),
    value: Number(payload.valorTotal),
    creationDate: new Date(payload.dataCriacao),
    items: payload.items.map((item) => ({
      productId: Number(item.idItem),
      quantity: Number(item.quantidadeItem),
      price: Number(item.valorItem)
    }))
  };
}

module.exports = mapOrderPayload;
