package com.amazonia.track.service;

import com.amazonia.track.dto.ItemPedidoRequest;
import com.amazonia.track.dto.ItemPedidoResponse;
import com.amazonia.track.dto.PedidoB2BRequest;
import com.amazonia.track.dto.PedidoB2BResponse;
import com.amazonia.track.enums.CategoriaFinanceira;
import com.amazonia.track.enums.FormaPagamento;
import com.amazonia.track.enums.StatusPagamento;
import com.amazonia.track.enums.StatusPedido;
import com.amazonia.track.exception.RegraNegocioException;
import com.amazonia.track.exception.RecursoNaoEncontradoException;
import com.amazonia.track.model.ClienteB2B;
import com.amazonia.track.model.ItemPedido;
import com.amazonia.track.model.LoteEstoque;
import com.amazonia.track.model.PedidoB2B;
import com.amazonia.track.model.Produto;
import com.amazonia.track.repository.ClienteB2BRepository;
import com.amazonia.track.repository.LoteEstoqueRepository;
import com.amazonia.track.repository.PedidoB2BRepository;
import com.amazonia.track.repository.ProdutoRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PedidoB2BService {

    private static final List<StatusPedido> ETAPAS = List.of(
            StatusPedido.ORCAMENTO,
            StatusPedido.SEPARACAO_CAMARA,
            StatusPedido.EM_ROTA,
            StatusPedido.ENTREGUE);

    private final PedidoB2BRepository pedidoRepository;
    private final ClienteB2BRepository clienteRepository;
    private final ProdutoRepository produtoRepository;
    private final LoteEstoqueRepository loteRepository;
    private final FinanceiroService financeiroService;

    @Transactional
    public PedidoB2BResponse criarPedido(PedidoB2BRequest request) {
        PedidoB2B pedido = new PedidoB2B();
        pedido.setCodigoPedido(gerarCodigoPedido());
        pedido.setNomeEstabelecimento(request.nomeEstabelecimento());
        pedido.setCnpjCliente(request.cnpjCliente());
        pedido.setTelefoneContato(request.telefoneContato());
        pedido.setCidade(request.cidade());
        pedido.setFormaPagamento(request.formaPagamento());
        pedido.setStatus(StatusPedido.ORCAMENTO);
        pedido.setDataCriacao(LocalDateTime.now());
        pedido.setDataEntregaPrevista(request.dataEntregaPrevista());

        if (request.clienteB2BId() != null) {
            ClienteB2B cliente = clienteRepository.findById(request.clienteB2BId())
                    .orElseThrow(() -> new RecursoNaoEncontradoException(
                            "Cliente B2B não encontrado: " + request.clienteB2BId()));
            pedido.setClienteB2B(cliente);
        }

        BigDecimal valorBruto = BigDecimal.ZERO;
        for (ItemPedidoRequest itemRequest : request.itens()) {
            Produto produto = produtoRepository.findById(itemRequest.produtoId())
                    .orElseThrow(() -> new RecursoNaoEncontradoException(
                            "Produto não encontrado: " + itemRequest.produtoId()));

            List<LoteEstoque> lotes = loteRepository.findLotesDisponiveisPorProduto(produto.getId());
            int saldoDisponivel = lotes.stream().mapToInt(LoteEstoque::getQuantidadeAtual).sum();
            if (saldoDisponivel < itemRequest.quantidade()) {
                throw new RegraNegocioException("Estoque válido insuficiente para " + produto.getNome()
                        + ". Saldo disponível: " + saldoDisponivel
                        + " unidade(s). Solicitado: " + itemRequest.quantidade() + ".");
            }

            int restante = itemRequest.quantidade();
            for (LoteEstoque lote : lotes) {
                if (restante == 0) {
                    break;
                }
                int quantidadeBaixada = Math.min(restante, lote.getQuantidadeAtual());
                lote.setQuantidadeAtual(lote.getQuantidadeAtual() - quantidadeBaixada);
                loteRepository.save(lote);

                ItemPedido item = new ItemPedido();
                item.setPedido(pedido);
                item.setProduto(produto);
                item.setLoteAlocado(lote);
                item.setCodigoLoteSnapshot(lote.getCodigoLote());
                item.setQuantidade(quantidadeBaixada);
                item.setPrecoUnitarioSnapshot(produto.getPrecoAtacado());
                item.setSubtotal(produto.getPrecoAtacado().multiply(BigDecimal.valueOf(quantidadeBaixada)));

                pedido.getItens().add(item);
                valorBruto = valorBruto.add(item.getSubtotal());
                restante -= quantidadeBaixada;
            }
        }

        BigDecimal valorTotal = request.formaPagamento() == FormaPagamento.PIX_AVISTA
                ? valorBruto.multiply(new BigDecimal("0.95"))
                : valorBruto;
        pedido.setValorTotal(valorTotal.setScale(2, RoundingMode.HALF_UP));

        return toResponse(pedidoRepository.save(pedido));
    }

    @Transactional
    public PedidoB2BResponse atualizarStatus(Long pedidoId, StatusPedido novoStatus) {
        PedidoB2B pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido não encontrado: " + pedidoId));
        StatusPedido statusAnterior = pedido.getStatus();

        if (novoStatus == statusAnterior) {
            return toResponse(pedido);
        }

        if (novoStatus == StatusPedido.CANCELADO) {
            for (ItemPedido item : pedido.getItens()) {
                LoteEstoque lote = item.getLoteAlocado();
                if (lote != null) {
                    lote.setQuantidadeAtual(lote.getQuantidadeAtual() + item.getQuantidade());
                    loteRepository.save(lote);
                }
            }
            if (statusAnterior == StatusPedido.ENTREGUE) {
                financeiroService.estornarReceitaPorPedido(pedido.getId());
            }
        } else if (ETAPAS.indexOf(novoStatus) == ETAPAS.indexOf(statusAnterior) - 1
                && ETAPAS.indexOf(statusAnterior) > 0) {
            if (statusAnterior == StatusPedido.ENTREGUE) {
                financeiroService.estornarReceitaPorPedido(pedido.getId());
            }
        } else if (ETAPAS.indexOf(statusAnterior) >= 0
                && ETAPAS.indexOf(novoStatus) > ETAPAS.indexOf(statusAnterior)) {
            if (novoStatus == StatusPedido.ENTREGUE) {
                StatusPagamento statusPagamento = pedido.getFormaPagamento() == FormaPagamento.PIX_AVISTA
                        ? StatusPagamento.PAGO
                        : StatusPagamento.A_RECEBER;
                financeiroService.registrarReceitaAutomatica(
                        "Venda B2B " + pedido.getCodigoPedido(),
                        pedido.getValorTotal(),
                        CategoriaFinanceira.VENDA_B2B,
                        statusPagamento,
                        pedido.getId());
            }
        } else {
            throw new RegraNegocioException(
                    "Transição de status inválida: " + statusAnterior + " -> " + novoStatus);
        }

        pedido.setStatus(novoStatus);
        return toResponse(pedidoRepository.save(pedido));
    }

    public PedidoB2BResponse rastrearPorCodigo(String codigoPedido) {
        PedidoB2B pedido = pedidoRepository.findByCodigoPedido(codigoPedido)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Pedido não encontrado: " + codigoPedido));
        return toResponse(pedido);
    }

    public List<PedidoB2BResponse> listarTodos() {
        return pedidoRepository.findAllByOrderByDataCriacaoDescIdDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    private String gerarCodigoPedido() {
        long proximoNumero = pedidoRepository.count() + 1;
        String codigo;
        do {
            codigo = "PED-2026-" + String.format("%03d", proximoNumero++);
        } while (pedidoRepository.findByCodigoPedido(codigo).isPresent());
        return codigo;
    }

    private PedidoB2BResponse toResponse(PedidoB2B pedido) {
        List<ItemPedidoResponse> itens = pedido.getItens().stream()
                .map(item -> new ItemPedidoResponse(
                        item.getId(),
                        item.getProduto().getId(),
                        item.getProduto().getNome(),
                        item.getCodigoLoteSnapshot(),
                        item.getQuantidade(),
                        item.getPrecoUnitarioSnapshot(),
                        item.getSubtotal()))
                .toList();

        List<String> codigosLotes = pedido.getItens().stream()
                .map(ItemPedido::getCodigoLoteSnapshot)
                .filter(Objects::nonNull)
                .toList();

        return new PedidoB2BResponse(
                pedido.getId(),
                pedido.getCodigoPedido(),
                pedido.getClienteB2B() == null ? null : pedido.getClienteB2B().getId(),
                pedido.getNomeEstabelecimento(),
                pedido.getCnpjCliente(),
                pedido.getTelefoneContato(),
                pedido.getCidade(),
                pedido.getFormaPagamento(),
                pedido.getStatus(),
                pedido.getValorTotal(),
                pedido.getDataCriacao(),
                pedido.getDataEntregaPrevista(),
                itens,
                codigosLotes);
    }
}
