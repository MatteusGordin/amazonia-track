package com.amazonia.track.dto;

import com.amazonia.track.enums.StatusValidade;
import com.amazonia.track.model.LoteEstoque;
import java.math.BigDecimal;
import java.time.LocalDate;

public record LoteEstoqueResponse(
        Long id,
        String codigoLote,
        Long produtoId,
        String produtoNome,
        String camaraFria,
        LocalDate dataFabricacao,
        LocalDate dataValidade,
        Integer quantidadeInicial,
        Integer quantidadeAtual,
        BigDecimal custoUnitarioProducao,
        StatusValidade statusSanitario,
        long diasParaVencer) {

    public static LoteEstoqueResponse from(LoteEstoque lote, StatusValidade statusSanitario, long diasParaVencer) {
        return new LoteEstoqueResponse(
                lote.getId(),
                lote.getCodigoLote(),
                lote.getProduto().getId(),
                lote.getProduto().getNome(),
                lote.getCamaraFria(),
                lote.getDataFabricacao(),
                lote.getDataValidade(),
                lote.getQuantidadeInicial(),
                lote.getQuantidadeAtual(),
                lote.getCustoUnitarioProducao(),
                statusSanitario,
                diasParaVencer);
    }
}
