# Roteiro de falas — 13 minutos

**II Business Challenge Summit — 01/12, às 20h**
**Equipe:** Matteus Gordin de Abrantes Nascimento Mourão, Willian Lima Brandão, Jaiel Santos Cardoso Filho e Ricardo Saavedra Lima
**Orientador:** Prof. Adriell Amaral Silva Rocha

Esta folha acompanha os slides na ordem do arquivo `Estrutura_12_Slides.docx`. Cada bloco abaixo começa quando o slide correspondente aparece. A soma fecha em 13 minutos; as perguntas vêm depois.

---

## Matteus Gordin — slides 1 a 4

### 00:00 a 00:40 — Slide 1: Capa

Boa noite. A gente é o Matteus Gordin, o Willian, a Jaiel e o Ricardo, de Análise e Desenvolvimento de Sistemas da FAAMA. Nosso orientador é o professor Adriell Amaral Silva Rocha. Hoje a gente apresenta o Amazônia Track, um sistema para organizar a venda de açaí e polpas no atacado. A ideia é simples: não deixar produto vencer, não perder pedido e saber de onde veio cada valor do caixa. Vamos mostrar o problema, o que a gente fez e o sistema funcionando.

### 00:40 a 01:40 — Slide 2: Nosso cliente

O cliente é uma distribuidora do Pará, com atendimento em Belém, Benevides e Ananindeua. Ela vende para lanchonete, sorveteria e restaurante. A gente escolheu esse cliente porque o problema aparecia todo dia: era na separação do lote, na conversa do WhatsApp e na planilha do caixa. Não precisamos criar uma dor. Conversamos com o gestor e com quem trabalha na câmara fria e bastou acompanhar um dia de trabalho para ver onde o processo travava. Foi com isso que montamos o projeto.

### 01:40 a 02:50 — Slide 3: O que estava errado

Eram três problemas. O lote saía da câmara pelo que estava mais perto da mão, não pelo que vencia primeiro. Como ninguém anotava qual lote tinha ido em cada venda, quando percebiam o produto já estava vencido. O pedido chegava no WhatsApp, solto, sem código, sem status e sem conferência de estoque. E o caixa misturava PIX com faturado, enquanto o custo de produzir os lotes não aparecia em lugar nenhum. O gestor decidia com planilha e memória.

### 02:50 a 03:15 — Slide 4: O que a gente fez

A resposta foi um sistema com duas pontas. O cliente entra no site, vê o saldo válido, monta o pedido e recebe o pdf. A equipe usa o ERP para separar, expedir e acompanhar o caixa. As duas pontas conversam pela regra PEPS: o lote mais antigo sai primeiro, e lote vencido nunca aparece como disponível.

---

## Willian — slides 5, 6 e 7

### 03:15 a 04:10 — Slide 5: Requisitos

Na matriz do edital a gente colocou doze requisitos. Seis vieram do cliente: catálogo com saldo válido, cadastro de lotes, pedido B2B, rastreio, expedição e caixa. Os outros seis entraram no caminho: login, cadastros, pdf, senha com BCrypt, token e transação no banco. Todos os doze estão marcados como atendidos. Não é só uma marca na tabela: cada item tem um endpoint, uma regra no código ou um teste que a gente roda.

### 04:10 a 05:15 — Slide 6: O que foi difícil

O que deu mais trabalho foi baixar pedido em mais de um lote. Se o cliente pede quinze e o lote mais antigo tem dez, a gente baixa dez dele e cinco do seguinte, gravando o código dos dois lotes no item. Outro desafio foi fazer o site sem framework: só HTML, CSS e JavaScript por módulo. Deu um pouco mais de trabalho no começo, mas a gente sabia exatamente o que acontecia em cada requisição. E tudo isso em três sprints, então a prioridade foi o que o cliente realmente precisava usar.

### 05:15 a 06:55 — Slide 7: Vitrine e pedido

Agora a tela do cliente. Cada card mostra o saldo que está realmente válido: a gente soma só os lotes que ainda não venceram. Se o estoque está baixo aparece o aviso, se acabou o botão desativa. Dá para filtrar por categoria e buscar pelo nome. No pedido, os botões de mais e menos respeitam esse saldo, e o resumo do lado recalcula tudo na hora. Quando a pessoa escolhe PIX à vista, os cinco por cento de desconto já aparecem antes de confirmar. O cliente não precisa ligar para perguntar se tem estoque.

---

## Jaiel — slides 8, 9 e 10

### 06:55 a 08:30 — Slide 8: Romaneio em PDF

Depois de confirmar, o pedido ganha um código tipo PED-2026-001 e a tela mostra os lotes que foram reservados. É aqui que a rastreabilidade vira documento. O pdf chamado Romaneio Oficial sai direto do navegador, com o jsPDF, sem servidor de relatório. Dentro dele tem o cabeçalho do Amazônia Track, os dados do cliente, a tabela de itens com o código de cada lote, a condição de pagamento e o valor total. O cliente sai com o pedido e com a prova de onde veio cada produto.

### 08:30 a 09:45 — Slide 9: Kanban

Aqui é a esteira interna. No topo tem cinco números: orçamentos, separação, em rota, faturamento realizado e faturamento a receber. Abaixo, quatro colunas de status. O operador clica em avançar e o pedido muda de etapa. Se cancelar, o sistema devolve as quantidades para os lotes de origem. No modal de detalhes aparece o cliente e a tabela de itens, com o código do lote baixado e o subtotal de cada linha. Dá para ver o pedido inteiro sem sair da tela.

### 09:45 a 10:55 — Slide 10: Lotes e caixa

Nessa última tela de sistema a gente junta câmara fria e caixa. Cada lote recebe um status: vermelho se vence em até cinco dias ou já venceu, amarelo entre seis e quinze dias, verde acima disso. Quando entra um lote novo, o custo total da produção já vira uma despesa no caixa com o código do lote. Quando o pedido é entregue, a receita aparece sozinha. No extrato, cada linha diz de onde veio o valor: se é venda, mostra o pedido; se é produção, mostra o lote.

---

## Matteus — slide 11

### 10:55 a 12:10 — Slide 11: Como o sistema foi feito

Voltando um pouco para a parte técnica. O backend roda em Java 21 com Spring Boot 3 e PostgreSQL. O login gera um token JWT com vinte e quatro horas de validade e a senha fica guardada com BCrypt. Nas operações de pedido, lote e financeiro a gente usa transação: se uma regra falha no meio, o banco volta atrás e não sobra estoque baixado sem pedido. O front é HTML, CSS e JavaScript puro, com um módulo só para as chamadas de API. O desenho do banco está no DERS, com as sete tabelas ligadas por pedidos, itens e lotes.

---

## Ricardo — slide 12

### 12:10 a 13:00 — Slide 12: Fechamento

Para fechar: a gente tirou a planilha de validade, tirou o pedido do WhatsApp e deu ao caixa uma origem conhecida para cada valor. Cada um cuidou de uma parte e entregou alguma coisa em cada sprint. O Matteus fez a arquitetura, o banco e a segurança; o Willian as regras de pedido e a vitrine; a Jaiel o romaneio e o ERP; e eu o fechamento da apresentação. O sistema está rodando, com banco populado e testes passando. É isso, obrigado. A gente fica à disposição para as perguntas.

---

| Tempo | Quem fala | Slides |
| --- | --- | --- |
| 00:00 a 03:15 e 10:55 a 12:10 | Matteus Gordin | 1 a 4 e 11 |
| 03:15 a 06:55 | Willian | 5, 6 e 7 |
| 06:55 a 10:55 | Jaiel | 8, 9 e 10 |
| 12:10 a 13:00 | Ricardo | 12 |
| **13:00** | **Total** | **12 slides** |
