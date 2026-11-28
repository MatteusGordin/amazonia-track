# amazonia-track

Monorepo do projeto **Amazonia Track**.

```
amazonia-track/
├── backend/     # Java 21 · Spring Boot 3 · Maven · PostgreSQL · Security · JWT · Lombok
├── frontend/    # HTML5 semântico · CSS3 modular · JavaScript ES6+ (vanilla, sem frameworks)
└── docs/        # PDFs do desafio (regras de negócio — etapa seguinte)
```

## Estado atual

Esta é a **base do projeto**: estrutura, configuração e identidade visual. As regras de
negócio descritas em `docs/` ainda não foram implementadas.

## Base visual

- `frontend/assets/css/tokens.css` — paleta, tipografia, espaçamento, raios, sombras e
  a semântica de validade PEPS (seguro / alerta / crítico).
- `frontend/assets/css/components.css` — botões, badges, cards, tabelas densas, modais
  e toasts não-bloqueantes.
- `frontend/index.html` — página semântica que serve como vitrine dos componentes base.

Fonte: Google Fonts **Plus Jakarta Sans** (títulos) e **Inter** (dados/tabelas).
Valores financeiros e lotes usam `font-variant-numeric: tabular-nums`.

## Backend

Requisitos: **JDK 21+** e **PostgreSQL**. O Maven não é necessário: use o Wrapper
incluído (`mvnw` / `mvnw.cmd`, fixado na versão 3.9.9). Também há uma instalação local
em `C:\Users\USER\tools\apache-maven-3.9.9`.

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

O banco `amazonia_track_db` foi criado no PostgreSQL local. As credenciais ficam no
`.env` da raiz (ignorado pelo Git) e são importadas automaticamente via
`spring.config.import`. O modelo de dados é criado com `ddl-auto=update`.

Configuração via variáveis de ambiente (veja `.env.example`):

| Variável | Padrão |
| --- | --- |
| `DB_URL` | `jdbc:postgresql://localhost:5432/amazonia_track_db` |
| `DB_USERNAME` | `postgres` |
| `DB_PASSWORD` | *(vazio)* |
| `JPA_DDL_AUTO` | `update` |
| `JWT_SECRET` | *(vazio — obrigatório preencher ao ativar o JWT)* |
| `JWT_EXPIRATION_MS` | `3600000` |
| `SERVER_PORT` | `8080` |

```powershell
.\mvnw.cmd test
```

Os testes usam H2 em memória (`src/test/resources/application.properties`), então não
exigem PostgreSQL rodando.

## Modelo de dados

Entidades em `backend/src/main/java/com/amazonia/track/model` e enums em `.../enums`:
`Usuario`, `ClienteB2B`, `Produto`, `LoteEstoque`, `PedidoB2B`, `ItemPedido` e
`LancamentoFinanceiro`. Repositories em `.../repository`.

`LoteEstoqueRepository.findLotesDisponiveisPorProduto` implementa a regra PEPS: filtra
`quantidadeAtual > 0` e `dataValidade >= CURRENT_DATE`, ordenando por `dataValidade ASC`
e, portanto, nunca seleciona lotes vencidos.

## API e segurança

Login: `POST /api/auth/login` com `{ "email": "admin@amazoniatrack.com.br", "senha": "Amz@2026" }`.
Envie o JWT (24h) no header `Authorization: Bearer <token>` nas rotas administrativas.

Públicas: `GET /api/catalogo`, `POST /api/pedidos/novo` e
`GET /api/pedidos/rastrear/{codigoPedido}`. Protegidas: `/api/admin/**` (pedidos, lotes,
catálogo, financeiro e clientes). Erros são JSON padronizados: 400 (regra/validação),
401 (token ausente ou inválido), 403 (sem permissão) e 404 (não encontrado).

A massa inicial (`DataSeeder`) é aplicada somente quando a tabela de usuários está vazia.

## Frontend

Sem etapa de build: abra `frontend/index.html` no navegador, ou sirva a pasta com qualquer
servidor estático (ex.: `python -m http.server` dentro de `frontend/`).
