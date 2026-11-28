# Roteiro de Falas — Apresentação de 13 Minutos

**Evento:** II Business Challenge Summit — terça-feira, 01/12, às 20h
**Formato:** 13 minutos de apresentação + até 5 minutos de perguntas
**Equipe:** [Integrante 1], [Integrante 2], [Integrante 3], [Integrante 4] e [Integrante 5]
**Orientador:** [Nome do Orientador]

As falas abaixo estão em ordem cronológica. Os tempos são absolutos e somam exatamente 13:00. Cada bloco deve ser lido em tom de conversa profissional, sem correria; as pausas naturais entre blocos já estão consideradas nos segundos reservados.

---

### 00:00 — 00:40 · Slide 1 · [Integrante 1]

Boa noite a todos. Somos a equipe formada por [Integrante 1], [Integrante 2], [Integrante 3], [Integrante 4] e [Integrante 5], do curso de Análise e Desenvolvimento de Sistemas da FAAMA, com a orientação de [Nome do Orientador]. Apresentamos hoje o Amazônia Track, um sistema de rastreabilidade de lotes e vendas B2B para uma distribuidora de açaí e polpas regionais. Temos treze minutos para mostrar o problema real, a solução construída e os resultados. Ao final, ficamos à disposição para as perguntas de cinco minutos. Vamos começar.

### 00:40 — 01:40 · Slide 2 · [Integrante 1]

Nosso cliente é uma distribuidora atacadista com operação no Pará, especialmente em Belém, Benevides e Ananindeua. Ela abastece lanchonetes, sorveterias e restaurantes com baldes de açaí, polpas de cupuaçu, taperebá, bacuri e acerola, em unidades de Balde 10L, Caixa 10kg e Fardo 12un. A escolha desse cliente não foi aleatória: fizemos busca ativa, entrevistas com o gestor de operação e com a equipe de câmara fria, e verificamos que o problema era real, recorrente e mensurável. Foi a viabilidade do problema, mais do que o tamanho da empresa, que definiu o projeto. O resultado que vocês vão ver é um MVP já em produção local, com banco populado e fluxo completo funcionando.

### 01:40 — 02:50 · Slide 3 · [Integrante 2]

Encontramos três dores bem concretas. A primeira era a perda por vencimento: os lotes eram separados pelo que estava mais perto da porta, não pelo que vencia primeiro, e ninguém registrava qual lote tinha saído em cada venda. Quando percebiam, havia produto vencido no freezer. A segunda era comercial: os pedidos chegavam pelo WhatsApp, em mensagens soltas, sem código, sem consolidação de itens, sem status e sem confirmação de estoque antes da promessa de entrega. A terceira era financeira: venda à vista e venda faturada conviviam sem distinção de liquidação, e o custo de produzir cada lote simplesmente não entrava no caixa. O gestor decidia com planilha e memória. Era esse o cenário que precisávamos mudar.

### 02:50 — 03:45 · Slide 4 · [Integrante 2]

A solução foi pensada em duas frentes que conversam o tempo todo. Na frente pública, temos o portal B2B: o cliente vê o catálogo com saldo válido, monta o pedido, recebe o romaneio em PDF e rastreia o pedido pelo código. Na frente interna, temos o ERP da câmara fria: Kanban de expedição, cadastro de lotes com semáforo de validade, catálogo administrativo e fluxo de caixa. O elo entre as duas frentes é a regra PEPS. Toda venda consulta os lotes com saldo positivo e validade futura, ordenados pela data de validade mais próxima. Nenhum lote vencido aparece como disponível. E toda movimentação de estoque gera, automaticamente, o lançamento financeiro correspondente. Não existe mais planilha paralela.

### 03:45 — 04:30 · Slide 5 · [Integrante 1]

Levamos ao edital uma matriz de doze requisitos. Seis são originais, nascidos diretamente das três dores: catálogo com saldo PEPS, entrada e rastreabilidade de lotes, pedido B2B, rastreio público, expedição e consolidação financeira. Os outros seis foram incluídos ao longo do desenvolvimento: autenticação no ERP, administração de cadastros, geração de PDF no navegador, senhas com BCrypt, JWT stateless de vinte e quatro horas e transações ACID. Todos os doze estão marcados como atendidos. Essa afirmação não é decorativa: cada um deles está ligado a um endpoint, a uma regra implementada ou a um teste que mostramos a seguir.

### 04:30 — 05:25 · Slide 6 · [Integrante 3]

Os três maiores desafios técnicos merecem destaque. O primeiro foi a baixa PEPS fracionada: um pedido de quinze unidades pode consumir dez de um lote e cinco do seguinte, e cada item precisa guardar o código exato do lote baixado para rastreabilidade sanitária. Resolvemos com uma consulta ordenada por validade e um snapshot do código no item do pedido. O segundo foi manter o frontend sem frameworks: usamos módulos ES6, CSS por camadas e fetch puro, com um módulo central de API. Isso deu previsibilidade e zero etapa de build. O terceiro foi o prazo: três sprints com SCRUM Adaptado e reunião semanal, priorizando primeiro o núcleo de negócio e depois a interface.

### 05:25 — 06:50 · Slide 7 · [Integrante 3]

Vamos à demonstração. No print um, vocês veem a vitrine pública. Cada card traz o visual técnico da embalagem, o badge de temperatura menos dezoito graus, a unidade de venda e, principalmente, o saldo disponível calculado em tempo real sobre lotes não vencidos. O indicador fica verde quando há folga, âmbar quando o estoque está baixo e vermelho quando esgota. Filtros por categoria e busca por nome ajudam na escolha. No print dois, o configurador de pedido: cada produto tem controles mais e menos limitados ao saldo válido, e o resumo à direita recalcula subtotal, desconto e total a cada alteração. No PIX à vista, o desconto comercial de cinco por cento aparece já aplicado, antes mesmo da confirmação.

### 06:50 — 07:45 · Slide 8 · [Integrante 4]

Depois de confirmar, o cliente recebe o código sequencial do pedido, no formato PED-2026 com três dígitos, e a lista de lotes PEPS reservados. No print três, está o modal de sucesso e, ao lado, o Romaneio Oficial e Certificado de Rastreabilidade B2B. Ele é gerado no próprio navegador com jsPDF, sem servidor de relatórios. O documento traz o cabeçalho corporativo, os dados do estabelecimento, a tabela de itens com o código de cada lote alocado, a condição comercial e o valor total. Esse pdf é a prova documental de que aquele produto veio de um lote específico, com câmara fria e validade conhecidas.

### 07:45 — 09:05 · Slide 9 · [Integrante 4]

Aqui está a esteira de expedição. No topo, cinco indicadores: orçamentos pendentes, lotes em separação, pedidos em rota, faturamento realizado e faturamento a receber. Abaixo, quatro colunas — orçamento, separação na câmara, em rota e entregue — com a ação de avanço em um clique. Quando o gestor cancela um pedido, o sistema devolve as quantidades baixadas para os respectivos lotes, e o estoque volta a ficar disponível. Quando marca como entregue, o lançamento de receita é criado sozinho. No modal de drill-down, cada item mostra o produto, a quantidade, o subtotal e, o mais importante, o código exato do lote baixado via PEPS. Essa é a rastreabilidade sanitária que o cliente pedia.

### 09:05 — 10:30 · Slide 10 · [Integrante 5]

No print seis, vemos o controle da câmara fria. Cada lote recebe um status sanitário calculado em tempo real: crítico até cinco dias para vencer ou já vencido, alerta entre seis e quinze dias, normal acima disso. O formulário de entrada mostra o custo total da produção antes de salvar, e esse valor vira uma despesa automática no caixa, com o código do lote vinculado. No print sete, o fluxo de caixa consolida receitas liquidadas, contas a receber, despesas e saldo líquido. O extrato mantém os vínculos: é possível ver de qual pedido veio cada receita e de qual lote veio cada despesa. A operação e o financeiro deixaram de ser duas histórias diferentes.

### 10:30 — 11:35 · Slide 11 · [Integrante 5]

Do ponto de vista técnico, o backend usa Java 21 com Spring Boot 3.5 e PostgreSQL, com Maven Wrapper para padronizar a versão. A autenticação é Spring Security com JWT JJWT 0.12.6, sessão stateless e validade de vinte e quatro horas; as senhas são armazenadas com BCrypt. As operações de pedido, lote e financeiro rodam dentro de transações, então uma falha de regra de negócio desfaz a baixa de estoque e o lançamento financeiro juntos. No frontend, HTML5 semântico, CSS modular e JavaScript ES6 puro. O desenho geral do DER está no documento de requisitos, com as sete tabelas e seus relacionamentos.

### 11:35 — 11:48 · Slide 12 · [Integrante 1]

O valor entregue é simples de resumir: menos perda por vencimento, pedido organizado e caixa com origem conhecida.

### 11:48 — 12:01 · Slide 12 · [Integrante 2]

E, principalmente, a rastreabilidade deixou de ser promessa e virou código de lote em cada item vendido.

### 12:01 — 12:14 · Slide 12 · [Integrante 3]

Construímos isso em três sprints, com responsabilidades divididas entre cinco integrantes e validação a cada entrega.

### 12:14 — 12:27 · Slide 12 · [Integrante 4]

Cada um de nós ficou responsável por uma fatia verificável do sistema, do modelo de dados ao relatório em pdf.

### 12:27 — 12:40 · Slide 12 · [Integrante 5]

E todos os requisitos planejados e incluídos estão atendidos e prontos para demonstração.

### 12:40 — 13:00 · Encerramento · [Integrante 1]

É isso. O Amazônia Track mostra que um problema operacional simples, quando bem modelado, vira um sistema completo e auditável. Obrigados pela atenção de todos. Ficamos agora à disposição para as perguntas.

---

## Conferência de duração

| Bloco | Faixa | Duração |
| --- | --- | --- |
| [Integrante 1] | 00:00 — 01:40, 03:45 — 04:30, 11:35 — 11:48, 12:40 — 13:00 | 2:58 |
| [Integrante 2] | 01:40 — 03:45, 11:48 — 12:01 | 2:18 |
| [Integrante 3] | 04:30 — 06:50, 12:01 — 12:14 | 2:33 |
| [Integrante 4] | 06:50 — 09:05, 12:14 — 12:27 | 2:28 |
| [Integrante 5] | 09:05 — 11:35, 12:27 — 12:40 | 2:43 |
| **Total** | **00:00 — 13:00** | **13:00** |
