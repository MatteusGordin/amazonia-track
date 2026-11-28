# 12 Slides — Apresentação do Amazônia Track

**II Business Challenge Summit — terça, 01/12, às 20h**
**Apresentação:** 13 minutos + até 5 minutos de perguntas
**Curso:** Análise e Desenvolvimento de Sistemas — FAAMA
**Equipe:** Matteus Gordin de Abrantes Nascimento Mourão, Willian Lima Brandão, Jaiel Santos Cardoso Filho e Ricardo Saavedra Lima
**Orientador:** Prof. Adriell Amaral Silva Rocha

Use 16:9. Título em Plus Jakarta Sans, dados em Inter. Roxo `#3B0D36` no fundo da capa e nos títulos; verde `#14532D` nos subtítulos; fundo claro `#F8FAFC` no restante. Nada de degrade nem imagem de banco de imagens.

## Os 7 prints (guardem estes lugares)

| Print | Arquivo | Onde vai |
| --- | --- | --- |
| 1 | `print-01-vitrine.png` | Slide 7 — vitrine com saldos e preços |
| 2 | `print-02-pedido.png` | Slide 7 — configurador com desconto PIX |
| 3 | `print-03-romaneio.png` | Slide 8 — pedido confirmado + PDF |
| 4 | `print-04-rastreio.png` | Slide 4 — apoio, se couber |
| 5 | `print-05-kanban.png` | Slide 9 — Kanban com drill-down aberto |
| 6 | `print-06-lotes.png` | Slide 10 — câmara fria e semáforo |
| 7 | `print-07-financeiro.png` | Slide 10 — extrato do caixa |

---

### Slide 1 — Capa

- Amazônia Track
- Rastreabilidade de Lotes e Vendas B2B
- Matteus Gordin · Willian · Jaiel · Ricardo
- Orientador: Prof. Adriell Amaral Silva Rocha
- 01/12 · 20h · FAAMA

**Visual:** fundo roxo, selo "AT" e um ícone de frio em linha. Sem print.

**Fala:** Matteus Gordin — 00:00 a 00:40

---

### Slide 2 — Nosso cliente

- Distribuidora de açaí e polpas no Pará
- Belém, Benevides e Ananindeua
- Vende para lanchonete, sorveteria e restaurante
- Escolhemos porque o problema era real

**Visual:** três cidades ligadas por uma linha. Sem print.

**Fala:** Matteus Gordin — 00:40 a 01:40

---

### Slide 3 — O que estava errado

- Lote separado sem olhar a validade
- Pedido chegando no WhatsApp
- Caixa sem saber o que era PIX ou faturado

**Visual:** três ícones pequenos: relógio, celular, planilha. Sem print.

**Fala:** Matteus Gordin — 01:40 a 02:50

---

### Slide 4 — O que a gente fez

- Site público para o cliente pedir
- ERP interno para a equipe operar
- PEPS decide qual lote sai primeiro
- Cada baixa vira lançamento no caixa

**Visual:** duas caixas ligadas por uma seta "PEPS".

**Print:** 4, apenas se sobrar espaço; se não, deixa só o desenho.

**Fala:** Matteus Gordin — 02:50 a 03:15

---

### Slide 5 — Requisitos

- 12 requisitos na matriz do edital
- 6 vieram do cliente, 6 a gente incluiu
- Todos marcados como atendidos
- Cada um tem endpoint, regra ou teste

**Visual:** recorte da matriz do DERS, com a coluna "Atendido" em verde. Sem print.

**Fala:** Willian — 03:15 a 04:10

---

### Slide 6 — O que foi difícil

- Baixar um pedido em mais de um lote
- Fazer o front sem framework
- Terminar tudo em três sprints

**Visual:** três cartões com "01", "02" e "03". Sem print.

**Fala:** Willian — 04:10 a 05:15

---

### Slide 7 — Vitrine e pedido

- Saldo mostrado é o que está válido
- Busca e filtro por categoria
- Mais e menos para escolher quantidade
- PIX já mostra os 5% de desconto

**Prints:** 1 do lado esquerdo e 2 do lado direito, do mesmo tamanho.

**Fala:** Willian — 05:15 a 06:55

---

### Slide 8 — Romaneio em PDF

- Pedido ganha código PED-2026-XXX
- Aparecem os lotes reservados
- PDF sai direto do navegador
- Traz cliente, itens, lote e total

**Print:** 3 bem grande, quase o slide todo.

**Fala:** Jaiel — 06:55 a 08:30

---

### Slide 9 — Kanban

- Cinco números no topo
- Quatro colunas de status
- Um clique avança o pedido
- Cancelar devolve o estoque

**Print:** 5, com o modal de detalhes aberto.

**Fala:** Jaiel — 08:30 a 09:45

---

### Slide 10 — Lotes e caixa

- Semáforo mostra quem está perto de vencer
- Entrada de lote já lança despesa
- Entrega já lança receita
- Extrato diz de onde veio cada valor

**Prints:** 6 à esquerda e 7 à direita.

**Fala:** Jaiel — 09:45 a 10:55

---

### Slide 11 — Como o sistema foi feito

- Java 21 e Spring Boot 3
- PostgreSQL e JWT de 24 horas
- Transação segura nas operações
- Front em HTML, CSS e JS puro

**Visual:** DER do DERS em imagem + uma seta para a API. Sem print.

**Fala:** Matteus — 10:55 a 12:10

---

### Slide 12 — Fechamento

- Adeus planilha de validade
- Adeus pedido perdido no WhatsApp
- Caixa com origem conhecida
- Matteus Gordin · Willian · Jaiel · Ricardo

**Visual:** linha do tempo das três sprints com quatro blocos. Sem print.

**Fala:** Ricardo — 12:10 a 13:00

---

| Tempo | Quem fala | Slides |
| --- | --- | --- |
| 00:00 a 03:15 e 10:55 a 12:10 | Matteus Gordin | 1 a 4 e 11 |
| 03:15 a 06:55 | Willian | 5, 6 e 7 |
| 06:55 a 10:55 | Jaiel | 8, 9 e 10 |
| 12:10 a 13:00 | Ricardo | 12 |
| **13:00** | **Total** | **12 slides** |
