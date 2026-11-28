# Roteiro de falas — 13 minutos

**II Business Challenge Summit — 01/12, às 20h**
**Equipe:** Matteus Gordin, Willian, Jaiel e Ricardo
**Orientador:** Prof. Adriell Amaral Silva Rocha

As falas estão na ordem em que vamos apresentar. Cada um fala da parte que fez. É para ler conversando com a banca, decorar só o começo de cada bloco e olhar para a tela no resto. O tempo total é 13 minutos; as perguntas vêm depois.

---

## Matteus Gordin — abertura, cliente e problema (00:00 a 03:15)

### 00:00 a 00:40 — Slide 1

Boa noite. A gente é o Matteus Gordin, o Willian, a Jaiel e o Ricardo, do curso de Análise e Desenvolvimento de Sistemas da FAAMA. Nosso orientador é o professor Adriell Amaral Silva Rocha. Hoje a gente apresenta o Amazônia Track, um sistema feito para uma distribuidora de açaí e polpas. A ideia é bem prática: não deixar produto vencer, organizar o pedido no atacado e saber quanto cada coisa custou e rendeu. Vamos mostrar o problema, o que a gente construiu e o sistema funcionando.

### 00:40 a 01:40 — Slide 2

O cliente é uma distribuidora regional aqui do Pará. Ela atende Belém, Benevides e Ananindeua e vende para lanchonete, sorveteria e restaurante. O produto sai em balde de dez litros, caixa de dez quilos e fardo. A gente escolheu esse cliente porque o problema aparecia todo dia: era na separação do pedido, na conversa do WhatsApp e na planilha do caixa. Não precisamos inventar uma dor, ela já estava lá. Conversamos com o gestor e com quem mexe na câmara fria, e bastou acompanhar um dia de trabalho para entender onde o processo travava.

### 01:40 a 02:50 — Slide 3

Eram três problemas. O primeiro: o lote saía da câmara pelo que estava mais perto da mão, não pelo que vencia antes. Como ninguém anotava qual lote tinha ido em cada venda, quando percebiam o produto já estava vencido. O segundo: o pedido chegava no WhatsApp, solto, sem código, sem status e sem ninguém conferir se tinha estoque. O terceiro: vendas no PIX e vendas faturadas ficavam misturadas, e o custo de produzir os lotes não entrava no caixa. O gestor decidia com planilha e memória.

### 02:50 a 03:15 — Slide 4

A resposta foi montar um sistema com duas pontas. Na frente, o cliente entra no site, vê o saldo válido, monta o pedido e recebe o pdf. Por dentro, a equipe usa o ERP para separar, expedir e acompanhar o caixa. As duas pontas conversam pela regra PEPS: o lote mais velho sai primeiro, e nenhum lote vencido aparece como disponível.

---

## Willian — requisitos, desafios e arquitetura

### 03:15 a 04:10 — Slide 5

Na matriz do edital a gente colocou doze requisitos. Seis vieram direto do cliente: catálogo com saldo válido, cadastro de lotes, pedido B2B, rastreio, expedição e caixa. Os outros seis a gente incluiu no caminho: login, cadastros administrativos, pdf, senha com BCrypt, token JWT e transação no banco. Todos os doze estão marcados como atendidos. Não é só marca bonita na tabela: cada item tem um endpoint, uma regra no código ou um teste que a gente roda.

### 04:10 a 05:15 — Slide 6

O que deu mais trabalho foi o pedido fracionado. Se o cliente pede quinze e o primeiro lote tem dez, o sistema não pode jogar os outros cinco fora nem vender lote vencido. Ele baixa dez do lote mais antigo e cinco do próximo, e grava o código dos dois lotes no item do pedido. Outro ponto foi fazer o site sem React, sem Vue, nada: só HTML, CSS e JavaScript por módulo. Deu mais trabalho no começo, mas a gente sabia exatamente o que estava acontecendo em cada requisição. E o prazo era curto, então a gente priorizou o essencial em três sprints.

### 10:55 a 12:10 — Slide 11

Do lado técnico: backend em Java 21 com Spring Boot 3 e PostgreSQL. O login gera um token JWT com vinte e quatro horas de validade, e a senha é guardada com BCrypt. Nas operações de pedido, lote e financeiro usamos transação. Isso quer dizer que, se alguma regra falhar no meio, o banco volta ao estado anterior e não fica estoque baixado sem pedido. O front é HTML, CSS e JavaScript puro, com um módulo só para chamar a API. O desenho do banco está no DERS: são sete tabelas, com o pedido ligado aos itens e aos lotes.

---

## Jaiel — vitrine, pedido e romaneio (05:15 a 08:30)

### 05:15 a 06:55 — Slide 7

Aqui a gente entra na parte pública. Nessa tela o cliente vê os seis produtos ativos. Cada card mostra o visual da embalagem, a temperatura de menos dezoito graus, a unidade de venda e o saldo disponível. Esse saldo não é número fixo: ele soma só os lotes que ainda estão dentro da validade. Se o estoque está baixo, aparece o aviso amarelo; se acabou, o botão fica desativado. Dá para filtrar por categoria e buscar pelo nome. Do lado do pedido, o cliente usa os botões de mais e menos, e o resumo na direita recalcula tudo na hora. Quando escolhe PIX à vista, os cinco por cento de desconto já aparecem antes de confirmar.

### 06:55 a 08:30 — Slide 8

Depois de confirmar, o pedido ganha um código tipo PED-2026-001 e aparece a lista de lotes que foram reservados. É aqui que a rastreabilidade vira documento. O botão baixa um pdf chamado Romaneio Oficial e Certificado de Rastreabilidade. Ele é montado no próprio navegador, com o jsPDF, sem servidor de relatório. Dentro tem o cabeçalho do Amazônia Track, os dados do estabelecimento, a tabela de itens com o código de cada lote, a condição de pagamento e o valor total. O cliente recebe o pedido e a prova de onde veio cada produto na mesma hora.

---

## Ricardo — ERP e fechamento (08:30 a 10:55 e 12:10 a 13:00)

### 08:30 a 09:45 — Slide 9

Agora a parte interna. No topo do Kanban tem cinco números: orçamentos, separação, em rota, faturamento realizado e faturamento a receber. Abaixo tem quatro colunas. O operador clica em avançar e o pedido muda de etapa. Se ele cancela, o sistema devolve as quantidades para os lotes de origem. Se marca como entregue, a receita é criada sozinha. No botão de detalhes aparece o pedido inteiro, com o nome do cliente e a tabela de itens. Cada item mostra o código do lote que foi baixado, a quantidade e o subtotal.

### 09:45 a 10:55 — Slide 10

Nessa última tela de sistema a gente junta câmara fria e caixa. Cada lote recebe um status: vermelho até cinco dias para vencer ou já vencido, amarelo entre seis e quinze dias, verde acima disso. No cadastro de lote, o valor total da produção aparece antes de salvar e, ao confirmar, ele já vira uma despesa no caixa com o código do lote. No extrato financeiro, cada linha mostra a data, o tipo, a categoria, a descrição e o valor. Quando é venda aparece o código do pedido; quando é produção aparece o código do lote. O gestor não precisa mais cruzar planilha com recibo.

### 12:10 a 13:00 — Slide 12

Para fechar: a gente tirou a planilha de validade, tirou o pedido do WhatsApp e deu ao caixa uma origem conhecida para cada valor. Cada um de nós ficou com uma parte do sistema e entregou uma parte em cada sprint. O Matteus cuidou da arquitetura, do banco e da segurança. O Willian das regras de pedido e do financeiro. A Jaiel do site do cliente e do pdf. E eu do ERP interno. O projeto está rodando, com banco populado e testes passando. É isso. Obrigado, e a gente fica à vontade para as perguntas.

---

| Tempo | Integrante | Slides |
| --- | --- | --- |
| 00:00 a 03:15 | Matteus Gordin | 1 a 4 |
| 03:15 a 05:15 e 10:55 a 12:10 | Willian | 5, 6 e 11 |
| 05:15 a 08:30 | Jaiel | 7 e 8 |
| 08:30 a 10:55 e 12:10 a 13:00 | Ricardo | 9, 10 e 12 |
| **13:00** | **Total** | **12 slides** |
