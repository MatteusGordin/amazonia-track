package com.amazonia.track.service;

import com.amazonia.track.dto.LancamentoFinanceiroResponse;
import com.amazonia.track.dto.ResumoFinanceiroResponse;
import com.amazonia.track.enums.CategoriaFinanceira;
import com.amazonia.track.enums.StatusPagamento;
import com.amazonia.track.enums.TipoLancamento;
import com.amazonia.track.model.LancamentoFinanceiro;
import com.amazonia.track.repository.LancamentoFinanceiroRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FinanceiroService {

    private final LancamentoFinanceiroRepository lancamentoRepository;

    @Transactional
    public LancamentoFinanceiro registrarDespesaAutomatica(String descricao, BigDecimal valor,
                                                           CategoriaFinanceira categoria, Long loteId) {
        LancamentoFinanceiro lancamento = new LancamentoFinanceiro();
        lancamento.setDescricao(descricao);
        lancamento.setTipo(TipoLancamento.DESPESA);
        lancamento.setCategoria(categoria);
        lancamento.setValor(valor);
        lancamento.setStatusPagamento(StatusPagamento.PAGO);
        lancamento.setDataRegistro(LocalDateTime.now());
        lancamento.setLoteId(loteId);
        return lancamentoRepository.save(lancamento);
    }

    @Transactional
    public LancamentoFinanceiro registrarReceitaAutomatica(String descricao, BigDecimal valor,
                                                           CategoriaFinanceira categoria,
                                                           StatusPagamento statusPagamento, Long pedidoId) {
        LancamentoFinanceiro lancamento = new LancamentoFinanceiro();
        lancamento.setDescricao(descricao);
        lancamento.setTipo(TipoLancamento.RECEITA);
        lancamento.setCategoria(categoria);
        lancamento.setValor(valor);
        lancamento.setStatusPagamento(statusPagamento);
        lancamento.setDataRegistro(LocalDateTime.now());
        lancamento.setPedidoId(pedidoId);
        return lancamentoRepository.save(lancamento);
    }

    @Transactional
    public void estornarReceitaPorPedido(Long pedidoId) {
        List<LancamentoFinanceiro> lancamentos = lancamentoRepository.findByPedidoId(pedidoId);
        lancamentoRepository.deleteAll(lancamentos.stream()
                .filter(lancamento -> lancamento.getTipo() == TipoLancamento.RECEITA)
                .filter(lancamento -> lancamento.getCategoria() == CategoriaFinanceira.VENDA_B2B)
                .toList());
    }

    public ResumoFinanceiroResponse obterResumoConsolidado() {
        List<LancamentoFinanceiro> lancamentos = lancamentoRepository.findAllByOrderByDataRegistroDescIdDesc();

        BigDecimal totalReceitasPagas = somar(lancamentos, TipoLancamento.RECEITA, StatusPagamento.PAGO);
        BigDecimal totalAReceber = somar(lancamentos, TipoLancamento.RECEITA, StatusPagamento.A_RECEBER);
        BigDecimal totalDespesas = somar(lancamentos, TipoLancamento.DESPESA, null);
        BigDecimal saldoLiquido = totalReceitasPagas.subtract(totalDespesas).setScale(2, RoundingMode.HALF_UP);

        return new ResumoFinanceiroResponse(
                totalReceitasPagas,
                totalAReceber,
                totalDespesas,
                saldoLiquido,
                lancamentos.stream().map(LancamentoFinanceiroResponse::from).toList());
    }

    private BigDecimal somar(List<LancamentoFinanceiro> lancamentos, TipoLancamento tipo,
                             StatusPagamento statusPagamento) {
        return lancamentos.stream()
                .filter(lancamento -> lancamento.getTipo() == tipo)
                .filter(lancamento -> statusPagamento == null
                        || lancamento.getStatusPagamento() == statusPagamento)
                .map(LancamentoFinanceiro::getValor)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);
    }
}
