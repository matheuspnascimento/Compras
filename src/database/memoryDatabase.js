const bcrypt = require('bcryptjs');
const { createLogger } = require('../utils/logger');

const logger = createLogger('DATABASE', 'MemoryDatabase');

/**
 * Banco de dados em memória.
 * Os dados são recriados a cada inicialização da aplicação.
 */
const db = {
  users: [],
  products: [],
  purchases: [],
  sequences: { users: 0, products: 0, purchases: 0 },
};

function nextId(collection) {
  db.sequences[collection] += 1;
  return db.sequences[collection];
}

function seed() {
  logger.info('Populando banco de dados em memória com dados de teste');

  const now = new Date().toISOString();

  // ---- Usuários (senha de todos: 123456) ----
  const passwordHash = bcrypt.hashSync('123456', 10);
  [
    { name: 'Administrador', email: 'admin@compras.com' },
    { name: 'Maria Silva', email: 'maria@compras.com' },
    { name: 'João Souza', email: 'joao@compras.com' },
  ].forEach((u) => {
    db.users.push({ id: nextId('users'), ...u, passwordHash, createdAt: now });
  });

  // ---- Produtos ----
  [
    { name: 'Arroz 5kg', description: 'Arroz branco tipo 1', price: 27.9, stock: 100 },
    { name: 'Feijão 1kg', description: 'Feijão carioca', price: 8.49, stock: 200 },
    { name: 'Café 500g', description: 'Café torrado e moído', price: 18.9, stock: 80 },
    { name: 'Leite 1L', description: 'Leite integral UHT', price: 5.29, stock: 300 },
    { name: 'Açúcar 1kg', description: 'Açúcar refinado', price: 4.99, stock: 150 },
    { name: 'Óleo de Soja 900ml', description: 'Óleo de soja refinado', price: 7.49, stock: 120 },
    { name: 'Macarrão 500g', description: 'Macarrão espaguete', price: 4.59, stock: 0 },
  ].forEach((p) => {
    db.products.push({ id: nextId('products'), ...p, createdAt: now });
  });

  // ---- Compras ----
  const findProduct = (id) => db.products.find((p) => p.id === id);
  const buildPurchase = (userId, items) => {
    const purchaseItems = items.map(({ productId, quantity }) => {
      const product = findProduct(productId);
      const subtotal = Number((product.price * quantity).toFixed(2));
      return { productId, productName: product.name, unitPrice: product.price, quantity, subtotal };
    });
    const total = Number(purchaseItems.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));
    return { id: nextId('purchases'), userId, items: purchaseItems, total, status: 'PAID', createdAt: now };
  };

  db.purchases.push(
    buildPurchase(2, [
      { productId: 1, quantity: 1 },
      { productId: 2, quantity: 2 },
    ]),
    buildPurchase(2, [{ productId: 3, quantity: 1 }]),
    buildPurchase(3, [
      { productId: 4, quantity: 6 },
      { productId: 5, quantity: 2 },
    ])
  );

  logger.info('Dados de teste carregados', {
    users: db.users.length,
    products: db.products.length,
    purchases: db.purchases.length,
  });
}

module.exports = { db, nextId, seed };
