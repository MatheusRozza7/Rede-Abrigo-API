# Rede Abrigo API

Projeto academico para cadastro e gerenciamento de abrigos em situacoes de enchentes no Brasil.

## Ideia do projeto

Criar uma plataforma simples para centralizar informacoes de abrigos temporarios em periodos de enchente, facilitando o acesso da populacao e o gerenciamento pelas equipes responsaveis.

## Problema escolhido

Em cenarios de enchente, as informacoes sobre abrigos costumam ficar dispersas e desatualizadas. Isso dificulta saber:

- quais abrigos estao abertos
- quantas vagas ainda existem
- se o local aceita pets
- se possui acessibilidade

## Solução proposta

Desenvolver uma API REST com CRUD de abrigos e filtros de busca, acompanhada de um frontend para consulta e cadastro rapido.

A solucao permite:

- cadastrar abrigos
- listar e buscar abrigos por filtros (cidade, bairro, status, nome, pets, acessibilidade e vagas)
- atualizar dados e status
- remover abrigos
- manter validacoes de negocio (vagas e capacidade)

## Estrutura da solução

A solucao foi dividida em duas partes:

1. Backend (Node.js + Express + SQLite)
2. Frontend (React + Material UI + TailwindCSS)

Estrutura principal:

```txt
Rede Abrigo/
|-- database/
|   `-- redeabrigo.db
|-- frontend/
|   |-- src/
|   |-- package.json
|   `-- vite.config.ts
|-- database.js
|-- server.js
|-- package.json
|-- .env.example
|-- .gitignore
`-- README.md
```

## Tecnologias

- Node.js
- Express
- SQLite
- React
- Material UI
- TailwindCSS

## Como rodar o backend

1. Instale as dependencias:

```bash
npm install
```

2. Inicie o servidor:

```bash
npm run dev
```

ou

```bash
npm start
```

Servidor backend:

```txt
http://localhost:3000
```

O banco SQLite e a tabela `abrigos` sao criados automaticamente ao iniciar.

## Seguranca basica (backend)

Foram adicionadas protecoes simples:

- `helmet` para headers de seguranca HTTP
- `express-rate-limit` para limitar excesso de requisicoes
- `cors` com lista de origens permitidas por variavel de ambiente
- limite de payload JSON em `100kb`

Opcional: crie `.env` na raiz usando `.env.example`:

```txt
PORT=3000
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

## Como rodar o frontend

```bash
cd frontend
npm install
npm run dev
```

Servidor frontend:

```txt
http://localhost:5173
```

Para mudar a URL da API no frontend, crie `frontend/.env`:

```txt
VITE_API_URL=http://localhost:3000
```

## Rotas da API

### `GET /abrigos`

Lista todos os abrigos e permite filtros por query params.

Exemplos:

- `/abrigos?cidade=Porto Alegre`
- `/abrigos?bairro=Centro`
- `/abrigos?status=aberto`
- `/abrigos?aceita_pets=1`
- `/abrigos?acessibilidade=1`
- `/abrigos?nome=Escola`
- `/abrigos?com_vagas=1`
- `/abrigos?cidade=Porto Alegre&status=aberto&com_vagas=1`

### `GET /abrigos/:id`

Busca um abrigo pelo id.

### `POST /abrigos`

Cadastra um novo abrigo.

Body exemplo:

```json
{
  "nome": "Escola Municipal Centro",
  "endereco": "Rua das Flores, 100",
  "bairro": "Centro",
  "cidade": "Porto Alegre",
  "telefone": "(51) 99999-9999",
  "capacidade_total": 120,
  "vagas_disponiveis": 45,
  "aceita_pets": 1,
  "acessibilidade": 1,
  "itens_necessarios": "agua, cobertores, alimentos",
  "status": "aberto"
}
```

### `PUT /abrigos/:id`

Atualiza um abrigo existente pelo id.

Regra de negocio:

- se `vagas_disponiveis` for `0`, o `status` vira `lotado` automaticamente

### `DELETE /abrigos/:id`

Remove um abrigo pelo id.

## Observacoes

- `id` e autoincrement
- `status` tem valor padrao `aberto`
- `aceita_pets` e `acessibilidade` usam `0` e `1`
- queries SQL parametrizadas com `?`
- `vagas_disponiveis` nao pode ser negativa
- `vagas_disponiveis` nao pode ser maior que `capacidade_total`
