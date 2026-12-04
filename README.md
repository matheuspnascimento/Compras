# API de Compras

## Descrição

API REST em JavaScript (Node.js + Express) para controlar compras. Uma **compra** é uma lista de produtos e suas quantidades que o usuário paga para levar para casa.

Principais características:

- Autenticação com **tokens JWT** (header `Authorization: Bearer <token>`)
- **Banco de dados em memória**: nada para instalar. Os dados são recriados a cada inicialização.
- Arquitetura em camadas: **Server → Controllers → Middlewares → Services → Models → Repositories**
- Rotas e verbos HTTP registrados **diretamente nos controllers**
- Documentação **Swagger (OpenAPI 3)** servida pela própria API
- **Logs por camada** no console e em `logs/app.log`
- Endpoint **/health** para verificar se a API está de pé

## Estrutura do projeto

```
src/
├── server.js                  # Camada Server: cria o app Express e registra os controllers
├── config/index.js            # Configurações (porta, JWT, logs)
├── controllers/               # Camada Controllers: rotas + verbos + tratamento HTTP
│   ├── healthController.js
│   ├── docsController.js
│   ├── userController.js
│   ├── productController.js
│   └── purchaseController.js
├── middlewares/               # Camada Middlewares
│   ├── authMiddleware.js          # Validação do JWT
│   ├── requestLoggerMiddleware.js # Log de requisição/resposta + X-Request-Id
│   └── errorMiddleware.js         # 404 e tratamento centralizado de erros
├── services/                  # Camada Services: regras de negócio
│   ├── authService.js
│   ├── productService.js
│   └── purchaseService.js
├── models/                    # Camada Models: estrutura e validação das entidades
│   ├── UserModel.js
│   ├── ProductModel.js
│   └── PurchaseModel.js
├── repositories/              # Camada Repositories: acesso ao banco em memória
│   ├── userRepository.js
│   ├── productRepository.js
│   └── purchaseRepository.js
├── database/memoryDatabase.js # Banco em memória + dados de teste (seed)
├── docs/swagger.json          # Especificação OpenAPI
└── utils/                     # Logger, AppError, asyncHandler
```

## Como instalar

Pré-requisito: **Node.js 18 ou superior**.

```bash
npm install
npm start
```

Para desenvolvimento, com reinício automático ao salvar arquivos:

```bash
npm run dev
```

Variáveis de ambiente opcionais:

| Variável         | Padrão                                     | Descrição                          |
|------------------|--------------------------------------------|------------------------------------|
| `PORT`           | `3000`                                     | Porta HTTP                         |
| `JWT_SECRET`     | `compras-api-segredo-de-desenvolvimento`   | Segredo de assinatura do JWT       |
| `JWT_EXPIRES_IN` | `1h`                                       | Validade do token                  |
| `LOG_LEVEL`      | `debug`                                    | `debug`, `info`, `warn` ou `error` |
| `LOG_DIR`        | `logs`                                     | Pasta do arquivo de log            |

## Endpoints

| Método | Rota               | Auth | Descrição                                          |
|--------|--------------------|------|----------------------------------------------------|
| GET    | `/health`          | Não  | Status da API, banco em memória, uptime e memória  |
| GET    | `/api-docs`        | Não  | Interface do Swagger                               |
| GET    | `/api-docs.json`   | Não  | Especificação OpenAPI em JSON                      |
| POST   | `/users/register`  | Não  | Cadastro de usuário                                |
| POST   | `/users/login`     | Não  | Login, retorna o token JWT                         |
| GET    | `/users/me`        | Sim  | Dados do usuário autenticado                       |
| GET    | `/products`        | Não  | Lista os produtos                                  |
| GET    | `/products/:id`    | Não  | Detalha um produto                                 |
| POST   | `/products`        | Sim  | Cadastra um produto                                |
| POST   | `/purchases`       | Sim  | Realiza uma compra                                 |
| GET    | `/purchases`       | Sim  | Lista as compras do usuário autenticado            |
| GET    | `/purchases/:id`   | Sim  | Detalha uma compra do usuário autenticado          |

### Exemplos

**Cadastro**

```http
POST /users/register
Content-Type: application/json

{ "name": "Ana Costa", "email": "ana@compras.com", "password": "123456" }
```

**Login**

```http
POST /users/login
Content-Type: application/json

{ "email": "maria@compras.com", "password": "123456" }
```

Resposta: `{ "token": "eyJ...", "tokenType": "Bearer", "expiresIn": "1h", "user": { ... } }`

**Realizar compra**

```http
POST /purchases
Authorization: Bearer <token>
Content-Type: application/json

{ "items": [ { "productId": 1, "quantity": 2 }, { "productId": 3, "quantity": 1 } ] }
```

Regras da compra:

- `items` precisa ter ao menos um item; `productId` e `quantity` são inteiros positivos e o mesmo produto não pode aparecer duas vezes.
- Produto inexistente retorna **404**; estoque insuficiente retorna **422**.
- A validação é feita em todos os itens **antes** de baixar o estoque: se um item falhar, nada é alterado.
- O total é calculado pela API com o preço atual do produto, e a compra é registrada com status `PAID`.

### Respostas de erro

Todos os erros seguem o formato:

```json
{ "error": "mensagem", "details": ["opcional"], "requestId": "uuid" }
```

O `requestId` também volta no header `X-Request-Id` e aparece nos logs, para facilitar a investigação.

## Dados de teste

Carregados automaticamente ao iniciar a API.

**Usuários** (senha de todos: `123456`)

| id | Nome          | Email               |
|----|---------------|---------------------|
| 1  | Administrador | admin@compras.com   |
| 2  | Maria Silva   | maria@compras.com   |
| 3  | João Souza    | joao@compras.com    |

**Produtos**

| id | Nome               | Preço  | Estoque |
|----|--------------------|--------|---------|
| 1  | Arroz 5kg          | 27,90  | 100     |
| 2  | Feijão 1kg         | 8,49   | 200     |
| 3  | Café 500g          | 18,90  | 80      |
| 4  | Leite 1L           | 5,29   | 300     |
| 5  | Açúcar 1kg         | 4,99   | 150     |
| 6  | Óleo de Soja 900ml | 7,49   | 120     |
| 7  | Macarrão 500g      | 4,59   | 0 (sem estoque, útil para testar o erro 422) |

**Compras**

| id | Usuário     | Itens                       | Total  |
|----|-------------|-----------------------------|--------|
| 1  | Maria (2)   | 1x Arroz 5kg, 2x Feijão 1kg | 44,88  |
| 2  | Maria (2)   | 1x Café 500g                | 18,90  |
| 3  | João (3)    | 6x Leite 1L, 2x Açúcar 1kg  | 41,72  |

## URLs importantes

Com a API rodando localmente na porta padrão:

- API: http://localhost:3000
- Swagger UI: http://localhost:3000/api-docs
- OpenAPI JSON: http://localhost:3000/api-docs.json
- Health check: http://localhost:3000/health

## Logs

Cada evento é registrado com a camada de origem (`SERVER`, `CONTROLLER`, `MIDDLEWARE`, `SERVICE`, `MODEL`, `REPOSITORY`, `DATABASE`) e o componente:

- **Console**: formato legível
- **Arquivo `logs/app.log`**: uma linha JSON por evento

Exemplo de linha no arquivo:

```json
{"timestamp":"2026-12-01T20:30:00.000Z","level":"WARN","layer":"SERVICE","component":"PurchaseService","message":"Compra recusada: estoque insuficiente","meta":{"userId":2,"productId":7,"solicitado":1,"disponivel":0}}
```

Para seguir uma requisição de ponta a ponta, filtre pelo `requestId`.

## Notas finais

- Como o banco é em memória, **todos os dados voltam ao estado inicial** quando a API é reiniciada.
- O segredo JWT padrão serve só para desenvolvimento. Em qualquer outro ambiente, defina `JWT_SECRET`.
- As senhas são guardadas com hash **bcrypt**; nunca são retornadas pela API.
- Cada usuário só vê as próprias compras.
- Não há testes automatizados no projeto, de propósito: eles serão adicionados depois.
