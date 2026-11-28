package com.amazonia.track.dto;

import com.amazonia.track.enums.FormaPagamento;
import com.amazonia.track.enums.StatusPedido;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record PedidoB2BResponse(
        Long id,
        String codigoPedido,
        Long clienteB2BId,
        String nomeEstabelecimento,
        String cnpjCliente,
        String telefoneContato,
        String cidade,
        FormaPagamento formaPagamento,
        StatusPedido status,
        BigDecimal valorTotal,
        LocalDateTime dataCriacao,
        LocalDate dataEntregaPrevista,
        List<ItemPedidoResponse> itens,
        List<String> codigosLotes) {
}
