# Guia rápido para a banca

**II Business Challenge Summit — 01/12, às 20h**
**Equipe:** Matteus Gordin, Willian, Jaiel e Ricardo
**Orientador:** Prof. Adriell Amaral Silva Rocha

Cada um defende o que fez. Se a pergunta for da sua parte, responda com calma e cite o nome da classe ou do endpoint. Se não for, passe para quem cuidou daquela parte. Não precisa decorar texto bonito: sabe o que o código faz e explica com as suas palavras.

## Quem responde o quê

### Matteus Gordin — arquitetura, banco e segurança

- Backend em Java 21, Spring Boot 3.5.16 e PostgreSQL 18, com Maven Wrapper.
- `application.properties` lê o `.env` e usa `ddl-auto=update`.
- Sete tabelas: `usuarios`, `clientes_b2b`, `produtos`, `lotes_estoque`, `pedidos_b2b`, `itens_pedido` e `tb_financeiro`.
- Segurança: `SecurityConfig`, `JwtService` e `JwtAuthenticationFilter`. Sessão `STATELESS`, JWT de 24 horas (`86400000` ms) e senha com BCrypt.
- CORS liberado para `localhost:*`, `127.0.0.1:*` e origem `null`.
- Rotas `/api/admin/**` protegidas; 401 e 403 voltam em JSON.

### Willian — regras de negócio

- `LoteEstoqueRepository.findLotesDisponiveisPorProduto`: `quantidadeAtual > 0`, `dataValidade >= CURRENT_DATE` e `ORDER BY dataValidade ASC`.
- `PedidoB2BService.criarPedido`: gera `PED-2026-NNN`, confere saldo, baixa lote por lote e grava `codigoLoteSnapshot`.
- Desconto de 5% em `PIX_AVISTA`. Pedido nasce como `ORCAMENTO`.
- Em `CANCELADO`, devolve a quantidade para o lote de origem. Em `ENTREGUE`, chama o financeiro.
- `FinanceiroService`: despesa na entrada do lote e receita na entrega.
- `@Transactional` garante que nada fica pela metade se uma regra falhar.

### Jaiel — site do cliente e pdf

- `GET /api/catalogo` alimenta a vitrine com `estoqueDisponivel`.
- Filtro por categoria, busca por nome e indicador de saldo.
- `pedido.html` e `pedido.js`: mais e menos limitados pelo estoque válido e resumo recalculado na hora.
- Modal de confirmação e modal de sucesso com os lotes reservados.
- Rastreio público por `PED-2026-XXX`, mostrando `codigosLotes`.
- Romaneio gerado com jsPDF no navegador. Na imagem do produto, usamos `FileReader` para virar Base64.

### Ricardo — ERP interno

- `admin/login.html` guarda o JWT no `localStorage`; `admin-shell.js` monta sidebar, topbar, toast e botão "Atualizar Dados".
- Kanban: cinco KPIs e quatro colunas; `PUT /api/admin/pedidos/{id}/status` muda a etapa.
- Drill-down do pedido mostra cliente, itens e o lote baixado via PEPS.
- Lotes: semáforo `CRITICO` até 5 dias ou vencido, `ALERTA` de 6 a 15, `NORMAL` acima de 15.
- `financeiro.html`: quatro KPIs e extrato com os vínculos de pedido e lote.

## 10 perguntas que podem cair

**1. Por que o lote mais antigo sai primeiro?**
Porque a consulta ordena por `dataValidade ASC`. É o PEPS: primeiro que entra, primeiro que sai.

**2. Como vocês evitam vender lote vencido?**
O filtro `dataValidade >= CURRENT_DATE` roda no banco, na hora da consulta. Lote vencido nem aparece para o pedido.

**3. E se o pedido pedir mais do que o saldo?**
O serviço soma o saldo antes de baixar. Se faltar, lança `RegraNegocioException`, a API devolve 400 e a transação desfaz o que já tinha sido baixado.

**4. Como fica a rastreabilidade se o lote mudar depois?**
No item do pedido a gente grava `codigoLoteSnapshot`. É uma foto do código na hora da venda, então não muda.

**5. Como funciona o cancelamento?**
Se o pedido ainda não estava cancelado, o sistema soma a quantidade de volta em cada lote alocado. A checagem do status anterior evita estorno duplicado.

**6. Por que JWT e não sessão?**
Porque a API é stateless. O token viaja no header `Authorization`, o filtro valida e o servidor não guarda sessão.

**7. As senhas são armazenadas como?**
Com BCrypt. O `DataSeeder` já salva o admin com hash e o login usa `matches()` para comparar.

**8. O pdf é gerado no servidor?**
Não. Usamos jsPDF no navegador. O extrato do pedido já traz os lotes e o total; o jsPDF só monta o documento.

**9. Onde entram as transações?**
Em `PedidoB2BService`, `LoteEstoqueService`, `CatalogoService`, `ClienteB2BService` e `FinanceiroService`. Falhou uma regra, nada é salvo pela metade.

**10. O que vocês deixaram de fora de propósito?**
Nota fiscal, gateway de pagamento e integração com transportadora. PIX e faturado são condições registradas no pedido. O faturado aparece como `A_RECEBER`.

## Dica final

Se não souber responder algo, fale que aquilo não entrou no escopo e explique como vocês fizeram no lugar. Isso soa melhor do que inventar uma resposta.
