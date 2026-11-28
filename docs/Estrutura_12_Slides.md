# Estrutura dos 12 Slides — II Business Challenge Summit

**Evento:** II Business Challenge Summit — terça-feira, 01/12, às 20h
**Duração:** 10 a 15 minutos de apresentação + até 5 minutos de perguntas
**Projeto:** Amazônia Track — Sistema de Rastreabilidade de Lotes e Vendas B2B para Distribuidora de Polpas e Açaí
**Curso:** Análise e Desenvolvimento de Sistemas — FAAMA
**Equipe:** [Integrante 1], [Integrante 2], [Integrante 3], [Integrante 4] e [Integrante 5]
**Orientador:** [Nome do Orientador]
**Formato:** 16:9, fonte Plus Jakarta Sans para títulos e Inter para dados, paleta roxo açaí `#3B0D36`, verde floresta `#14532D` e fundo off-white `#F8FAFC`

## Catálogo de prints

Use capturas reais do sistema, em 1920×1080, sem anotações que cubram dados.

| Print | Arquivo sugerido | Conteúdo exato |
| --- | --- | --- |
| Print 1 | `print-01-vitrine.png` | Vitrine `/index.html`: catálogo com 6 produtos, badges `-18°C`, unidade, saldo válido PEPS e preço atacado tabular |
| Print 2 | `print-02-pedido.png` | `/pedido.html`: seleção de itens com controles +/− e resumo financeiro fixo com desconto PIX de 5% |
| Print 3 | `print-03-romaneio.png` | Modal de sucesso do pedido com `PED-2026-XXX`, lotes PEPS reservados e o Romaneio Oficial em PDF ao lado |
| Print 4 | `print-04-rastreio.png` | Modal "Rastrear Pedido & Lote" com status, itens e `codigosLotes` |
| Print 5 | `print-05-kanban.png` | `/admin/kanban.html` com os 5 KPIs, 4 colunas e o modal de drill-down aberto sobre um pedido |
| Print 6 | `print-06-lotes.png` | `/admin/lotes.html` com 3 KPIs, formulário de entrada e tabela PEPS com semáforo sanitário |
| Print 7 | `print-07-financeiro.png` | `/admin/financeiro.html` com 4 KPIs e extrato com vínculos `PED-2026-XXX` / `LOTE-2026-XXA` |

---

## Slide 1 — Capa

- **Título:** Amazônia Track
- **Subtítulo:** Rastreabilidade de Lotes e Vendas B2B para Distribuidora de Polpas e Açaí
- **Equipe:** [Integrante 1], [Integrante 2], [Integrante 3], [Integrante 4], [Integrante 5]
- **Orientador:** [Nome do Orientador]
- **Rodapé:** II Business Challenge Summit · 01/12 · 20h · FAAMA — Análise e Desenvolvimento de Sistemas
- **Visual:** fundo sólido `#3B0D36`, selo "AT" em branco, sem gradientes e sem ilustrações
- **Print:** nenhum. Substituir por ícone linear de cadeia de frio (SVG de floco) à direita
- **Falante / tempo:** [Integrante 1] — 00:00 a 00:40

## Slide 2 — Perfil do Cliente e Como Foi Definido

- **Título:** Cliente real: distribuidora regional de açaí e polpas
- **Bullets:**
  - Atuação em Belém, Benevides e Ananindeua
  - Fornece lanchonetes, sorveterias e restaurantes no atacado
  - Selecionado por busca ativa e verificação de viabilidade do problema
  - Chamadas de Balde 10L, Caixa 10kg e Fardo 12un
- **Visual:** mapa mental simples com as três cidades + ícone de caminhão linear
- **Print:** nenhum
- **Falante / tempo:** [Integrante 1] — 00:40 a 01:40

## Slide 3 — O Problema Atendido

- **Título:** Três dores que travavam a operação
- **Bullets:**
  - **Validade:** lotes separados sem PEPS e sem registro do lote vendido
  - **Pedidos:** vendas no WhatsApp, sem código, status ou confirmação de saldo
  - **Caixa:** PIX e faturado misturados, sem custo de produção lançado
- **Visual:** três colunas com ícones lineares (relógio, WhatsApp, planilha)
- **Print:** nenhum
- **Falante / tempo:** [Integrante 2] — 01:40 a 02:50

## Slide 4 — A Solução

- **Título:** Um sistema, duas frentes
- **Bullets:**
  - **Portal Público B2B:** vitrine, pedido, rastreio e ROMANEO PDF
  - **ERP Câmara Fria:** Kanban, lotes, catálogo e fluxo de caixa
  - PEPS automático: nada vencido é vendido
  - Financeiro e estoque sempre sincronizados
- **Visual:** diagrama de duas colunas conectadas por uma seta "PEPS"
- **Print:** Print 4 como evidência de apoio, se houver espaço; caso contrário, manter apenas o diagrama
- **Falante / tempo:** [Integrante 2] — 02:50 a 03:45

## Slide 5 — Tabela de Requisitos

- **Título:** Planejados x incluídos — todos atendidos
- **Bullets:**
  - 12 requisitos na matriz oficial do edital
  - 6 originais: catálogo, lotes, pedido, rastreio, expedição e caixa
  - 6 incluídos: autenticação, cadastros, PDF, BCrypt, JWT 24h e ACID
  - Atendimento confirmado por compilação, testes e E2E
- **Visual:** tabela compacta com as colunas exatas do edital; destacar a coluna "Atendido (S ou N)" em verde
- **Print:** nenhum. Recortar a matriz do `DERS_Amazonia_Track.md`
- **Falante / tempo:** [Integrante 1] — 03:45 a 04:30

## Slide 6 — Principais Desafios Enfrentados

- **Título:** Três desafios que definiram a arquitetura
- **Bullets:**
  - Baixa PEPS fracionada entre vários lotes com snapshot do código
  - Frontend puro, sem frameworks, mantido modular em CSS e módulos ES6
  - Prazo curto: MVP validado em três sprints com SCRUM Adaptado
- **Visual:** três cartões com número grande (01, 02, 03)
- **Print:** nenhum
- **Falante / tempo:** [Integrante 3] — 04:30 a 05:25

## Slide 7 — Demonstração: Vitrine B2B e Configurador de Pedido

- **Título:** Do catálogo ao pedido em poucos cliques
- **Bullets:**
  - Saldo válido vem de lotes não vencidos
  - Filtros por categoria e busca por nome
  - Resumo recalcula total e desconto em tempo real
  - PIX à vista: 5% de desconto comercial
- **Prints:** Print 1 à esquerda e Print 2 à direita, mesma escala
- **Falante / tempo:** [Integrante 3] — 05:25 a 06:50

## Slide 8 — Demonstração: Romaneio Oficial e Certificado PDF

- **Título:** Cada pedido sai com rastreabilidade documentada
- **Bullets:**
  - Código sequencial `PED-2026-XXX`
  - Lotes PEPS reservados aparecidas no sucesso do pedido
  - PDF gerado no navegador com jsPDF
  - Cabeçalho corporativo, itens, lote, condição e total
- **Print:** Print 3 em destaque, ocupando 70% do slide
- **Falante / tempo:** [Integrante 4] — 06:50 a 07:45

## Slide 9 — Demonstração: Esteira Kanban e Drill-Down de Lotes

- **Título:** Expedição com um clique e rastreio completo
- **Bullets:**
  - 5 KPIs no topo, 4 colunas de status
  - Avanço de etapa em um clique
  - Cancelamento estorna o estoque reservado
  - Drill-down mostra `codigoLoteSnapshot` por item
- **Print:** Print 5 — Kanban com o modal de drill-down aberto
- **Falante / tempo:** [Integrante 4] — 07:45 a 09:05

## Slide 10 — Demonstração: Lotes/Validade PEPS e Fluxo de Caixa

- **Título:** Câmara fria e caixa na mesma linguagem
- **Bullets:**
  - Semáforo: CRITICO até 5 dias, ALERTA de 6 a 15, NORMAL acima de 15
  - Entrada de lote gera despesa `PRODUCAO_LOTE`
  - Entrega gera receita `VENDA_B2B`: PAGO ou A_RECEBER
  - Extrato mostra o vínculo com pedido e lote
- **Prints:** Print 6 à esquerda e Print 7 à direita
- **Falante / tempo:** [Integrante 5] — 09:05 a 10:30

## Slide 11 — Arquitetura Técnica e Segurança

- **Título:** Stack enxuta, determinística e auditável
- **Bullets:**
  - Java 21 · Spring Boot 3.5 · PostgreSQL · Maven Wrapper
  - Spring Security + JWT JJWT 0.12.6, sessão STATELESS e 24h
  - `@Transactional` em pedido, lote, catálogo e financeiro
  - HTML5 + CSS modular + JavaScript ES6 Vanilla
- **Visual:** diagrama Mermaid do DER (seção 8 do DERS) renderizado como imagem, ao lado de uma camada de API
- **Print:** nenhum
- **Falante / tempo:** [Integrante 5] — 10:30 a 11:35

## Slide 12 — Conclusão, Valor de Negócio e Divisão Técnica

- **Título:** Resultado e próximos passos
- **Bullets:**
  - Fim das perdas por vencimento e do pedido no WhatsApp
  - Caixa confiável: receita, a receber e despesa com origem conhecida
  - Base pronta para integrações futuras de nota fiscal e logística
  - Equipe: [Integrante 1], [Integrante 2], [Integrante 3], [Integrante 4], [Integrante 5]
- **Visual:** linha do tempo de três sprints com cinco blocos de responsabilidade
- **Print:** nenhum
- **Falantes / tempo:** [Integrante 1], [Integrante 2], [Integrante 3], [Integrante 4] e [Integrante 5] — 13 segundos cada — 11:35 a 12:40, com fechamento de 00:20 do [Integrante 1] até 13:00

## Conferência de tempo

| Bloco | Faixa | Duração |
| --- | --- | --- |
| Abertura e cliente | 00:00 — 01:40 | 1:40 |
| Problema e solução | 01:40 — 03:45 | 2:05 |
| Requisitos e desafios | 03:45 — 05:25 | 1:40 |
| Demonstração pública | 05:25 — 07:45 | 2:20 |
| Demonstração ERP | 07:45 — 10:30 | 2:45 |
| Arquitetura e encerramento | 10:30 — 13:00 | 2:30 |
| **Total** | **00:00 — 13:00** | **13:00** |

Após 13:00, abrir a sessão de perguntas de até 5 minutos, conforme as regras do Summit.
