# amazonia-track

Plataforma B2B da **Amazônia Track** para distribuição atacadista de açaí e polpas
regionais no Pará. O sistema cobre desde a vitrine pública de pedidos até o ERP interno
de expedição, com rastreabilidade sanitária de lotes por PEPS (Primeiro que Entra,
Primeiro que Sai) e integração automática entre estoque e fluxo de caixa.

## Visão geral

- **Vitrine pública**: catálogo atacado com saldo válido calculado em tempo real, busca,
  filtros, pedido rápido B2B e consulta de rastreio por código.
- **Pedido B2B**: baixa fracionada PEPS com gravação do código exato de cada lote
  (`codigoLoteSnapshot`), desconto comercial de 5% no PIX à vista e romaneio em PDF com
  certificado de rastreabilidade.
- **ERP**: expedição em Kanban, gestão de lotes/câmara fria, catálogo e fluxo de caixa.
- **Regras automáticas**: entrada de lote gera despesa `PRODUCAO_LOTE`; entrega gera
  receita `VENDA_B2B` (`PAGO` no PIX, `A_RECEBER` no faturado); cancelamento estorna o
  estoque reservado.

As regras de negócio do desafio estão em `docs/`.

## Arquitetura

```
amazonia-track/
├── backend/
│   └── src/main/java/com/amazonia/track/
│       ├── controller/    REST público e /api/admin/**
│       ├── service/       regras transacionais (@Transactional)
│       ├── repository/    Spring Data JPA + query PEPS
│       ├── model/         entidades JPA
│       ├── enums/         status, categorias, formas de pagamento
│       ├── dto/           requests/responses com campos calculados
│       ├── exception/     RegraNegocioException + @RestControllerAdvice
│       ├── security/      JwtService, filtro e SecurityConfig
│       └── config/        DataSeeder
└── frontend/
    ├── index.html, pedido.html        área pública
    ├── admin/                          ERP (shell + 4 módulos)
    └── assets/{css,js}/               tokens, componentes e módulos ES6
```

**Backend**: Java 21, Spring Boot 3.5.16, Maven Wrapper 3.9.9, PostgreSQL, Spring
Security com JWT JJWT 0.12.6, Lombok e validação Bean Validation. Transações ACID nas
operações de pedido, lote e financeiro.

**Frontend**: HTML5 semântico, CSS3 modular (`tokens.css` → `components.css` → folhas
por tela) e JavaScript ES6+ Vanilla com `fetch`. Sem frameworks e sem etapa de build.
Identidade visual agroindustrial: roxo açaí profundo, verde floresta, tipografia
Plus Jakarta Sans/Inter e numeral tabular em valores e lotes.

## Credenciais e acesso

| Recurso | Valor |
| --- | --- |
| ERP | `admin@amazoniatrack.com.br` / `Amz@2026` |
| Banco | `jdbc:postgresql://localhost:5432/amazonia_track_db` |
| Usuário do banco | `postgres` (senha apenas no `.env` local, ignorado pelo Git) |
| JWT | 24 horas |

## Como executar

### Backend

Requisitos: JDK 21+ e PostgreSQL com o banco `amazonia_track_db` criado.

```powershell
cd backend
.\mvnw.cmd clean test
.\mvnw.cmd spring-boot:run
```

API em `http://localhost:8080/api`. Variáveis de ambiente em `.env.example`; o `.env`
da raiz é importado automaticamente via `spring.config.import`.

### Frontend

Sem build. Use um servidor estático (necessário para os módulos ES6):

```powershell
cd frontend
python -m http.server 5500
```

- Vitrine: `http://localhost:5500/index.html`
- Pedido B2B: `http://localhost:5500/pedido.html`
- ERP: `http://localhost:5500/admin/login.html`

O CORS do backend aceita `http://localhost:*`, `http://127.0.0.1:*` e origens locais
`null`.

## Massa inicial

`DataSeeder` roda apenas quando a tabela de usuários está vazia: 1 administrador,
4 clientes B2B da região, 6 produtos, 10 lotes (7 `NORMAL`, 2 `ALERTA`, 1 `CRITICO`),
6 pedidos (2 `ORCAMENTO`, 1 `SEPARACAO_CAMARA`, 1 `EM_ROTA`, 2 `ENTREGUE`) e 12
lançamentos financeiros.

Valores iniciais: receitas liquidadas R$ 17.812,50, a receber R$ 22.570,00 e despesas
de produção R$ 39.690,00. O saldo líquido negativo reflete o investimento inicial em
estoque da câmara fria; o valor a receber já cobre integralmente esse investimento.

## API

- Públicas: `POST /api/auth/login`, `GET /api/catalogo`, `POST /api/pedidos/novo`,
  `GET /api/pedidos/rastrear/{codigoPedido}`.
- Protegidas: `/api/admin/pedidos`, `/api/admin/lotes`, `/api/admin/catalogo`,
  `/api/admin/financeiro`, `/api/admin/clientes`.
- Erros padronizados em JSON: 400 (regra/validação), 401 (token ausente/inválido),
  403 (sem permissão) e 404 (não encontrado).

## Validação

- `.\mvnw.cmd clean test`: 3 testes, incluindo integração PEPS (baixa 10 + 5).
- Fluxo E2E por requisições reais: pedido → baixa fracionada → Kanban até `ENTREGUE` →
  receita automática → novo lote → despesa automática.
- Inspeção visual em 1920×1080 de todas as páginas, com KPIs e tabelas alinhados e
  numeral tabular.

## Roteiro de 7 prints para apresentação

1. **Vitrine atacado** — catálogo com saldos válidos, badges `-18°C` e preços tabulares.
2. **Rastreio público** — modal com status, itens e códigos exatos dos lotes sanitários.
3. **Pedido B2B** — seleção de itens, formulário do comprador e resumo com 5% no PIX.
4. **Romaneio PDF** — sucesso do pedido com lotes PEPS reservados e certificado baixado.
5. **Kanban de expedição** — 5 KPIs, 4 colunas e cards com ações rápidas.
6. **Drill-down do pedido** — tabela com `codigoLoteSnapshot`, quantidade e subtotal.
7. **Fluxo de caixa** — KPIs e extrato com vínculos `PED-2026-XXX` / `LOTE-2026-XXA`.
