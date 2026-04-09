# API de Livros

API REST desenvolvida com Node.js, Express e SQLite para gerenciamento de livros.

## Como executar

```bash
npm install
npm run dev
```

A API estará disponível em:

`http://localhost:3000`

## Banco de dados

A aplicação utiliza SQLite com o arquivo `livros.db`.

Ao iniciar pela primeira vez, a tabela `livros` é criada automaticamente com 20 registros iniciais.

## Endpoints

### GET /
Retorna uma mensagem indicando que a API está funcionando.

### GET /api/livros
Lista todos os livros.

### GET /api/livros/:id
Busca um livro pelo ID.

### GET /api/livros?genero=Fantasia
Filtra livros por gênero.

### GET /api/livros?ordem=titulo&direcao=asc
Ordena os livros por título.

### GET /api/livros?ordem=nota&direcao=desc
Ordena os livros por nota.

### GET /api/livros?pagina=1&limite=5
Retorna os livros com paginação.

### POST /api/livros
Cria um novo livro.

### PUT /api/livros/:id
Atualiza um livro completo pelo ID.

### DELETE /api/livros/:id
Remove um livro pelo ID.

## Status codes

- 200 OK
- 201 Created
- 204 No Content
- 400 Bad Request
- 404 Not Found
- 500 Internal Server Error

## Validações implementadas

- Título é obrigatório
- Autor é obrigatório
- Ano é obrigatório
- Ano deve ser um número maior que zero
- Gênero é obrigatório
- Nota é obrigatória
- Nota deve ser um número
- Nota deve estar entre 0 e 10

## Autor

Pietro Antônio Leite de Freitas