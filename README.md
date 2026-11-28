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

Requisitos: **JDK 21+**, **Maven 3.9+** e **PostgreSQL**.

```bash
cd backend
mvn spring-boot:run
```

Configuração via variáveis de ambiente (veja `.env.example`):

| Variável | Padrão |
| --- | --- |
| `DB_URL` | `jdbc:postgresql://localhost:5432/amazonia_track` |
| `DB_USERNAME` | `postgres` |
| `DB_PASSWORD` | *(vazio)* |
| `JPA_DDL_AUTO` | `update` |
| `JWT_SECRET` | *(vazio — obrigatório preencher ao ativar o JWT)* |
| `JWT_EXPIRATION_MS` | `3600000` |
| `SERVER_PORT` | `8080` |

```bash
mvn test
```

Os testes usam H2 em memória (`src/test/resources/application.properties`), então não
exigem PostgreSQL rodando.

## Frontend

Sem etapa de build: abra `frontend/index.html` no navegador, ou sirva a pasta com qualquer
servidor estático (ex.: `python -m http.server` dentro de `frontend/`).
