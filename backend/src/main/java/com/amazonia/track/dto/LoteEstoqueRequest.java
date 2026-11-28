package com.amazonia.track.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDate;

public record LoteEstoqueRequest(
        @NotNull Long produtoId,
        @NotBlank String codigoLote,
        String camaraFria,
        @NotNull LocalDate dataFabricacao,
        @NotNull LocalDate dataValidade,
        @NotNull @Positive Integer quantidadeInicial,
        @NotNull @DecimalMin("0.01") BigDecimal custoUnitarioProducao) {
}
