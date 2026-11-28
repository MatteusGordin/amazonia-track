package com.amazonia.track.dto;

import java.math.BigDecimal;
import java.util.List;

public record ResumoFinanceiroResponse(
        BigDecimal totalReceitasPagas,
        BigDecimal totalAReceber,
        BigDecimal totalDespesas,
        BigDecimal saldoLiquido,
        List<LancamentoFinanceiroResponse> lancamentos) {
}
