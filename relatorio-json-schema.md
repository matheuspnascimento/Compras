# Relatório de testes — Conformidade de JSON Schema (API de Compras)

- **Data:** 2026-12-03
- **Base URL:** http://localhost:3000
- **Contrato:** `src/docs/swagger.json` (OpenAPI 3.0.3)
- **Escopo:** somente verificação do corpo da resposta contra o JSON Schema documentado para cada combinação operação + status code.
- **Autenticação:** token JWT obtido via `POST /users/login` com o usuário de teste Maria Silva (README).

## Resumo

| Total executado | Passou | Falhou | Não executável |
|---|---|---|---|
| 27 | 27 | 0 | 1 (GET /health → 503) |

| ID | Operação | Requisição | Status esperado | Status recebido | Resultado |
|---|---|---|---|---|---|
| CT01 | `GET /health` | `GET /health` | 200 | 200 | ✅ PASSOU |
| CT02 | `POST /users/register` | `POST /users/register` | 201 | 201 | ✅ PASSOU |
| CT03 | `POST /users/register` | `POST /users/register` | 400 | 400 | ✅ PASSOU |
| CT04 | `POST /users/register` | `POST /users/register` | 409 | 409 | ✅ PASSOU |
| CT05 | `POST /users/login` | `POST /users/login` | 200 | 200 | ✅ PASSOU |
| CT06 | `POST /users/login` | `POST /users/login` | 400 | 400 | ✅ PASSOU |
| CT07 | `POST /users/login` | `POST /users/login` | 401 | 401 | ✅ PASSOU |
| CT08 | `GET /users/me` | `GET /users/me` | 200 | 200 | ✅ PASSOU |
| CT09 | `GET /users/me` | `GET /users/me` | 401 | 401 | ✅ PASSOU |
| CT10 | `GET /products` | `GET /products` | 200 | 200 | ✅ PASSOU |
| CT11 | `POST /products` | `POST /products` | 201 | 201 | ✅ PASSOU |
| CT12 | `POST /products` | `POST /products` | 400 | 400 | ✅ PASSOU |
| CT13 | `POST /products` | `POST /products` | 401 | 401 | ✅ PASSOU |
| CT14 | `GET /products/{id}` | `GET /products/1` | 200 | 200 | ✅ PASSOU |
| CT15 | `GET /products/{id}` | `GET /products/abc` | 400 | 400 | ✅ PASSOU |
| CT16 | `GET /products/{id}` | `GET /products/99999` | 404 | 404 | ✅ PASSOU |
| CT17 | `POST /purchases` | `POST /purchases` | 201 | 201 | ✅ PASSOU |
| CT18 | `POST /purchases` | `POST /purchases` | 400 | 400 | ✅ PASSOU |
| CT19 | `POST /purchases` | `POST /purchases` | 401 | 401 | ✅ PASSOU |
| CT20 | `POST /purchases` | `POST /purchases` | 404 | 404 | ✅ PASSOU |
| CT21 | `POST /purchases` | `POST /purchases` | 422 | 422 | ✅ PASSOU |
| CT22 | `GET /purchases` | `GET /purchases` | 200 | 200 | ✅ PASSOU |
| CT23 | `GET /purchases` | `GET /purchases` | 401 | 401 | ✅ PASSOU |
| CT24 | `GET /purchases/{id}` | `GET /purchases/1` | 200 | 200 | ✅ PASSOU |
| CT25 | `GET /purchases/{id}` | `GET /purchases/abc` | 400 | 400 | ✅ PASSOU |
| CT26 | `GET /purchases/{id}` | `GET /purchases/1` | 401 | 401 | ✅ PASSOU |
| CT27 | `GET /purchases/{id}` | `GET /purchases/99999` | 404 | 404 | ✅ PASSOU |
| — | `GET /health` | — | 503 | — | ⚠️ NÃO EXECUTADO |

## Possíveis erros identificados (visão geral)

Nenhuma resposta violou o JSON Schema documentado: tipos, formatos (`date-time`) e estruturas (objetos, arrays, `$ref`) batem em todos os 27 casos. Os pontos abaixo são fragilidades do próprio contrato, que fazem a validação aprovar mais do que deveria:

1. **Nenhum schema de resposta declara `required`.** `User`, `LoginResponse`, `Product`, `Purchase`, `PurchaseItem`, `Health` e `Error` não têm propriedades obrigatórias. Assim, um corpo `{}` também passaria na validação, e a ausência de um campo essencial (ex.: `token` no login, `id` na compra, `error` nos erros) não seria detectada pelo schema.
2. **Nenhum schema declara `additionalProperties: false`.** Campos extras não documentados (ex.: um vazamento de `password`/hash em `User`) passariam sem erro. Nos testes, não foi retornado nenhum campo fora do documentado.
3. **`GET /health` → 503 não tem schema de resposta** (só `description`). Não há contrato para validar o corpo nesse cenário, e ele não pôde ser provocado com a API saudável sem aplicar outras técnicas (ex.: derrubar dependências), o que está fora do escopo.
4. **`Health.checks` é `type: object` sem `properties`.** O conteúdo real (`database`, `memory`, …) não é validado.
5. **`Error.details` é retornado apenas nos 400 de validação de corpo** (CT03, CT12). Nos demais erros (400 de id/login/compra, 401, 404, 409, 422) ele é omitido. Está de acordo com o schema, já que não é obrigatório, mas o contrato não deixa claro quando o campo aparece.
6. **Campos sem restrições adicionais:** `Purchase.status` é string livre (sem `enum`, ex.: `PAID`); `Product.price`, `stock` e `PurchaseItem.quantity` não têm `minimum`; `User.email` na resposta não tem `format: email`. Os valores retornados são coerentes, mas o schema não garantiria isso.

> Observação: os testes CT02, CT11 e CT17 criaram dados no banco em memória (usuário id 4, produto id 8 e compra id 4 da Maria, que baixou 1 unidade do estoque do Feijão). Tudo volta ao estado inicial quando a API reinicia.

## Detalhamento dos testes

### CT01 — `GET /health` → 200

- **Teste executado:** `GET /health` sem token
- **Status recebido:** 200 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "status": {
      "type": "string"
    },
    "timestamp": {
      "type": "string",
      "format": "date-time"
    },
    "uptimeSeconds": {
      "type": "integer"
    },
    "checks": {
      "type": "object"
    },
    "version": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "status": "UP",
  "timestamp": "2026-12-03T18:22:30.006Z",
  "uptimeSeconds": 9093,
  "checks": {
    "database": {
      "status": "UP",
      "type": "in-memory",
      "records": {
        "users": 3,
        "products": 7,
        "purchases": 3
      }
    },
    "memory": {
      "rssMB": 52.75,
      "heapUsedMB": 10.3
    }
  },
  "version": "1.0.0"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.

### CT02 — `POST /users/register` → 201

- **Teste executado:** `POST /users/register` sem token, corpo `{"name":"Usuario Teste Schema","email":"schema.1796322150000@compras.com","password":"123456"}`
- **Status recebido:** 201 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string"
    },
    "email": {
      "type": "string"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "id": 4,
  "name": "Usuario Teste Schema",
  "email": "schema.1796322150000@compras.com",
  "createdAt": "2026-12-03T18:22:30.079Z"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.

### CT03 — `POST /users/register` → 400

- **Teste executado:** `POST /users/register` sem token, corpo `{}`
- **Status recebido:** 400 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Dados de cadastro inválidos",
  "details": [
    "name é obrigatório e deve ter pelo menos 3 caracteres",
    "email é obrigatório e deve ser válido",
    "password é obrigatório e deve ter pelo menos 6 caracteres"
  ],
  "requestId": "99f00dad-8f2b-4a22-b277-8dbb03014ab7"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.

### CT04 — `POST /users/register` → 409

- **Teste executado:** `POST /users/register` sem token, corpo `{"name":"Maria Silva","email":"maria@compras.com","password":"123456"}`
- **Status recebido:** 409 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Já existe um usuário com este email",
  "requestId": "0b204f2d-498b-49c0-aa7f-3c9726a848fc"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT05 — `POST /users/login` → 200

- **Teste executado:** `POST /users/login` sem token, corpo `{"email":"maria@compras.com","password":"123456"}`
- **Status recebido:** 200 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "token": {
      "type": "string"
    },
    "tokenType": {
      "type": "string"
    },
    "expiresIn": {
      "type": "string"
    },
    "user": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer"
        },
        "name": {
          "type": "string"
        },
        "email": {
          "type": "string"
        },
        "createdAt": {
          "type": "string",
          "format": "date-time"
        }
      }
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjIsImVtYWlsIjoibWFyaWFAY29tcHJhcy5jb20iLCJuYW1lIjoiTWFyaWEgU2lsdmEiLCJpYXQiOjE3OTYzMjIxNTAsImV4cCI6MTc5NjMyNTc1MH0._Udf-AwlJ2YCHpj-zJTdkJUv5_peKwlmRwn-dgBPAf0",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": {
    "id": 2,
    "name": "Maria Silva",
    "email": "maria@compras.com",
    "createdAt": "2026-12-03T15:50:57.438Z"
  }
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.

### CT06 — `POST /users/login` → 400

- **Teste executado:** `POST /users/login` sem token, corpo `{}`
- **Status recebido:** 400 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "email e password são obrigatórios",
  "requestId": "4fcd26d6-4216-4607-b25f-eb0a4b22386c"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT07 — `POST /users/login` → 401

- **Teste executado:** `POST /users/login` sem token, corpo `{"email":"maria@compras.com","password":"senhaerrada"}`
- **Status recebido:** 401 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Email ou senha inválidos",
  "requestId": "336290da-54f4-418c-87b8-d69105c44447"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT08 — `GET /users/me` → 200

- **Teste executado:** `GET /users/me` com `Authorization: Bearer <token>`
- **Status recebido:** 200 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string"
    },
    "email": {
      "type": "string"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "id": 2,
  "name": "Maria Silva",
  "email": "maria@compras.com",
  "createdAt": "2026-12-03T15:50:57.438Z"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.

### CT09 — `GET /users/me` → 401

- **Teste executado:** `GET /users/me` sem token
- **Status recebido:** 401 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Token de autenticação não informado. Use o header Authorization: Bearer <token>",
  "requestId": "1df0f007-7d6d-4a46-824e-947d028f57b5"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT10 — `GET /products` → 200

- **Teste executado:** `GET /products` sem token
- **Status recebido:** 200 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer"
      },
      "name": {
        "type": "string"
      },
      "description": {
        "type": "string"
      },
      "price": {
        "type": "number"
      },
      "stock": {
        "type": "integer"
      },
      "available": {
        "type": "boolean"
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
[
  {
    "id": 1,
    "name": "Arroz 5kg",
    "description": "Arroz branco tipo 1",
    "price": 27.9,
    "stock": 100,
    "available": true,
    "createdAt": "2026-12-03T15:50:57.438Z"
  },
  {
    "id": 2,
    "name": "Feijão 1kg",
    "description": "Feijão carioca",
    "price": 8.49,
    "stock": 200,
    "available": true,
    "createdAt": "2026-12-03T15:50:57.438Z"
  },
  {
    "id": 3,
    "name": "Café 500g",
    "description": "Café torrado e moído",
    "price": 18.9,
    "stock": 80,
    "available": true,
    "createdAt": "2026-12-03T15:50:57.438Z"
  },
  {
    "id": 4,
    "name": "Leite 1L",
    "description": "Leite integral UHT",
    "price": 5.29,
    "stock": 300,
    "available": true,
    "createdAt": "2026-12-03T15:50:57.438Z"
  },
  {
    "id": 5,
    "name": "Açúcar 1kg",
    "description": "Açúcar refinado",
    "price": 4.99,
    "stock": 150,
    "available": true,
    "createdAt": "2026-12-03T15:50:57.438Z"
  },
  {
    "id": 6,
    "name": "Óleo de Soja 900ml",
    "description": "Óleo de soja refinado",
    "price": 7.49,
    "stock": 120,
    "available": true,
    "createdAt": "2026-12-03T15:50:57.438Z"
  },
  {
    "id": 7,
    "name": "Macarrão 500g",
    "description": "Macarrão espaguete",
    "price": 4.59,
    "stock": 0,
    "available": false,
    "createdAt": "2026-12-03T15:50:57.438Z"
  }
]
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.

### CT11 — `POST /products` → 201

- **Teste executado:** `POST /products` com `Authorization: Bearer <token>`, corpo `{"name":"Biscoito 200g","description":"Biscoito recheado de chocolate","price":3.99,"stock":50}`
- **Status recebido:** 201 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string"
    },
    "description": {
      "type": "string"
    },
    "price": {
      "type": "number"
    },
    "stock": {
      "type": "integer"
    },
    "available": {
      "type": "boolean"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "id": 8,
  "name": "Biscoito 200g",
  "description": "Biscoito recheado de chocolate",
  "price": 3.99,
  "stock": 50,
  "available": true,
  "createdAt": "2026-12-03T18:22:30.243Z"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.

### CT12 — `POST /products` → 400

- **Teste executado:** `POST /products` com `Authorization: Bearer <token>`, corpo `{}`
- **Status recebido:** 400 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Dados de produto inválidos",
  "details": [
    "name é obrigatório",
    "price deve ser um número maior que zero",
    "stock deve ser um inteiro maior ou igual a zero"
  ],
  "requestId": "8f39c443-5c18-4e8d-b529-4812bf851eb5"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.

### CT13 — `POST /products` → 401

- **Teste executado:** `POST /products` sem token, corpo `{"name":"Biscoito 200g","price":3.99,"stock":50}`
- **Status recebido:** 401 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Token de autenticação não informado. Use o header Authorization: Bearer <token>",
  "requestId": "6c61d108-c279-484b-a592-bfb91727f2aa"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT14 — `GET /products/{id}` → 200

- **Teste executado:** `GET /products/1` sem token
- **Status recebido:** 200 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string"
    },
    "description": {
      "type": "string"
    },
    "price": {
      "type": "number"
    },
    "stock": {
      "type": "integer"
    },
    "available": {
      "type": "boolean"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "id": 1,
  "name": "Arroz 5kg",
  "description": "Arroz branco tipo 1",
  "price": 27.9,
  "stock": 100,
  "available": true,
  "createdAt": "2026-12-03T15:50:57.438Z"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.

### CT15 — `GET /products/{id}` → 400

- **Teste executado:** `GET /products/abc` sem token
- **Status recebido:** 400 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "id deve ser um inteiro positivo",
  "requestId": "79371099-c617-469e-a637-38c0b2af33b7"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT16 — `GET /products/{id}` → 404

- **Teste executado:** `GET /products/99999` sem token
- **Status recebido:** 404 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Produto não encontrado",
  "requestId": "abd74032-fc12-4f4e-8064-a5726290fa92"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT17 — `POST /purchases` → 201

- **Teste executado:** `POST /purchases` com `Authorization: Bearer <token>`, corpo `{"items":[{"productId":2,"quantity":1}]}`
- **Status recebido:** 201 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "userId": {
      "type": "integer"
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer"
          },
          "productName": {
            "type": "string"
          },
          "unitPrice": {
            "type": "number"
          },
          "quantity": {
            "type": "integer"
          },
          "subtotal": {
            "type": "number"
          }
        }
      }
    },
    "total": {
      "type": "number"
    },
    "status": {
      "type": "string"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "id": 4,
  "userId": 2,
  "items": [
    {
      "productId": 2,
      "productName": "Feijão 1kg",
      "unitPrice": 8.49,
      "quantity": 1,
      "subtotal": 8.49
    }
  ],
  "total": 8.49,
  "status": "PAID",
  "createdAt": "2026-12-03T18:22:30.262Z"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.

### CT18 — `POST /purchases` → 400

- **Teste executado:** `POST /purchases` com `Authorization: Bearer <token>`, corpo `{"items":[]}`
- **Status recebido:** 400 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "items é obrigatório e deve conter ao menos um produto",
  "requestId": "c56af77b-034b-4c84-af6a-85a61beaf53d"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT19 — `POST /purchases` → 401

- **Teste executado:** `POST /purchases` sem token, corpo `{"items":[{"productId":2,"quantity":1}]}`
- **Status recebido:** 401 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Token de autenticação não informado. Use o header Authorization: Bearer <token>",
  "requestId": "a1762fca-c0b6-49f3-9528-2c9dee238375"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT20 — `POST /purchases` → 404

- **Teste executado:** `POST /purchases` com `Authorization: Bearer <token>`, corpo `{"items":[{"productId":99999,"quantity":1}]}`
- **Status recebido:** 404 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Produto 99999 não encontrado",
  "requestId": "751d05a4-b43f-485a-bb7b-e7d89c075986"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT21 — `POST /purchases` → 422

- **Teste executado:** `POST /purchases` com `Authorization: Bearer <token>`, corpo `{"items":[{"productId":7,"quantity":1}]}`
- **Status recebido:** 422 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Estoque insuficiente para o produto \"Macarrão 500g\" (disponível: 0)",
  "requestId": "f796eec9-c27a-40de-bb73-a71b13c8b6d1"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT22 — `GET /purchases` → 200

- **Teste executado:** `GET /purchases` com `Authorization: Bearer <token>`
- **Status recebido:** 200 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer"
      },
      "userId": {
        "type": "integer"
      },
      "items": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "productId": {
              "type": "integer"
            },
            "productName": {
              "type": "string"
            },
            "unitPrice": {
              "type": "number"
            },
            "quantity": {
              "type": "integer"
            },
            "subtotal": {
              "type": "number"
            }
          }
        }
      },
      "total": {
        "type": "number"
      },
      "status": {
        "type": "string"
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
[
  {
    "id": 1,
    "userId": 2,
    "items": [
      {
        "productId": 1,
        "productName": "Arroz 5kg",
        "unitPrice": 27.9,
        "quantity": 1,
        "subtotal": 27.9
      },
      {
        "productId": 2,
        "productName": "Feijão 1kg",
        "unitPrice": 8.49,
        "quantity": 2,
        "subtotal": 16.98
      }
    ],
    "total": 44.88,
    "status": "PAID",
    "createdAt": "2026-12-03T15:50:57.438Z"
  },
  {
    "id": 2,
    "userId": 2,
    "items": [
      {
        "productId": 3,
        "productName": "Café 500g",
        "unitPrice": 18.9,
        "quantity": 1,
        "subtotal": 18.9
      }
    ],
    "total": 18.9,
    "status": "PAID",
    "createdAt": "2026-12-03T15:50:57.438Z"
  },
  {
    "id": 4,
    "userId": 2,
    "items": [
      {
        "productId": 2,
        "productName": "Feijão 1kg",
        "unitPrice": 8.49,
        "quantity": 1,
        "subtotal": 8.49
      }
    ],
    "total": 8.49,
    "status": "PAID",
    "createdAt": "2026-12-03T18:22:30.262Z"
  }
]
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.

### CT23 — `GET /purchases` → 401

- **Teste executado:** `GET /purchases` sem token
- **Status recebido:** 401 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Token de autenticação não informado. Use o header Authorization: Bearer <token>",
  "requestId": "8f563317-c8fb-4cb0-abfd-666b1734e9a1"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT24 — `GET /purchases/{id}` → 200

- **Teste executado:** `GET /purchases/1` com `Authorization: Bearer <token>`
- **Status recebido:** 200 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "userId": {
      "type": "integer"
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer"
          },
          "productName": {
            "type": "string"
          },
          "unitPrice": {
            "type": "number"
          },
          "quantity": {
            "type": "integer"
          },
          "subtotal": {
            "type": "number"
          }
        }
      }
    },
    "total": {
      "type": "number"
    },
    "status": {
      "type": "string"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "id": 1,
  "userId": 2,
  "items": [
    {
      "productId": 1,
      "productName": "Arroz 5kg",
      "unitPrice": 27.9,
      "quantity": 1,
      "subtotal": 27.9
    },
    {
      "productId": 2,
      "productName": "Feijão 1kg",
      "unitPrice": 8.49,
      "quantity": 2,
      "subtotal": 16.98
    }
  ],
  "total": 44.88,
  "status": "PAID",
  "createdAt": "2026-12-03T15:50:57.438Z"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.

### CT25 — `GET /purchases/{id}` → 400

- **Teste executado:** `GET /purchases/abc` com `Authorization: Bearer <token>`
- **Status recebido:** 400 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "id deve ser um inteiro positivo",
  "requestId": "c729f508-1605-450b-b811-9c75dd2aaf4a"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT26 — `GET /purchases/{id}` → 401

- **Teste executado:** `GET /purchases/1` sem token
- **Status recebido:** 401 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Token de autenticação não informado. Use o header Authorization: Bearer <token>",
  "requestId": "177b08c3-f010-454e-a7f9-145b073726bb"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### CT27 — `GET /purchases/{id}` → 404

- **Teste executado:** `GET /purchases/99999` com `Authorization: Bearer <token>`
- **Status recebido:** 404 — **Resultado:** PASSOU

**JSON Schema esperado:**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**JSON recebido no corpo da resposta:**

```json
{
  "error": "Compra não encontrada",
  "requestId": "a9b52e48-d695-44a7-854d-f6345739859f"
}
```

**Possíveis erros identificados:**

- Nenhuma violação do schema.
- ℹ️ `details` não retornado (permitido, pois não é obrigatório)

### GET /health → 503 (não executado)

- **Teste executado:** nenhum. O status 503 só ocorre com a API degradada, o que não pôde ser reproduzido apenas com requisições.
- **JSON Schema esperado:** não definido no swagger (resposta sem `content`).
- **JSON recebido:** —
- **Possíveis erros identificados:** ausência de schema para a resposta 503 (ver item 3 da visão geral).
