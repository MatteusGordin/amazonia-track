package com.amazonia.track.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.amazonia.track.dto.ItemPedidoRequest;
import com.amazonia.track.dto.LancamentoFinanceiroResponse;
import com.amazonia.track.dto.PedidoB2BRequest;
import com.amazonia.track.dto.PedidoB2BResponse;
import com.amazonia.track.dto.ResumoFinanceiroResponse;
import com.amazonia.track.enums.CategoriaProduto;
import com.amazonia.track.enums.FormaPagamento;
import com.amazonia.track.enums.StatusPedido;
import com.amazonia.track.enums.UnidadeMedida;
import com.amazonia.track.exception.RegraNegocioException;
import com.amazonia.track.model.LoteEstoque;
import com.amazonia.track.model.Produto;
import com.amazonia.track.repository.LoteEstoqueRepository;
import com.amazonia.track.repository.ProdutoRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
class PedidoB2BServiceIntegrationTest {

    @Autowired
    private LoteEstoqueService loteService;

    @Autowired
    private PedidoB2BService pedidoService;

    @Autowired
    private FinanceiroService financeiroService;

    @Autowired
    private ProdutoRepository produtoRepository;

    @Autowired
    private LoteEstoqueRepository loteRepository;

    @Test
    void deveAplicarPepsDescontoERastrearLotes() {
        Produto produto = criarProduto();
        loteService.cadastrarLote(criarLote("LOTE-TESTE-01", produto, 20, 10, "40.00"));
        loteService.cadastrarLote(criarLote("LOTE-TESTE-02", produto, 40, 10, "42.00"));

        PedidoB2BResponse pedido = pedidoService.criarPedido(criarPedidoRequest(produto, 15, FormaPagamento.PIX_AVISTA));

        assertThat(pedido.codigoPedido()).matches("PED-2026-\\d{3}");
        assertThat(pedido.status()).isEqualTo(StatusPedido.ORCAMENTO);
        assertThat(pedido.itens()).hasSize(2);
        assertThat(pedido.itens().get(0).codigoLoteSnapshot()).isEqualTo("LOTE-TESTE-01");
        assertThat(pedido.itens().get(0).quantidade()).isEqualTo(10);
        assertThat(pedido.itens().get(1).codigoLoteSnapshot()).isEqualTo("LOTE-TESTE-02");
        assertThat(pedido.itens().get(1).quantidade()).isEqualTo(5);
        assertThat(pedido.codigosLotes()).containsExactly("LOTE-TESTE-01", "LOTE-TESTE-02");
        assertThat(pedido.valorTotal()).isEqualByComparingTo("1425.00");
        assertThat(saldo("LOTE-TESTE-01")).isZero();
        assertThat(saldo("LOTE-TESTE-02")).isEqualTo(5);

        ResumoFinanceiroResponse resumo = financeiroService.obterResumoConsolidado();
        assertThat(resumo.totalDespesas()).isEqualByComparingTo("820.00");
        assertThat(resumo.lancamentos().get(0).descricao()).startsWith("Entrada de Lote");

        PedidoB2BResponse entregue = pedidoService.atualizarStatus(pedido.id(), StatusPedido.ENTREGUE);
        assertThat(entregue.status()).isEqualTo(StatusPedido.ENTREGUE);
        resumo = financeiroService.obterResumoConsolidado();
        assertThat(resumo.totalReceitasPagas()).isEqualByComparingTo("1425.00");

        PedidoB2BResponse cancelado = pedidoService.atualizarStatus(pedido.id(), StatusPedido.CANCELADO);
        assertThat(cancelado.status()).isEqualTo(StatusPedido.CANCELADO);
        assertThat(saldo("LOTE-TESTE-01")).isEqualTo(10);
        assertThat(saldo("LOTE-TESTE-02")).isEqualTo(10);
    }

    @Test
    void deveRejeitarPedidoQuandoEstoqueValidoForInsuficiente() {
        Produto produto = criarProduto();
        loteService.cadastrarLote(criarLote("LOTE-TESTE-03", produto, 20, 4, "40.00"));

        assertThatThrownBy(() -> pedidoService.criarPedido(
                criarPedidoRequest(produto, 15, FormaPagamento.FATURADO_30D)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("Saldo disponível: 4");
    }

    @Test
    void deveVoltarUmaEtapaSemAlterarLotesOuDuplicarReceita() {
        Produto produto = criarProduto();
        loteService.cadastrarLote(criarLote("LOTE-TESTE-04", produto, 20, 10, "40.00"));
        loteService.cadastrarLote(criarLote("LOTE-TESTE-05", produto, 40, 10, "42.00"));

        PedidoB2BResponse pedido = pedidoService.criarPedido(
                criarPedidoRequest(produto, 15, FormaPagamento.FATURADO_15D));
        assertThat(saldo("LOTE-TESTE-04")).isZero();
        assertThat(saldo("LOTE-TESTE-05")).isEqualTo(5);

        pedidoService.atualizarStatus(pedido.id(), StatusPedido.SEPARACAO_CAMARA);
        pedidoService.atualizarStatus(pedido.id(), StatusPedido.EM_ROTA);
        PedidoB2BResponse entregue = pedidoService.atualizarStatus(pedido.id(), StatusPedido.ENTREGUE);
        assertThat(entregue.status()).isEqualTo(StatusPedido.ENTREGUE);
        assertThat(receitas(pedido.id())).hasSize(1);
        assertThat(financeiroService.obterResumoConsolidado().totalAReceber())
                .isEqualByComparingTo("1500.00");

        PedidoB2BResponse voltou = pedidoService.atualizarStatus(pedido.id(), StatusPedido.EM_ROTA);
        assertThat(voltou.status()).isEqualTo(StatusPedido.EM_ROTA);
        assertThat(saldo("LOTE-TESTE-04")).isZero();
        assertThat(saldo("LOTE-TESTE-05")).isEqualTo(5);
        assertThat(receitas(pedido.id())).isEmpty();
        assertThat(financeiroService.obterResumoConsolidado().totalAReceber())
                .isEqualByComparingTo("0.00");

        pedidoService.atualizarStatus(pedido.id(), StatusPedido.ENTREGUE);
        assertThat(receitas(pedido.id())).hasSize(1);

        pedidoService.atualizarStatus(pedido.id(), StatusPedido.EM_ROTA);
        assertThatThrownBy(() -> pedidoService.atualizarStatus(pedido.id(), StatusPedido.ORCAMENTO))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("Transição de status inválida");

        assertThat(pedidoService.atualizarStatus(pedido.id(), StatusPedido.SEPARACAO_CAMARA).status())
                .isEqualTo(StatusPedido.SEPARACAO_CAMARA);
        assertThat(pedidoService.atualizarStatus(pedido.id(), StatusPedido.ORCAMENTO).status())
                .isEqualTo(StatusPedido.ORCAMENTO);
        assertThat(saldo("LOTE-TESTE-04")).isZero();
        assertThat(saldo("LOTE-TESTE-05")).isEqualTo(5);
    }

    private List<LancamentoFinanceiroResponse> receitas(Long pedidoId) {
        return financeiroService.obterResumoConsolidado().lancamentos().stream()
                .filter(lancamento -> pedidoId.equals(lancamento.pedidoId()))
                .toList();
    }

    private Produto criarProduto() {
        Produto produto = new Produto();
        produto.setNome("Mix Açaí Especial 14% Sólidos - Balde 10L");
        produto.setCategoria(CategoriaProduto.ACAI);
        produto.setUnidadeMedida(UnidadeMedida.BALDE_10L);
        produto.setPrecoAtacado(new BigDecimal("100.00"));
        produto.setTemperaturaIdeal("-18°C");
        produto.setAtivo(true);
        return produtoRepository.save(produto);
    }

    private LoteEstoque criarLote(String codigo, Produto produto, int diasValidade,
                                  int quantidade, String custoUnitario) {
        LoteEstoque lote = new LoteEstoque();
        lote.setCodigoLote(codigo);
        lote.setProduto(produto);
        lote.setCamaraFria("Câmara 01 - Açaí");
        lote.setDataFabricacao(LocalDate.now().minusDays(5));
        lote.setDataValidade(LocalDate.now().plusDays(diasValidade));
        lote.setQuantidadeInicial(quantidade);
        lote.setCustoUnitarioProducao(new BigDecimal(custoUnitario));
        return lote;
    }

    private PedidoB2BRequest criarPedidoRequest(Produto produto, int quantidade, FormaPagamento formaPagamento) {
        return new PedidoB2BRequest(
                null,
                "Açaí do Norte",
                "00000000000191",
                "(91) 99999-0000",
                "Belém",
                formaPagamento,
                LocalDate.now().plusDays(2),
                List.of(new ItemPedidoRequest(produto.getId(), quantidade)));
    }

    private int saldo(String codigoLote) {
        return loteRepository.findByCodigoLote(codigoLote).orElseThrow().getQuantidadeAtual();
    }
}
