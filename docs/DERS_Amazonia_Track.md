# Documento de Especificação de Requisitos — DERS

**Projeto:** Amazônia Track — Sistema de Rastreabilidade de Lotes e Vendas B2B para Distribuidora de Polpas e Açaí
**Curso:** Análise e Desenvolvimento de Sistemas — FAAMA
**Equipe:** Matteus Gordin, Willian, Jaiel e Ricardo
**Orientador:** Prof. Adriell Amaral Silva Rocha
**Data:** Novembro de 2026
**Versão:** 1.0

## 1. Introdução

### 1.1 Objetivo

O Amazônia Track organiza a venda atacadista de açaí e polpas de uma distribuidora do Pará. A ideia é simples: saber quais lotes podem ser vendidos, vender nessa ordem e registrar quanto cada coisa custou e rendeu.

### 1.2 Escopo

O sistema tem duas partes:

- **Portal público B2B:** o cliente vê os produtos ativos, monta o pedido, recebe o romaneio em PDF e consulta o rastreio pelo código `PED-2026-XXX`.
- **ERP da câmara fria:** a equipe interna controla pedidos, lotes, catálogo e caixa.

Não entram nesta versão: nota fiscal, gateway de pagamento e integração com transportadora.

## 2. Como levantamos os requisitos

### 2.1 O que fizemos

- Conversas com o gestor da distribuidora e com quem trabalha na câmara fria.
- Observação da separação de lotes e do recebimento de pedidos.
- Leitura das planilhas de validade, mensagens de pedido e extratos do caixa.
- Discussão em equipe para escolher o que entrar no primeiro MVP.
- Uma maquete simples da vitrine e do Kanban, mostrada ao cliente.

### 2.2 Dor 1 — Produto vencido

Os lotes eram separados pelo mais perto da porta, não pelo que vencia antes. Não havia registro de qual lote saiu em cada venda. Resultado: produto era descartado sem ninguém perceber. Daqui vieram RF02, RF03, RF04 e RF05.

### 2.3 Dor 2 — Pedido no WhatsApp

Os pedidos chegavam em mensagens soltas, sem código, sem status e sem conferência de estoque. Daqui vieram RF04, RF05 e RF06.

### 2.4 Dor 3 — Caixa desorganizado

PIX e faturado eram tratados da mesma forma, e o custo de produzir os lotes não aparecia no caixa. Daqui vieram RF03, RF06 e RF07.

## 3. Requisitos Funcionais

| ID | Requisito | Como está no sistema |
| --- | --- | --- |
| RF01 | Entrar no ERP | `POST /api/auth/login` confere e-mail e senha com BCrypt e devolve `{ token, nome, email, role }`. As rotas `/api/admin/**` pedem `Authorization: Bearer <token>`. Perfis: `ADMIN` e `OPERADOR`. |
| RF02 | Ver catálogo com saldo válido | `GET /api/catalogo` usa `CatalogoService.listarAtivos()`. O campo `estoqueDisponivel` soma `quantidadeAtual` dos lotes com `dataValidade >= LocalDate.now()`. |
| RF03 | Cadastrar lote e lançar despesa | `POST /api/admin/lotes` chama `LoteEstoqueService.cadastrarLote`, define `quantidadeAtual = quantidadeInicial` e cria uma `DESPESA`/`PRODUCAO_LOTE`/`PAGO` com `loteId` e descrição `Entrada de Lote <codigoLote> - <produto>`. `GET /api/admin/lotes` ordena por validade e calcula `StatusValidade` e `diasParaVencer`. |
| RF04 | Fazer pedido B2B | `POST /api/pedidos/novo` gera `PED-2026-NNN`, confere o saldo, baixa os lotes em pedaços com `codigoLoteSnapshot`, aplica 5% de desconto em `PIX_AVISTA` e salva com `status = ORCAMENTO`. |
| RF05 | Rastrear pedido | `GET /api/pedidos/rastrear/{codigoPedido}` devolve o pedido, os itens e `codigosLotes`, sem precisar de login. |
| RF06 | Movimentar a expedição | `GET /api/admin/pedidos` lista do mais recente para o mais antigo. `PUT /api/admin/pedidos/{id}/status` muda a etapa, devolve estoque em `CANCELADO` e cria receita em `ENTREGUE`. |
| RF07 | Ver o caixa | `GET /api/admin/financeiro` devolve `totalReceitasPagas`, `totalAReceber`, `totalDespesas`, `saldoLiquido` e os `lancamentos` ordenados por `dataRegistro DESC, id DESC`. |
| RF08 | Cuidar dos cadastros e gerar o PDF | `/api/admin/catalogo` tem `GET`, `POST`, `PUT /{id}` e `PATCH /{id}/status`; `/api/admin/clientes` tem `GET` e `POST`. No navegador, o jsPDF gera o Romaneio Oficial e Certificado de Rastreabilidade B2B. |

## 4. Requisitos Não Funcionais

| ID | Requisito | Como está no sistema |
| --- | --- | --- |
| RNF01 | Senha protegida | `BCryptPasswordEncoder` codifica a senha no `DataSeeder`, e o `AuthController` usa `matches()` no login. Nenhuma senha fica em texto claro. |
| RNF02 | Login sem sessão no servidor | `JwtService` usa JJWT 0.12.6, validade de `86400000` ms (24h) e `security.jwt.secret`. `SecurityConfig` define `SessionCreationPolicy.STATELESS`, `JwtAuthenticationFilter`, CORS para `localhost:*`, `127.0.0.1:*` e origem `null`, e respostas 401/403 em JSON. |
| RNF03 | PDF feito no navegador | jsPDF 2.5.1 é carregado por CDN em `pedido.js`. O pdf sai com dados do pedido e lotes reservados, sem servidor de relatório. |
| RNF04 | Opera segura | `@Transactional` em `PedidoB2BService`, `LoteEstoqueService`, `CatalogoService`, `ClienteB2BService` e `FinanceiroService`. Se uma regra falha, `RegraNegocioException` volta como 400 pelo `GlobalExceptionHandler` e nada fica pela metade. |

## 5. Casos de Uso

| ID | Caso de uso | Quem usa | O que faz | Resultado | RF |
| --- | --- | --- | --- | --- | --- |
| UC01 | Entrar no ERP | Admin ou operador | Informa e-mail e senha e recebe o JWT | Rotas internas liberadas | RF01 |
| UC02 | Ver catálogo | Cliente B2B | Abre a vitrine, filtra e vê o saldo | Só aparece lote válido | RF02 |
| UC03 | Cadastrar lote | Operador | Informa produto, datas, quantidade e custo | Lote criado e despesa lançada | RF03 |
| UC04 | Fazer pedido | Cliente B2B | Escolhe itens, preenche os dados, confirma e baixa o PDF | Pedido `ORCAMENTO` com lotes reservados | RF04, RF08 |
| UC05 | Rastrear | Cliente B2B | Digita `PED-2026-XXX` | Vê status, itens e códigos de lote | RF05 |
| UC06 | Operar a expedição | Admin ou operador | Avança etapa, cancela ou marca entregue | Estoque e caixa atualizados | RF06, RF07 |

## 6. Histórias de Usuário

| ID | História | Como verificamos |
| --- | --- | --- |
| US01 | Como admin, quero entrar com e-mail e senha para usar o ERP. | Login errado dá erro em JSON; Token JWT nas chamadas internas; 401 volta para o login. |
| US02 | Como cliente, quero ver o saldo válido para não pedir produto vencido. | `estoqueDisponivel` soma só lotes com `quantidadeAtual > 0` e validade futura; indicador verde, âmbar ou esgotado. |
| US03 | Como operador, quero cadastrar lotes com validade e custo. | `quantidadeAtual = quantidadeInicial`; `CRITICO` até 5 dias ou vencido, `ALERTA` de 6 a 15, `NORMAL` acima disso; despesa com `loteId`. |
| US04 | Como cliente, quero pedir no atacado e levar o romaneio. | Código `PED-2026-NNN`; baixa fracionada com `codigoLoteSnapshot`; 5% no PIX; PDF com itens, condição e total. |
| US05 | Como cliente, quero rastrear pelo código. | Consulta pública retorna status, estabelecimento, itens e `codigosLotes`; código inexistente dá 404 em JSON. |
| US06 | Como gestor, quero ver o Kanban e o caixa sem planilha. | Um clique muda a etapa; cancelar estorna o estoque; entregar cria `RECEITA` `PAGO` ou `A_RECEBER`; resumo mostra o saldo. |

## 7. Arquitetura

O backend usa Java 21, Spring Boot 3.5.16, Maven Wrapper 3.9.9, PostgreSQL 18, Spring Data JPA, Spring Security com JJWT 0.12.6, Lombok e Bean Validation. O código fica em `controller`, `service`, `repository`, `model`, `enums`, `dto`, `exception`, `security` e `config`. O banco local é `amazonia_track_db`, com `ddl-auto=update` e credenciais no `.env`.

O frontend usa HTML5, CSS por camadas (`tokens.css`, `components.css` e folhas por tela) e JavaScript ES6 sem frameworks. Existem os módulos `api.js` e `ui.js`, as páginas públicas `index.html` e `pedido.html`, e o ERP em `admin/`.

A regra PEPS está em `LoteEstoqueRepository.findLotesDisponiveisPorProduto`: `quantidadeAtual > 0`, `dataValidade >= CURRENT_DATE` e `ORDER BY dataValidade ASC`. `PedidoB2BService` cuida do código do pedido, da baixa por lote, do desconto e dos lançamentos. `DataSeeder` popula o banco quando a tabela `usuarios` está vazia.

Para validar, usamos `mvnw clean test` com H2 em memória, incluindo um teste que baixa 10 unidades de um lote e 5 de outro. Também conferimos o fluxo por chamadas HTTP reais e revisamos as telas em 1920×1080.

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

Em `tb_financeiro`, `pedido_id` e `lote_id` são campos `Long` de vínculo, sem chave estrangeira física. A tabela `usuarios` não se liga às outras.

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
