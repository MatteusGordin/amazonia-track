package com.amazonia.track.dto;

import java.math.BigDecimal;

public record ItemPedidoResponse(
        Long id,
        Long produtoId,
        String produtoNome,
        String codigoLoteSnapshot,
        Integer quantidade,
        BigDecimal precoUnitarioSnapshot,
        BigDecimal subtotal) {
}
