# Divisão de Sprints e Equipe

**Projeto:** Amazônia Track — Sistema de Rastreabilidade de Lotes e Vendas B2B para Distribuidora de Polpas e Açaí
**Curso:** Análise e Desenvolvimento de Sistemas — FAAMA
**Equipe:** [Integrante 1], [Integrante 2], [Integrante 3], [Integrante 4] e [Integrante 5]
**Orientador:** Prof. Humberto Caio Camilo Leão
**Data:** Novembro de 2026
**Versão:** 1.0

## 1. Organização geral

O projeto adota **SCRUM Adaptado**, conforme orientação do edital. A Daily foi
substituída por encontro **Weekly** de alinhamento, e cada sprint termina com validação
do MVP junto ao cliente e Sprint Review. O cronograma prevê três sprints distribuídos
na segunda quinzena de maio e primeira e segunda quinzenas de junho, seguidos de
finalização e Project Review.

| Integrante | Papel no projeto | Foco principal |
| --- | --- | --- |
| [Integrante 1] | Líder da equipe (conforme edital) | Arquitetura, serviços de pedido/financeiro e contrato da API |
| [Integrante 2] | Frontend e identidade visual | Design system, vitrine, pedido B2B e shell do ERP |
| [Integrante 3] | Backend, qualidade e documentação | Serviços de catálogo/lote, testes, DERS e auditoria final |
| [Integrante 4] | Backend e dados | Modelo JPA, repositories, segurança, controllers e seeder |
| [Integrante 5] | Frontend e integração | Módulos de API, rastreio, login ERP e telas administrativas |

A divisão foi feita por entrega verificável: cada integrante possui pelo menos uma
entrega de backend ou frontend em cada sprint, e o conjunto das três sprints soma
**8 entregas de backend e 8 de frontend**, mais a cargo de qualidade e documentação.

## 2. Visão consolidada das sprints

| Sprint | Período | Objetivo | Entregas de backend | Entregas de frontend |
| --- | --- | --- | --- | --- |
| Sprint 1 | 2ª quinzena de maio | Fundação, modelo de dados e regras PEPS | Maven/Spring Boot, 7 entidades, 9 enums, repositories, `CatalogoService` e `LoteEstoqueService` | Design tokens, componentes, vitrine estática e consumo de `GET /api/catalogo` |
| Sprint 2 | 1ª quinzena de junho | API, segurança e jornada pública B2B | `PedidoB2BService`, `FinanceiroService`, JWT, controllers, `DataSeeder` e testes | Pedido com PEPS, romaneio jsPDF, rastreio público e login do ERP |
| Sprint 3 | 2ª quinzena de junho | ERP completo e auditoria final | Controllers administrativos, ajuste financeiro do seeder e validação E2E | Shell ERP, Kanban, lotes, catálogo administrativo e fluxo de caixa |

## 3. Sprint 1 — Fundação, modelo de dados e regras PEPS

**Objetivo:** deixar o monorepo compilável, o banco modelado e a regra PEPS implementada
no backend, com a base visual corporativa pronta no frontend.

| Integrante | Entrega de Backend | Entrega de Frontend | Resultado verificável |
| --- | --- | --- | --- |
| [Integrante 1] | `pom.xml` com Spring Boot 3.5.16, Java 21, PostgreSQL, Security, JWT e Lombok; `application.properties`; entidades `Usuario`, `ClienteB2B`, `Produto` e enums `Role`, `CategoriaProduto`, `UnidadeMedida` | — | `mvnw clean compile` com as primeiras entidades |
| [Integrante 4] | Entidades `LoteEstoque`, `PedidoB2B`, `ItemPedido`, `LancamentoFinanceiro`, enums de status e os 7 repositories, incluindo `findLotesDisponiveisPorProduto` com `quantidadeAtual > 0`, `dataValidade >= CURRENT_DATE` e `ORDER BY dataValidade ASC` | — | 7 tabelas criadas por `ddl-auto=update` |
| [Integrante 3] | `CatalogoService`, `LoteEstoqueService`, `RegraNegocioException`, `RecursoNaoEncontradoException` e `GlobalExceptionHandler` | Estrutura semântica de `pedido.html` | Cálculo de `estoqueDisponivel` e de `StatusValidade` com `diasParaVencer` |
| [Integrante 2] | — | `tokens.css`, `components.css` e `index.html` com topbar institucional e faixa executiva em `#3B0D36` | Base visual sem gradientes, com tipografia Plus Jakarta Sans/Inter |
| [Integrante 5] | — | `api.js`, `ui.js` e `vitrine.js` com filtros, busca e consumo de `GET /api/catalogo` | Vitrine exibindo badges `-18°C`, unidade, saldo e preço tabular |

## 4. Sprint 2 — Segurança, API e jornada pública B2B

**Objetivo:** entregar autenticação JWT, os endpoints REST e a jornada completa do
cliente B2B, do pedido ao rastreio e ao romaneio em PDF.

| Integrante | Entrega de Backend | Entrega de Frontend | Resultado verificável |
| --- | --- | --- | --- |
| [Integrante 1] | `PedidoB2BService` (código `PED-2026-NNN`, validação de saldo, baixa fracionada, 5% no PIX, estorno e receita) e `FinanceiroService` com `obterResumoConsolidado()` | — | Teste de integração com baixa 10 + 5 em dois lotes |
| [Integrante 4] | `SecurityConfig`, `JwtService`, `JwtAuthenticationFilter`, `AuthController`, controllers administrativos, CORS e `DataSeeder` | — | Login retorna JWT; `/api/admin/**` sem token responde 401 em JSON |
| [Integrante 3] | `PedidoB2BServiceIntegrationTest` e validação do fluxo por requisições HTTP reais | Revisão de acessibilidade e alinhamento das telas públicas | `mvnw test` com 3 testes verdes |
| [Integrante 2] | — | `pedido.js`, modais de confirmação e sucesso e geração do Romaneio Oficial com jsPDF | PDF com dados do cliente, itens, lotes, condição e total |
| [Integrante 5] | — | Modal de rastreio em `vitrine.js` e `admin/login.html`, `login.css`, `login.js` | Rastreio público mostra `codigosLotes`; login armazena o JWT |

## 5. Sprint 3 — ERP completo e auditoria final

**Objetivo:** concluir os quatro módulos internos, equilibrar os números iniciais e
validar a solução de ponta a ponta para a apresentação.

| Integrante | Entrega de Backend | Entrega de Frontend | Resultado verificável |
| --- | --- | --- | --- |
| [Integrante 1] | `AdminPedidoController` e `AdminFinanceiroController`; auditoria financeira do `DataSeeder` | Revisão final do contrato entre telas e API | `GET /api/admin/pedidos` e `GET /api/admin/financeiro` coerentes com o Kanban |
| [Integrante 4] | `AdminLoteController`, `AdminCatalogoController` e `AdminClienteController`; ajustes de consultas e DDL | — | CRUD administrativo completo com `POST`, `PUT`, `PATCH` e consultas ordenadas |
| [Integrante 2] | — | `admin-shell.js`, `admin.css`, `kanban.html` e `kanban.js` | 5 KPIs, 4 colunas, ações rápidas, cancelamento e drill-down com `codigoLoteSnapshot` |
| [Integrante 5] | — | `lotes.html`/`lotes.js` e `catalogo-admin.html`/`catalogo-admin.js` | Formulário com custo total em tempo real, tabela PEPS e upload Base64 com preview |
| [Integrante 3] | Validação E2E final: pedido, baixa PEPS, entrega, receita, novo lote e despesa | `financeiro.html`/`financeiro.js`, `README.md`, `DERS_Amazonia_Track.md` e este documento | Banco limpo com 10 lotes (7/2/1), 6 pedidos e 12 lançamentos; documentação versionada |

## 6. Matriz de carga por integrante

| Integrante | Backend | Frontend | Qualidade / documentação | Total de entregas |
| --- | --- | --- | --- | --- |
| [Integrante 1] | 4 | 0 | 1 | 5 |
| [Integrante 2] | 0 | 3 | 0 | 3 |
| [Integrante 3] | 1 | 2 | 3 | 6 |
| [Integrante 4] | 3 | 0 | 0 | 3 |
| [Integrante 5] | 0 | 3 | 0 | 3 |
| **Total** | **8** | **8** | **4** | **20** |

A aparente concentração de backend no líder é compensada pela coordenação das
entregas, pela revisão de contrato e pela auditoria financeira; [Integrante 3] concentra o cargo
de qualidade e documentação, enquanto [Integrante 2] e [Integrante 5] concentram a implementação das
interfaces.

## 7. Cerimônias e Definition of Done

| Cerimônia | Frequência | Objetivo |
| --- | --- | --- |
| Weekly | Semanal | Substitui a Daily: alinhamento de impedimentos e prioridades |
| Sprint Planning | Início de cada sprint | Seleção do backlog e distribuição entre os integrantes |
| Sprint Review | Fim de cada sprint | Validação do MVP com o cliente e demonstração por prints |
| Retrospectiva | Fim de cada sprint | Ajustes de processo e divisão de trabalho |

Uma entrega só é considerada concluída quando: compila (`mvnw clean test` para backend),
não contém conteúdo provisório, segue a identidade visual definida em `tokens.css`, possui
endpoint ou tela verificável por requisição real, e está versionada no repositório Git.

## 8. Rastreabilidade das sprints com os requisitos

| Requisito | Sprint 1 | Sprint 2 | Sprint 3 |
| --- | --- | --- | --- |
| RF01 — Autenticação no ERP | Modelo `Usuario` e `Role` | `SecurityConfig`, JWT e `AuthController` | Validação de sessão no shell ERP |
| RF02 — Catálogo com saldo PEPS | `CatalogoService` e query de lotes | `GET /api/catalogo` na vitrine | Filtros e indicadores na tabela administrativa |
| RF03 — Lotes e despesa automática | `LoteEstoqueService` e semáforo | Lançamento de despesa no seeder | Tela de entrada de lotes e KPIs de câmara fria |
| RF04 — Pedido B2B PEPS | Modelo `PedidoB2B` e `ItemPedido` | `PedidoB2BService` e desconto PIX | Kanban e drill-down dos lotes reservados |
| RF05 — Rastreio público | Snapshot do código do lote | Modal de rastreio na vitrine | Validação final do fluxo público |
| RF06 — Expedição e status | Enums de status | Automação de receita e estorno | Kanban com transições e cancelamento |
| RF07 — Consolidação financeira | Entidade `LancamentoFinanceiro` | `FinanceiroService` e resumo | Tela de fluxo de caixa e auditoria dos valores |
| RF08 — Cadastros e PDF | Entidades de catálogo e clientes | Login ERP e romaneio jsPDF | Telas administrativas completas |
| RNF01 a RNF04 | Design tokens e transações nos serviços | BCrypt, JWT 24h, jsPDF e ACID | Validação E2E, documentação e inspeção em 1920×1080 |

## 9. Apresentação final

Conforme as regras do edital, a apresentação dura de 10 a 15 minutos por equipe, com
sessão de perguntas de até 5 minutos. A demonstração utiliza somente prints, com o
seguinte roteiro: vitrine atacado, rastreio público, pedido B2B, romaneio PDF, Kanban de
expedição, drill-down do pedido e fluxo de caixa.

A equipe deve comparecer com a câmera ligada. O material de apoio é o par
`DERS_Amazonia_Track.md` e `Divisao_Sprints_Equipe.md`, além do `README.md` com os
comandos de execução e as credenciais de acesso.
