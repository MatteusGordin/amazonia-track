package com.amazonia.track.dto;

import com.amazonia.track.enums.CategoriaFinanceira;
import com.amazonia.track.enums.StatusPagamento;
import com.amazonia.track.enums.TipoLancamento;
import com.amazonia.track.model.LancamentoFinanceiro;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record LancamentoFinanceiroResponse(
        Long id,
        String descricao,
        TipoLancamento tipo,
        CategoriaFinanceira categoria,
        BigDecimal valor,
        StatusPagamento statusPagamento,
        LocalDateTime dataRegistro,
        Long pedidoId,
        Long loteId) {

    public static LancamentoFinanceiroResponse from(LancamentoFinanceiro lancamento) {
        return new LancamentoFinanceiroResponse(
                lancamento.getId(),
                lancamento.getDescricao(),
                lancamento.getTipo(),
                lancamento.getCategoria(),
                lancamento.getValor(),
                lancamento.getStatusPagamento(),
                lancamento.getDataRegistro(),
                lancamento.getPedidoId(),
                lancamento.getLoteId());
    }
}
