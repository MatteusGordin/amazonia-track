# Documento de Especificação de Requisitos — DERS

**Projeto:** Amazônia Track — Sistema de Rastreabilidade de Lotes e Vendas B2B para Distribuidora de Polpas e Açaí
**Curso:** Análise e Desenvolvimento de Sistemas — FAAMA
**Equipe:**
- `[Nome Completo do Integrante 1]`
- `[Nome Completo do Integrante 2]`
- `[Nome Completo do Integrante 3]`
- `[Nome Completo do Integrante 4]`
- `[Nome Completo do Integrante 5]`
**Orientador:** Prof. Humberto Caio Camilo Leão
**Data:** Novembro de 2026
**Versão:** 1.0

## 1. Introdução

### 1.1 Objetivo

O Amazônia Track é um sistema destinado a uma distribuidora regional de açaí e polpas
regionais com atuação em Belém, Benevides e Ananindeua. O objetivo é substituir o
controle informal de validade, pedidos e caixa por uma plataforma única que garanta
rastreabilidade sanitária de cada lote, padronize o atacado B2B e conecte operação e
finanças automaticamente.

### 1.2 Escopo

O produto é dividido em dois ambientes complementares:

- **Portal Público B2B:** vitrine de produtos ativos com saldo válido calculado por PEPS,
  busca e filtros por categoria,montagem de pedido com desconto comercial, geração de
  romaneio em PDF e consulta pública de rastreio por código `PED-2026-XXX`.
- **ERP Câmara Fria:** autenticação JWT, Kanban de expedição, cadastro de lotes com
  semáforo sanitário, gestão de catálogo e carteira B2B, e fluxo de caixa consolidado.

Estão fora de escopo: integração com transportadoras, emissão de notas fiscais e
gateways de pagamento; o faturamento é registrado como condição comercial e o PIX é
tratado como liquidação declarada no pedido.

## 2. Técnicas de Elicitação e Análise das Três Dores do Cliente

### 2.1 Técnicas empregadas

| Técnica | Aplicação no projeto |
| --- | --- |
| Entrevista semiestruturada | Conversas com gestor de operação, responsável pela câmara fria e equipe comercial para mapear os três problemas reais. |
| Observação participante | Acompanhamento da separação de lotes e do recebimento de pedidos pelo WhatsApp. |
| Análise documental | Revisão de planilhas de validade, mensagens de pedidos e extratos de caixa fornecidos pelo cliente. |
| Brainstorming com a equipe | Priorização das dores e decisão pelo MVP com SCRUM Adaptado. |
| Prototipação | Maquete da vitrine e do Kanban para validação de fluxo com o cliente. |

### 2.2 Dor 1 — Perdas por vencimento sem controle PEPS

**Evidência:** a separação era feita pelo lote mais acessível na câmara, sem ordem de
validade, e não havia registro do lote vendido. Produtos próximos do vencimento
terminavam descartados por falta de visibilidade da validade.

**Análise:** não existia consulta ordenada por `dataValidade`, nem saldo por lote, nem
registro do código do lote no item vendido.

**Requisitos derivados:** RF02, RF03, RF04 e RF05.

### 2.3 Dor 2 — Pedidos de atacado desorganizados no WhatsApp

**Evidência:** os pedidos chegavam em mensagens soltas, sem código, sem consolidação de
itens, sem controle de status e sem confirmação de estoque antes da promessa de entrega.

**Análise:** era necessário um canal único com código sequencial, validação de saldo,
status explícitos e rastreio posterior pelo próprio cliente.

**Requisitos derivados:** RF04, RF05 e RF06.

### 2.4 Dor 3 — Descontrole financeiro entre vendas à vista, faturadas e custos de produção

**Evidência:** vendas `PIX_AVISTA` e `FATURADO_15D` / `FATURADO_30D` conviviam sem
distinção de liquidação, e o custo de produzir cada lote não era lançado no caixa.

**Análise:** faltavam lançamentos automáticos com `StatusPagamento` (`PAGO` ou
`A_RECEBER`), categorias (`VENDA_B2B`, `PRODUCAO_LOTE`, `INSUMO_FRUTA`, `LOGISTICA`) e
vínculos com pedido e lote.

**Requisitos derivados:** RF03, RF06 e RF07.

## 3. Requisitos Funcionais

| ID | Requisito | Implementação real |
| --- | --- | --- |
| RF01 | Autenticar operadores no ERP | `POST /api/auth/login` valida e-mail e senha com BCrypt e retorna `{ token, nome, email, role }`. Rotas `/api/admin/**` exigem `Authorization: Bearer <token>`; perfis `ADMIN` e `OPERADOR`. |
| RF02 | Consultar catálogo atacado com saldo válido | `GET /api/catalogo` usa `CatalogoService.listarAtivos()` e calcula `estoqueDisponivel` somando `quantidadeAtual` dos lotes com `dataValidade >= LocalDate.now()`. |
| RF03 | Registrar entrada de lote e despesa de produção | `POST /api/admin/lotes` → `LoteEstoqueService.cadastrarLote` define `quantidadeAtual = quantidadeInicial` e chama `FinanceiroService.registrarDespesaAutomatica` com `DESPESA`, `PRODUCAO_LOTE`, `PAGO`, `loteId` e descrição `Entrada de Lote <codigoLote> - <produto>`. `GET /api/admin/lotes` ordena por validade e calcula `StatusValidade` e `diasParaVencer`. |
| RF04 | Criar pedido B2B com baixa PEPS | `POST /api/pedidos/novo` gera `codigoPedido` no formato `PED-2026-NNN`, valida o saldo de lotes válidos, executa baixa fracionada com `codigoLoteSnapshot`, aplica 5% de desconto em `PIX_AVISTA` e salva com `status = ORCAMENTO`. |
| RF05 | Rastrear pedido e lotes sanitários | `GET /api/pedidos/rastrear/{codigoPedido}` retorna o pedido, os itens e `codigosLotes`, sem autenticação. |
| RF06 | Gerenciar expedição no Kanban | `GET /api/admin/pedidos` lista do mais recente para o mais antigo; `PUT /api/admin/pedidos/{id}/status` avança etapas, estorna lotes em `CANCELADO` e gera receita em `ENTREGUE`. |
| RF07 | Consolidar o fluxo de caixa | `GET /api/admin/financeiro` retorna `totalReceitasPagas`, `totalAReceber`, `totalDespesas`, `saldoLiquido` e `lancamentos` ordenados por `dataRegistro DESC, id DESC`. |
| RF08 | Administrar cadastros e emitir romaneio | `/api/admin/catalogo` (`GET`, `POST`, `PUT /{id}`, `PATCH /{id}/status`) e `/api/admin/clientes` (`GET`, `POST`); no navegador, o jsPDF gera o Romaneio Oficial e Certificado de Rastreabilidade B2B. |

## 4. Requisitos Não Funcionais

| ID | Requisito | Implementação real |
| --- | --- | --- |
| RNF01 | Senhas nunca armazenadas em texto claro | `BCryptPasswordEncoder` codifica a senha do administrador no `DataSeeder`, e `AuthController` usa `matches()` na autenticação. |
| RNF02 | Autenticação stateless com JWT de 24 horas | `JwtService` (JJWT 0.12.6) assina o token com `security.jwt.secret` e expiração `86400000` ms; `SecurityConfig` usa `SessionCreationPolicy.STATELESS`, `JwtAuthenticationFilter` e CORS para `localhost:*`, `127.0.0.1:*` e origem `null`. |
| RNF03 | Geração de PDF no cliente | O navegador converte a imagem do produto em Base64 com `FileReader` e gera o romaneio via jsPDF 2.5.1 carregado por CDN, sem servidor de relatórios. |
| RNF04 | Integridade transacional das operações | `@Transactional` em `PedidoB2BService`, `LoteEstoqueService`, `CatalogoService`, `ClienteB2BService` e `FinanceiroService`; falhas de regra de negócio lançam `RegraNegocioException` e são respondidas pelo `GlobalExceptionHandler` em JSON padronizado. |

## 5. Casos de Uso

| ID | Caso de Uso | Ator | Objetivo | Fluxo principal | Pós-condição | RF |
| --- | --- | --- | --- | --- | --- | --- |
| UC01 | Autenticar no ERP | Administrador / Operador | Acessar funções internas | Informa e-mail e senha; recebe JWT; shell valida o token | Sessão `STATELESS` ativa no navegador | RF01 |
| UC02 | Consultar catálogo e saldo PEPS | Cliente B2B (público) | Escolher produtos com validade válida | Acessa a vitrine; filtra por categoria ou nome; vê `estoqueDisponivel` | Saldo exibido conforme lotes não vencidos | RF02 |
| UC03 | Registrar entrada de lote | Operador | Incorporar produção à câmara fria | Seleciona produto, códigos, datas, quantidade e custo; confirma | Lote criado, saldo inicial igual ao produzido e despesa lançada | RF03 |
| UC04 | Montar e confirmar pedido B2B | Cliente B2B (público) | Comprar no atacado com rastreio | Seleciona itens, informa estabelecimento/CNPJ/cidade e condição; revisa; confirma; baixa PDF | Pedido `ORCAMENTO`, lotes baixados por PEPS e romaneio gerado | RF04, RF08 |
| UC05 | Rastrear pedido e lotes | Cliente B2B (público) | Consultar status e origem sanitária | Informa `PED-2026-XXX`; sistema retorna itens e códigos de lote | Rastreio exibido sem login | RF05 |
| UC06 | Avançar pedido e fechar caixa | Administrador / Operador | Operar expedição e finanças | No Kanban, avança etapa ou cancela; na entrega, sistema lança receita; consulta resumo | Status atualizado, estoque estornado no cancelamento e lançamento criado | RF06, RF07 |

## 6. Histórias de Usuário

| ID | História | Critérios de aceitação |
| --- | --- | --- |
| US01 | Como administrador, quero entrar com meu e-mail e senha para acessar o ERP, para que apenas a equipe autorizada opere o sistema. | Login inválido retorna erro padronizado; token JWT é enviado em todas as chamadas administrativas; 401 redireciona para `login.html`. |
| US02 | Como cliente B2B, quero ver o saldo válido de cada produto, para não pedir itens que estejam vencidos ou sem estoque. | `estoqueDisponivel` soma apenas lotes com `quantidadeAtual > 0` e validade futura; indicador verde, âmbar ou esgotado. |
| US03 | Como operador de câmara fria, quero cadastrar lotes com validade e custo, para controlar sanitariamente a produção e o caixa. | `quantidadeAtual = quantidadeInicial`; status `CRITICO` até 5 dias ou vencido, `ALERTA` de 6 a 15 dias e `NORMAL` acima de 15 dias; despesa automática com `loteId`. |
| US04 | Como cliente B2B, quero pedir no atacado e receber o romaneio, para ter comprovação dos lotes reservados. | Código `PED-2026-NNN`; baixa fracionada PEPS com `codigoLoteSnapshot`; 5% de desconto no PIX; PDF com itens, condição e total. |
| US05 | Como cliente B2B, quero rastrear meu pedido pelo código, para saber o status e os lotes sanitários alocados. | Consulta pública por `codigoPedido`; exibe status, estabelecimento, itens e `codigosLotes`; código inexistente retorna 404 em JSON. |
| US06 | Como gestor, quero mover pedidos no Kanban e ver o caixa, para acompanhar a operação sem planilhas. | Transição de status em um clique; cancelamento estorna lotes; `ENTREGUE` gera `RECEITA` com `PAGO` ou `A_RECEBER`; resumo com saldo líquido. |

## 7. Arquitetura Tecnológica

**Backend:** Java 21, Spring Boot 3.5.16, Maven Wrapper 3.9.9, PostgreSQL 18, Spring
Data JPA/Hibernate, Spring Security com JJWT 0.12.6, Lombok e Bean Validation. Pacotes:
`controller`, `service`, `repository`, `model`, `enums`, `dto`, `exception`, `security` e
`config`. Banco local `amazonia_track_db`, `ddl-auto=update`, credenciais em `.env`.

**Frontend:** HTML5 semântico, CSS3 modular com importação de `tokens.css` e
`components.css`, JavaScript ES6+ sem frameworks. Módulos `api.js` (fetch, formatação
BRL/data e helpers autenticados) e `ui.js` (modais e toasts); páginas públicas
`index.html` e `pedido.html`; ERP em `admin/` com `admin-shell.js`, `kanban.html`,
`lotes.html`, `catalogo-admin.html` e `financeiro.html`.

**Persistência e regras:** `LoteEstoqueRepository.findLotesDisponiveisPorProduto` usa
`quantidadeAtual > 0`, `dataValidade >= CURRENT_DATE` e `ORDER BY dataValidade ASC`.
`PedidoB2BService` encapsula o sequenciamento, a validação de saldo, o rateio PEPS, o
desconto e as automações financeiras. `DataSeeder` popula o ambiente quando a tabela `usuarios` está
vazia.

**Validação:** `mvnw clean test` com H2 em memória e teste de integração que comprova a
baixa 10 + 5 em dois lotes; fluxo E2E verificado por requisições HTTP reais; inspeção
visual das telas em 1920×1080.

## 8. Diagrama Entidade-Relacionamento

```mermaid
erDiagram
    usuarios {
        bigint id PK
        varchar nome
        varchar email UK
        varchar senha
        varchar role
    }
    clientes_b2b {
        bigint id PK
        varchar razaoSocial
        varchar nomeFantasia
        varchar cnpj
        varchar telefone
        varchar cidade
        numeric limiteCredito
        boolean ativo
    }
    produtos {
        bigint id PK
        varchar nome
        varchar categoria
        varchar unidadeMedida
        numeric precoAtacado
        varchar temperaturaIdeal
        text imagemBase64
        boolean ativo
    }
    lotes_estoque {
        bigint id PK
        varchar codigoLote UK
        bigint produto_id FK
        varchar camaraFria
        date dataFabricacao
        date dataValidade
        integer quantidadeInicial
        integer quantidadeAtual
        numeric custoUnitarioProducao
    }
    pedidos_b2b {
        bigint id PK
        varchar codigoPedido
        bigint cliente_b2b_id FK
        varchar nomeEstabelecimento
        varchar cnpjCliente
        varchar telefoneContato
        varchar cidade
        varchar formaPagamento
        varchar status
        numeric valorTotal
        timestamp dataCriacao
        date dataEntregaPrevista
    }
    itens_pedido {
        bigint id PK
        bigint pedido_id FK
        bigint produto_id FK
        bigint lote_alocado_id FK
        varchar codigoLoteSnapshot
        integer quantidade
        numeric precoUnitarioSnapshot
        numeric subtotal
    }
    tb_financeiro {
        bigint id PK
        varchar descricao
        varchar tipo
        varchar categoria
        numeric valor
        varchar statusPagamento
        timestamp dataRegistro
        bigint pedido_id
        bigint lote_id
    }

    produtos ||--o{ lotes_estoque : "possui"
    produtos ||--o{ itens_pedido : "compõe"
    lotes_estoque ||--o{ itens_pedido : "alocado em"
    clientes_b2b ||--o{ pedidos_b2b : "realiza"
    pedidos_b2b ||--o{ itens_pedido : "contém"
    pedidos_b2b ||--o{ tb_financeiro : "gera receita"
    lotes_estoque ||--o{ tb_financeiro : "gera despesa"
```

Os campos `pedido_id` e `lote_id` de `tb_financeiro` são vínculos lógicos opcionais
armazenados como `Long`, sem chave estrangeira física, conforme a entidade
`LancamentoFinanceiro`. A tabela `usuarios` não possui relacionamento com as demais.

## 9. Matriz Oficial de Requisitos

| Requisito | Original ou Incluído | Atendido (S ou N) | Justificativa / Observações |
| --- | --- | --- | --- |
| RF01 — Autenticação no ERP | Incluído | S | Decisão de segurança do projeto; `POST /api/auth/login`, BCrypt e JWT nas rotas `/api/admin/**`. |
| RF02 — Catálogo com saldo PEPS | Original | S | Dor 1; `GET /api/catalogo` calcula `estoqueDisponivel` somente com lotes válidos. |
| RF03 — Entrada de lotes e despesa | Original | S | Dores 1 e 3; `POST /api/admin/lotes`, semáforo sanitário e despesa `PRODUCAO_LOTE` automática. |
| RF04 — Pedido B2B com baixa fracionada | Original | S | Dor 2; `POST /api/pedidos/novo`, `PED-2026-NNN`, rateio PEPS, `codigoLoteSnapshot` e 5% no PIX. |
| RF05 — Rastreio público do pedido | Original | S | Dor 2; `GET /api/pedidos/rastrear/{codigoPedido}` devolve itens e `codigosLotes`. |
| RF06 — Kanban e automação de status | Original | S | Dores 2 e 3; `PUT /api/admin/pedidos/{id}/status` estorna no cancelamento e lança receita na entrega. |
| RF07 — Consolidação financeira | Original | S | Dor 3; `GET /api/admin/financeiro` com totais, saldo e extrato ordenado. |
| RF08 — Cadastros e romaneio PDF | Incluído | S | Melhoria de usabilidade; endpoints de catálogo/clientes e jsPDF no navegador. |
| RNF01 — Senhas com BCrypt | Incluído | S | `BCryptPasswordEncoder` no seeder e no login; nenhuma senha em claro. |
| RNF02 — JWT stateless de 24h | Incluído | S | JJWT 0.12.6, `86400000` ms, sessão `STATELESS`, CORS configurado e 401/403 em JSON. |
| RNF03 — PDF gerado no cliente | Incluído | S | jsPDF 2.5.1 via CDN no `pedido.js`, com dados do pedido e lotes reservados. |
| RNF04 — Transações ACID | Incluído | S | `@Transactional` nos serviços de pedido, lote, catálogo e financeiro; rollback em `RegraNegocioException`. |
