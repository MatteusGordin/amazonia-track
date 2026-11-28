# Divisão de Sprints e Equipe

**Projeto:** Amazônia Track — Sistema de Rastreabilidade de Lotes e Vendas B2B para Distribuidora de Polpas e Açaí
**Curso:** Análise e Desenvolvimento de Sistemas — FAAMA
**Equipe:** Matteus Gordin, Willian, Jaiel e Ricardo
**Orientador:** Prof. Adriell Amaral Silva Rocha
**Data:** Novembro de 2026
**Versão:** 1.0

## 1. Como a equipe se dividiu

Somos quatro alunos. Cada um ficou com uma parte do sistema e acompanhou essa parte do começo ao fim.

| Integrante | Foco | O que ficou sob sua responsabilidade |
| --- | --- | --- |
| Matteus Gordin | Backend, banco e integração | `pom.xml`, `application.properties`, PostgreSQL, entidades, repositories, segurança JWT e controllers |
| Willian | Regras de negócio | Pedidos B2B, baixa PEPS, descontos, estorno e automações do financeiro |
| Jaiel | Portal público | Vitrine, simulador de pedido, rastreio e romaneio em PDF |
| Ricardo | ERP | Login, Kanban, lotes/validade e fluxo de caixa |

Usamos SCRUM Adaptado. Em vez de Daily, nos reunimos uma vez por semana. Cada sprint terminou com uma entrega que podia ser testada.

## 2. Visão das três sprints

| Sprint | Objetivo | Entrega principal |
| --- | --- | --- |
| Sprint 1 | Montar a base | Projeto compilando, banco criado e vitrine surgindo |
| Sprint 2 | Fazer a venda funcionar | Login, pedido com PEPS e PDF na mão do cliente |
| Sprint 3 | Fechar o ERP | Lotes, Kanban, caixa e documentos da apresentação |

## 3. Sprint 1 — Base do projeto

**Meta:** deixar o ambiente pronto e o modelo de dados funcionando.

| Integrante | Tarefa | Como conferimos |
| --- | --- | --- |
| Matteus Gordin | Criar o `pom.xml` com Spring Boot 3.5.16 e Java 21, configurar `application.properties`, o banco `amazonia_track_db` e as 7 entidades com seus enums e repositories | `mvnw clean compile` rodando e tabelas criadas pelo `ddl-auto=update` |
| Willian | Escrever `CatalogoService` e `LoteEstoqueService`, o cálculo de `estoqueDisponivel`, o semáforo de validade e as exceções de regra de negócio | Saldo do catálogo e `StatusValidade` saindo corretos |
| Jaiel | Montar `tokens.css`, `components.css`, a estrutura de `index.html` e os módulos `api.js` e `ui.js` | Página abrindo com a identidade do Amazônia Track |
| Ricardo | Montar `admin/login.html` e a base de `admin-shell.js` e `admin.css`, com a checagem do JWT no `localStorage` | Sem token, a página volta para o login |

## 4. Sprint 2 — Venda e rastreabilidade

**Meta:** o cliente conseguir pedir e provar de onde veio o produto.

| Integrante | Tarefa | Como conferimos |
| --- | --- | --- |
| Matteus Gordin | Configurar `SecurityConfig`, `JwtService`, `JwtAuthenticationFilter`, `AuthController`, CORS e o `DataSeeder` | Login devolve token; sem token, `/api/admin/**` responde 401 em JSON |
| Willian | Implementar `PedidoB2BService` e `FinanceiroService`: código `PED-2026-NNN`, baixa fracionada PEPS, 5% no PIX, estorno no cancelamento e receita na entrega | Teste com baixa de 10 unidades de um lote e 5 de outro |
| Jaiel | Montar `pedido.html` e `pedido.js`, os modais de confirmação e sucesso, o rastreio na vitrine e o PDF com jsPDF | Pedido gerado com `codigosLotes` e romaneio baixado |
| Ricardo | Montar `kanban.html` e `kanban.js` com os 5 KPIs, as 4 colunas e o modal de drill-down | Pedidos avançando por clique e mostrando `codigoLoteSnapshot` |

## 5. Sprint 3 — ERP completo e fechamento

**Meta:** deixar a operação interna inteira rodando e fechar a documentação.

| Integrante | Tarefa | Como conferimos |
| --- | --- | --- |
| Matteus Gordin | Criar os controllers administrativos de pedidos, lotes, catálogo, clientes e financeiro, e revisar os números iniciais do `DataSeeder` | Endpoints `GET`, `POST`, `PUT` e `PATCH` respondendo e caixa equilibrado |
| Willian | Ajustar as regras: campo `cidade` no pedido, validações de estoque, estorno e resumo financeiro; escrever o teste de integração | `mvnw test` verde e fluxo E2E por chamadas HTTP |
| Jaiel | Fechar a vitrine: filtros, busca, indicadores de saldo e rastreio; revisar as telas em 1920×1080 | Telas públicas alinhadas e sem texto provisório |
| Ricardo | Montar `lotes.html`, `catalogo-admin.html` e `financeiro.html`, com custo total em tempo real, upload Base64 e extrato com vínculos | 10 lotes no semáforo 7/2/1 e caixa com receitas, a receber e despesas |

## 6. Matriz de entregas

| Integrante | Sprint 1 | Sprint 2 | Sprint 3 | Total |
| --- | --- | --- | --- | --- |
| Matteus Gordin | Base e banco | Segurança e seed | Controllers e integração | 3 |
| Willian | Serviços de catálogo e lote | Pedido e financeiro | Ajustes e testes | 3 |
| Jaiel | Identidade e vitrine | Pedido, rastreio e PDF | Revisão das telas públicas | 3 |
| Ricardo | Login e shell ERP | Kanban e drill-down | Lotes, catálogo e caixa | 3 |

Cada pessoa entregou uma parte em cada sprint. Quando uma tarefa dependia de outra, combinávamos direto, sem esperar uma reunião formal.

## 7. Como trabalhamos

- **Weekly:** uma vez por semana, para dizer o que andou e o que travou.
- **Planejamento:** no começo do sprint, escolhíamos as tarefas da matriz acima.
- **Review:** no fim do sprint, mostrávamos a tela ou o endpoint funcionando.
- **Retrospectiva:** anotávamos o que mudar no sprint seguinte.

Uma tarefa só valia como pronta quando o código compilava, a tela abria, o teste passava e nada ficava com texto de exemplo. Tudo foi para o Git ao final de cada etapa.

## 8. Apresentação

Na apresentação, cada um fala da parte que fez: Matteus abre e fecha, Willian explica a regra PEPS, Jaiel mostra a vitrine e o romaneio, e Ricardo mostra o Kanban e o caixa. O roteiro completo está em `Estrutura_12_Slides.md` e `Roteiro_Falas_Apresentacao.md`.
