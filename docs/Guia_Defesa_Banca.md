# Guia de Defesa diante da Banca

**Evento:** II Business Challenge Summit — 01/12, às 20h
**Equipe:** [Integrante 1], [Integrante 2], [Integrante 3], [Integrante 4] e [Integrante 5]
**Orientador:** [Nome do Orientador]

Este guia organiza o conhecimento técnico por papel. A regra de ouro da defesa é simples: responder com o nome real da classe, do endpoint ou do campo implementado e, quando o sistema não faz algo, dizer claramente que aquilo está fora do escopo. Nunca improvisar um comportamento que não existe no código.

## 1. Mapa técnico por integrante

### [Integrante 1] — Arquitetura, seeder e contrato da API

Domine `AmazoniaTrackApplication`, `pom.xml` (Spring Boot 3.5.16, Java 21, PostgreSQL, JJWT 0.12.6, Lombok) e `application.properties` (`spring.config.import` do `.env`, `ddl-auto=update`, `security.jwt.expiration-ms=86400000`). Saiba explicar a matriz de doze requisitos e justificar cada item como original ou incluído. No `DataSeeder`, explique a guarda `usuarioRepository.count() == 0`, os 4 clientes, 6 produtos, 10 lotes, 6 pedidos e 12 lançamentos, com semáforo 7 normal, 2 alerta e 1 crítico. Conheça `PedidoB2BService.criarPedido`, `FinanceiroService.obterResumoConsolidado` e a diferença entre `totalReceitasPagas` e `totalAReceber`.

### [Integrante 2] — Cliente, dores, portal e rastreio

Dominar o discurso do cliente real: distribuidora de Belém, Benevides e Ananindeua, atacado para lanchonetes, sorveterias e restaurantes. As três dores são vencimento sem PEPS, pedido no WhatsApp e descontrole entre PIX, faturado e custo de produção. Na API, conheça `GET /api/catalogo`, que devolve `ProdutoResponse` com `estoqueDisponivel`, e `GET /api/pedidos/rastrear/{codigoPedido}`, que devolve `PedidoB2BResponse` com `codigosLotes`. Saiba explicar que a vitrine filtra categorias `ACAI`, `POLPA_REGIONAL` e `MIX_SORVETE` e que o saldo vem somente de lotes com `dataValidade >= LocalDate.now()`.

### [Integrante 3] — Regra PEPS e baixa fracionada

O ponto central é `LoteEstoqueRepository.findLotesDisponiveisPorProduto`: JPQL com `l.produto.id = :produtoId`, `l.quantidadeAtual > 0`, `l.dataValidade >= CURRENT_DATE` e `ORDER BY l.dataValidade ASC`. Explique que `CURRENT_DATE` é avaliado pelo banco e que a ordenação garante o primeiro lote a vencer ser consumido primeiro. Em `PedidoB2BService.criarPedido`, descreva o rateio: para cada item, percorre os lotes na ordem, consome `Math.min(restante, quantidadeAtual)`, grava `codigoLoteSnapshot` e cria um `ItemPedido` por lote. Um pedido de 15 unidades pode virar 10 de um lote e 5 do seguinte. Se o saldo não bastar, `RegraNegocioException` informa o disponível e o `GlobalExceptionHandler` responde 400 em JSON.

### [Integrante 4] — Romaneio PDF, Kanban e upload Base64

Explique `gerarRomaneio` em `pedido.js`: a biblioteca jsPDF 2.5.1 vem por CDN, o documento é montado no navegador com cabeçalho corporativo, tabela de itens, códigos de lote, condição e total, e baixado como `Romaneio-PED-2026-XXX.pdf`. No catálogo administrativo, o `FileReader.readAsDataURL` converte a imagem escolhida em string Base64, exibe preview imediato e envia `imagemBase64` no JSON de `POST` ou `PUT /api/admin/catalogo`. No Kanban, `GET /api/admin/pedidos` alimenta os cinco KPIs e as quatro colunas; `PUT /api/admin/pedidos/{id}/status` avança etapas, estorna em `CANCELADO` e gera receita em `ENTREGUE`. O drill-down lê `codigoLoteSnapshot` de cada item.

### [Integrante 5] — Câmara fria, autenticação e automações financeiras

Domine `LoteEstoqueService.cadastrarLote`: `quantidadeAtual = quantidadeInicial`, custo total `quantidadeInicial × custoUnitarioProducao` e despesa automática `DESPESA`/`PRODUCAO_LOTE`/`PAGO` com `loteId`. Em `listarLotesOrdenados`, o status sanitário vem de `ChronoUnit.DAYS.between(LocalDate.now(), dataValidade)`: até 5 dias ou vencido é `CRITICO`, de 6 a 15 é `ALERTA`, acima disso `NORMAL`. Em segurança, `SecurityConfig` usa `SessionCreationPolicy.STATELESS`, `BCryptPasswordEncoder`, CORS para origens locais e `authenticationEntryPoint` que devolve 401 em JSON; `JwtService` assina com JJWT e 24 horas. No financeiro, a entrega gera `RECEITA`/`VENDA_B2B` com `PAGO` no PIX e `A_RECEBER` no faturado.

## 2. Perguntas prováveis da banca e respostas seguras

**1. Por que a consulta PEPS usa `CURRENT_DATE` em vez de `LocalDate.now()` no Java?**
Porque a regra precisa ser avaliada no banco, no momento da execução da query, com o mesmo relógio dos dados. Assim a consulta nunca devolve lote vencido, mesmo que a aplicação e o servidor estejam em fusos diferentes. O filtro `dataValidade >= CURRENT_DATE` impede a venda de lote vencido antes mesmo do rateio.

**2. Como vocês garantem a rastreabilidade exata se o lote pode mudar depois?**
No momento da baixa gravamos `codigoLoteSnapshot` no `ItemPedido`. Esse campo é uma foto do código do lote alocado e não depende da situação posterior do `LoteEstoque`. É o que aparece no rastreio público, no drill-down do Kanban e no romaneio em PDF.

**3. O que acontece se o pedido pedir mais do que o saldo válido?**
`PedidoB2BService.criarPedido` soma o `quantidadeAtual` dos lotes disponíveis antes de baixar. Se faltar, lança `RegraNegocioException` com o saldo disponível e a quantidade solicitada. O `GlobalExceptionHandler` transforma isso em HTTP 400 com `ErroResponse`. Como o método é transacional, qualquer baixa parcial feita antes da falha é desfeita pelo rollback.

**4. Como funciona o estorno quando o pedido é cancelado?**
Em `atualizarStatus`, se o novo status for `CANCELADO` e o anterior não era, o sistema percorre os itens, soma `item.quantidade` de volta em `loteAlocado.quantidadeAtual` e salva cada lote. A verificação do status anterior evita estorno duplicado em cliques repetidos. Não geramos lançamento financeiro reverso, porque a receita só é criada na entrega.

**5. Por que JWT stateless e como a API trata um token ausente ou inválido?**
Porque o ERP é uma API REST e não precisa manter sessão no servidor. `JwtAuthenticationFilter` valida o Bearer token e popula o `SecurityContext`; se ele faltar ou estiver inválido, o `authenticationEntryPoint` devolve 401 em JSON padronizado. Para 403 existe um `accessDeniedHandler`. No frontend, os helpers `getAuth`, `postAuth`, `putAuth`, `patchAuth` e `deleteAuth` redirecionam para `login.html` nesses casos.

**6. Por que BCrypt e não senha em texto claro?**
`BCryptPasswordEncoder` gera hash com salt, então senhas iguais não produzem hashes iguais. O `DataSeeder` salva a senha do administrador já codificada e o `AuthController` usa `matches()` na autenticação. Nem o banco, nem os logs, nem o JSON de resposta contêm a senha original.

**7. O PDF é gerado no servidor? Como a imagem do produto entra nisso?**
Não. O jsPDF é carregado por CDN e `gerarRomaneio` monta o documento no próprio navegador, usando o JSON do pedido. Já no cadastro de produto, o `FileReader.readAsDataURL` transforma a imagem local em string Base64, mostra a prévia e envia `imagemBase64` no produto. O campo usa `columnDefinition = "TEXT"` no banco.

**8. Onde as transações ACID aparecem na prática?**
Nos serviços: `PedidoB2BService`, `LoteEstoqueService`, `CatalogoService`, `ClienteB2BService` e `FinanceiroService`. Uma operação de pedido envolve baixa em vários lotes, criação de itens e, depois, um lançamento financeiro; se qualquer regra falhar, o rollback devolve tudo ao estado anterior. Nos testes usamos H2 em memória, então a suíte não depende do PostgreSQL externo.

**9. Como os números do caixa ficam coerentes com a operação?**
Cada entrada de lote lança uma despesa com o custo total da produção e o `loteId`. Cada entrega lança uma receita com o `pedidoId`, `PAGO` para `PIX_AVISTA` e `A_RECEBER` para `FATURADO_15D` ou `FATURADO_30D`. O resumo soma receitas pagas, a receber e despesas, e calcula `saldoLiquido = totalReceitasPagas - totalDespesas`. No estado inicial, o saldo negativo reflete o investimento em estoque da câmara fria.

**10. Quais são as limitações conhecidas que vocês admitiriam sem hesitar?**
Não emitimos nota fiscal nem integramos gateway de pagamento: `PIX_AVISTA` é uma condição declarada no pedido. O faturado aparece como `A_RECEBER`, sem cobrança automática. O PDF depende de CDN, então o download exige internet no navegador. O `DataSeeder` só popula quando a tabela `usuarios` está vazia, para não sobrescrever dados reais. São escolhas de escopo do MVP, não falhas escondidas.

## 3. Últimas recomendações

Antes da banca, abra as duas telas que sustentam a defesa — o Kanban e o extrato financeiro — e saiba apontar, sem olhar o código, onde aparecem `codigoLoteSnapshot`, `StatusPagamento` e os KPIs. Se a pergunta fugir do escopo, responda com honestidade e diga qual seria o próximo passo natural. Isso transmite mais segurança do que uma resposta improvisada.
